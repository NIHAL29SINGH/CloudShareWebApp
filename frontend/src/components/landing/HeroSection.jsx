import {assets} from "../../assets/assets.js";
import ThemeToggle from "../ThemeToggle.jsx";

const HeroSection = ({openSignIn, openSignUp}) => {
    return (
        <div className="landing-page-content relative isolate overflow-hidden bg-gradient-to-br from-[#faf9ff] via-[#f5f3ff] to-[#f8fbff]">
            <div className="pointer-events-none absolute -right-40 top-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-violet-300/25 blur-3xl" />
            <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-[28rem] w-[28rem] rounded-full bg-sky-200/20 blur-3xl" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <header className="flex items-center justify-between pt-5">
                    <span className="text-lg font-bold tracking-tight text-slate-900">Cloud<span className="text-violet-700">Share</span></span>
                    <ThemeToggle />
                </header>
                <div className="grid items-center gap-12 pb-16 pt-16 sm:pt-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:pb-24 lg:pt-28">
                    <div className="text-center lg:text-left">
                        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-white/75 px-4 py-2 text-xs font-bold tracking-wide text-violet-800 shadow-sm shadow-violet-900/5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]" />
                            YOUR FILES, YOUR SPACE
                        </span>
                        <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl md:text-6xl">
                            Your files. <br className="hidden sm:block" />
                            <span className="bg-gradient-to-r from-violet-700 via-indigo-600 to-sky-600 bg-clip-text text-transparent">Everywhere.</span>
                        </h1>
                        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg lg:mx-0">
                            A calmer place to store, organize, and share the files that matter. Secure cloud storage, made refreshingly simple.
                        </p>
                        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                                <button
                                    onClick={() => openSignUp()}
                                    className="soft-button inline-flex items-center justify-center rounded-2xl bg-violet-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-600/20 hover:-translate-y-0.5 hover:bg-violet-700 sm:text-base">Get started free <span className="ml-2">→</span></button>
                                <button
                                    onClick={() => openSignIn()}
                                    className="soft-button inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white/85 px-7 py-3.5 text-sm font-bold text-slate-700 shadow-sm hover:-translate-y-0.5 hover:border-violet-200 hover:bg-white sm:text-base">Sign in</button>
                        </div>
                        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 lg:justify-start">
                            <span>✓ Private by default</span><span>✓ Simple sharing</span><span>✓ No setup needed</span>
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-2xl">
                        <div className="absolute -inset-5 rounded-[34px] bg-gradient-to-br from-violet-300/30 to-sky-200/30 blur-2xl" />
                        <div className="relative overflow-hidden rounded-[26px] border border-white/80 bg-white p-2 shadow-2xl shadow-indigo-950/10 transition-transform duration-500 hover:-translate-y-1">
                            <img src={assets.dashboard} alt="CloudShare dashboard preview" className="aspect-[1.55] h-full w-full rounded-[20px] object-cover object-top" />
                        </div>
                        <div className="surface-card absolute -bottom-5 left-2 flex items-center gap-3 px-4 py-3 sm:-left-5">
                            <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">✓</span>
                            <div><p className="text-xs font-bold text-slate-800">All in one place</p><p className="mt-0.5 text-[10px] text-slate-500">Your cloud, at a glance</p></div>
                        </div>
                        <div className="surface-card absolute -right-1 top-5 flex items-center gap-2 px-3 py-2 sm:-right-4">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            <span className="text-[10px] font-bold text-slate-700">Protected & private</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default HeroSection;