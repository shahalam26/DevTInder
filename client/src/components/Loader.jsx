import React from "react";

const Loader = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="flex flex-col items-center space-y-4">
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-pink-500/25 border-t-pink-500"></span>
        <p className="text-lg font-medium text-slate-600 animate-pulse dark:text-slate-300">Loading...</p>
      </div>
    </div>
  );
};

export default Loader;
