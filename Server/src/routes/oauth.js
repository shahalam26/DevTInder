const express = require('express');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const User = require('../models/user');

const oauthRouter = express.Router();

const stripTrailingSlash = (url = "") => url.replace(/\/+$/, "");
const DEFAULT_FRONTEND_URL = "https://dev-tinder-orpin.vercel.app";
const LOCAL_FRONTEND_URL = "http://localhost:5173";

const getAllowedFrontendUrls = () => [
  process.env.FRONTEND_URL,
  process.env.CLIENT_URL,
  DEFAULT_FRONTEND_URL,
  process.env.NODE_ENV !== "production" ? LOCAL_FRONTEND_URL : null,
].filter(Boolean).map(stripTrailingSlash);

const isAllowedFrontendUrl = (url) => {
  try {
    const candidate = stripTrailingSlash(url);
    return getAllowedFrontendUrls().includes(candidate);
  } catch (error) {
    return false;
  }
};

const getRequestedFrontendUrl = (req) => {
  const requestedUrl = req.query.redirect_to || req.query.state;
  return isAllowedFrontendUrl(requestedUrl) ? stripTrailingSlash(requestedUrl) : null;
};

const getFrontendUrl = (req) => {
  const requestedFrontendUrl = getRequestedFrontendUrl(req);
  if (requestedFrontendUrl) {
    return requestedFrontendUrl;
  }

  const host = req.get('host') || "";
  if (process.env.NODE_ENV !== "production" && (host.includes('localhost') || host.includes('127.0.0.1'))) {
    return LOCAL_FRONTEND_URL;
  }

  return stripTrailingSlash(
    process.env.FRONTEND_URL ||
    process.env.CLIENT_URL ||
    DEFAULT_FRONTEND_URL
  );
};

const getBackendUrl = (req) => {
  const host = req.get('host') || "";
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    return stripTrailingSlash(`${req.protocol}://${host}`);
  }

  if (process.env.BACKEND_URL) {
    return stripTrailingSlash(process.env.BACKEND_URL);
  }

  return stripTrailingSlash(`${req.protocol}://${req.get('host')}`);
};

const getOAuthRedirectUri = (provider, req) => {
  const envKey = `${provider.toUpperCase()}_REDIRECT_URI`;
  if (process.env[envKey]) {
    return stripTrailingSlash(process.env[envKey]);
  }

  return `${getBackendUrl(req)}/auth/${provider}/callback`;
};

// Generate generic JWT and set cookie
const loginUser = (res, user) => {
  const token = jwt.sign(
    { userId: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("token", token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction,
  });

  return token;
};

// --- GITHUB OAUTH ---
oauthRouter.get('/auth/github', (req, res) => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) return res.status(500).send("GitHub Auth is not configured");
  
  const redirectUri = getOAuthRedirectUri("github", req);
  const frontendUrl = getRequestedFrontendUrl(req);
  const state = frontendUrl ? `&state=${encodeURIComponent(frontendUrl)}` : "";
  const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email${state}`;
  res.redirect(url);
});

oauthRouter.get('/auth/github/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const { data } = await axios.post('https://github.com/login/oauth/access_token', {
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }, {
      headers: { Accept: 'application/json' }
    });

    const accessToken = data.access_token;
    if (!accessToken) return res.redirect(`${getFrontendUrl(req)}/login?error=true`);

    const userRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    
    let email = userRes.data.email;

    if (!email) {
      const emailRes = await axios.get('https://api.github.com/user/emails', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      const primaryEmail = emailRes.data.find(e => e.primary);
      email = primaryEmail ? primaryEmail.email : emailRes.data[0].email;
    }

    let user = await User.findOne({ emailId: email.toLowerCase() });
    
    if (!user) {
        const nameParts = (userRes.data.name || userRes.data.login).split(' ');
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(' ') || "GitHubUser";
        
        const randomPassword = crypto.randomBytes(16).toString("hex") + "!Aa1";

        user = new User({
          firstName,
          lastName,
          emailId: email.toLowerCase(),
          password: randomPassword, 
          photourl: userRes.data.avatar_url || ""
        });
        await user.save();
    }

    const token = loginUser(res, user);
    res.redirect(`${getFrontendUrl(req)}/feed?token=${encodeURIComponent(token)}`);
  } catch (error) {
    console.error("GitHub Auth Error:", error.message);
    res.redirect(`${getFrontendUrl(req)}/login?error=github`);
  }
});

// --- GOOGLE OAUTH ---
oauthRouter.get('/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return res.redirect(`${getFrontendUrl(req)}/login?error=not_configured`);
  
  const redirectUri = getOAuthRedirectUri("google", req);
  const scope = "https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email";
  const frontendUrl = getRequestedFrontendUrl(req);
  const state = frontendUrl ? `&state=${encodeURIComponent(frontendUrl)}` : "";
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline${state}`;
  res.redirect(url);
});

oauthRouter.get('/auth/google/callback', async (req, res) => {
  const { code } = req.query;
  const redirectUri = getOAuthRedirectUri("google", req);

  try {
    const { data } = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code'
    });

    const userInfo = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${data.access_token}` }
    });

    const { email, given_name, family_name, picture } = userInfo.data;

    let user = await User.findOne({ emailId: email.toLowerCase() });
    
    if (!user) {
        const randomPassword = crypto.randomBytes(16).toString("hex") + "!Aa1";
        user = new User({
          firstName: given_name || "GoogleUser",
          lastName: family_name || "User",
          emailId: email.toLowerCase(),
          password: randomPassword, 
          photourl: picture || ""
        });
        await user.save();
    }

    const token = loginUser(res, user);
    res.redirect(`${getFrontendUrl(req)}/feed?token=${encodeURIComponent(token)}`);
  } catch (error) {
    console.error("Google Auth Error:", error.message);
    res.redirect(`${getFrontendUrl(req)}/login?error=google`);
  }
});

module.exports = oauthRouter;
