export default function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-28 sm:pb-24 sm:pt-36">

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">

        {/* Tech Tags */}
        <div className="mb-6 flex flex-wrap justify-center gap-3">
          <span className="rounded-full border border-slate-200 bg-white px-4 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            React
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-4 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            TypeScript
          </span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl font-bold leading-tight text-black dark:text-white sm:text-5xl md:text-7xl">
          Swipe.{" "}
          <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            Match.
          </span>
          <br />
          Ship Together.
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base text-slate-600 dark:text-slate-300 sm:text-lg">
          DevTinder connects you with developers who share your passion,
          complement your skills, and are ready to build something amazing.
        </p>

        {/* Buttons */}
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <button className="rounded-full bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 text-base font-medium text-white transition-all duration-300 hover:scale-105 sm:px-8 sm:py-4 sm:text-lg">
            Start Swiping →
          </button>

          <button className="rounded-full border border-slate-300 bg-white px-6 py-3 text-slate-800 transition-all duration-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:px-8 sm:py-4">
            Continue with GitHub
          </button>
        </div>

        {/* Stats */}
        <div className="mt-14 grid grid-cols-2 gap-6 sm:mt-16 md:grid-cols-4 md:gap-8">
          <Stat number="50K+" label="Developers" />
          <Stat number="120K+" label="Connections" />
          <Stat number="8K+" label="Projects Built" />
          <Stat number="95%" label="Match Rate" />
        </div>
      </div>
    </section>
  );
}

function Stat({ number, label }) {
  return (
    <div className="text-center">
      <h3 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
        {number}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  );
}
