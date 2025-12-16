export default function Header() {
    return (
        <header className="flex flex-shrink-0 flex-wrap items-center justify-between gap-4 p-6 md:p-10">
            <div className="flex flex-col gap-1">
                <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white md:text-4xl">Dashboard</h2>
                <p className="text-base font-medium text-slate-500 dark:text-[#9eb7a8]">Overview of your financial health</p>
            </div>
            <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-card-light px-4 py-2 dark:border-white/10 dark:bg-card-dark">
                    <span className="material-symbols-outlined text-slate-500 dark:text-slate-400">calendar_today</span>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Oct 2023</span>
                </div>
                <button className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold tracking-wide text-background-dark transition hover:bg-opacity-90">
                    <span className="material-symbols-outlined">download</span>
                    <span className="hidden sm:inline">Download Report</span>
                </button>
            </div>
        </header>
    )
}
