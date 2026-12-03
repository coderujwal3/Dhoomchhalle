import { ArrowRight, Compass, House, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="relative isolate flex min-h-screen items-center overflow-hidden bg-[#fffaf6] px-6 py-20 text-slate-900">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-orange-200/40 blur-3xl"
    />
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-48 -right-32 h-[30rem] w-[30rem] rounded-full bg-amber-100/70 blur-3xl"
    />

    <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-16">
      <section>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-sm font-semibold tracking-wide text-orange-700 shadow-sm">
          <Compass size={16} aria-hidden="true" />
          ERROR 404
        </div>
        <h1 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Looks like this page took a{" "}
          <span className="text-orange-600">wrong turn.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
          The page you're looking for may have moved, or the address might be
          incorrect. Let’s get you back on your way.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white shadow-lg shadow-orange-600/20 transition-colors hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
          >
            <House size={18} aria-hidden="true" />
            Back to home
          </Link>
          <Link
            to="/hotels"
            className="inline-flex items-center gap-2 rounded-lg px-4 py-3 font-semibold text-slate-700 transition-colors hover:text-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
          >
            Explore hotels
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-8 text-sm text-slate-500">
          If you entered the address manually, check it for typos.
        </p>
      </section>

      <div
        aria-hidden="true"
        className="relative mx-auto aspect-[1/0.85] w-full max-w-lg"
      >
        <div className="absolute inset-4 rotate-3 rounded-[2rem] bg-gradient-to-br from-orange-200 via-rose-100 to-amber-100" />
        <div className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/80 bg-white/80 shadow-2xl shadow-orange-900/10 backdrop-blur">
          <div className="absolute left-7 top-7 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
            <Compass size={15} />
            Dhoomchhalle travel map
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="select-none text-[10rem] font-black leading-none tracking-tighter text-orange-50 sm:text-[13rem]">
              404
            </span>
          </div>
          <svg
            viewBox="0 0 420 340"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <path
              d="M66 248C117 248 116 126 186 126s45 104 102 104 36-91 74-91"
              stroke="#F59A70"
              strokeDasharray="7 9"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <circle cx="66" cy="248" r="8" fill="#FDBA74" />
            <circle cx="362" cy="139" r="8" fill="#FDBA74" />
          </svg>
          <div className="absolute left-1/2 top-[36%] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-orange-600 p-4 text-white shadow-xl shadow-orange-600/30">
            <MapPin size={42} strokeWidth={2.2} />
          </div>
          <div className="absolute bottom-7 left-7 right-7 rounded-2xl border border-slate-100 bg-white/95 p-4 shadow-lg shadow-slate-900/5">
            <p className="text-sm font-bold text-slate-800">
              Destination not found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              This route doesn't seem to exist.
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
);

export default NotFound;
