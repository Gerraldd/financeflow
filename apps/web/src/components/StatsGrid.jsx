import { useSummary } from '../hooks'
import { useCurrency } from '../context/CurrencyContext'

export default function StatsGrid() {
    const { data: summary, isLoading, error } = useSummary()
    const { formatCurrency } = useCurrency()

    // Create stats from API data
    const stats = summary ? [
        {
            title: 'Total Balance',
            value: formatCurrency(summary.balance),
            change: summary.balanceChange ? `${summary.balanceChange > 0 ? '+' : ''}${summary.balanceChange}%` : '0%',
            trend: (summary.balanceChange || 0) >= 0 ? 'up' : 'down',
            icon: 'account_balance',
            colorClass: 'text-primary',
            bgClass: 'bg-primary/20',
            badgeClass: 'bg-primary/10 text-primary'
        },
        {
            title: 'Income',
            value: formatCurrency(summary.totalIncome),
            change: summary.incomeChange ? `${summary.incomeChange > 0 ? '+' : ''}${summary.incomeChange}%` : '0%',
            trend: (summary.incomeChange || 0) >= 0 ? 'up' : 'down',
            icon: 'payments',
            colorClass: 'text-primary',
            bgClass: 'bg-primary/20',
            badgeClass: 'bg-primary/10 text-primary'
        },
        {
            title: 'Expense',
            value: formatCurrency(summary.totalExpense),
            change: summary.expenseChange ? `${summary.expenseChange > 0 ? '+' : ''}${summary.expenseChange}%` : '0%',
            trend: (summary.expenseChange || 0) >= 0 ? 'up' : 'down',
            icon: 'credit_card_off',
            colorClass: 'text-red-500',
            bgClass: 'bg-red-500/10 dark:bg-red-500/20',
            badgeClass: 'bg-red-500/10 text-red-500'
        }
    ] : []

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="flex flex-col justify-between rounded-lg border border-slate-100 bg-card-light p-6 shadow-sm dark:border-[#3d5245] dark:bg-card-dark animate-pulse">
                        <div className="flex items-start justify-between">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700"></div>
                            <div className="h-6 w-16 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                        </div>
                        <div className="mt-4 flex flex-col gap-2">
                            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-700"></div>
                            <div className="h-8 w-32 rounded bg-slate-200 dark:bg-slate-700"></div>
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-800 dark:bg-red-900/20">
                <p className="text-red-600 dark:text-red-400">Failed to load stats. Please try again later.</p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {stats.map((stat) => (
                <div key={stat.title} className="flex flex-col justify-between rounded-lg border border-slate-100 bg-card-light p-6 shadow-sm dark:border-[#3d5245] dark:bg-card-dark">
                    <div className="flex items-start justify-between">
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${stat.bgClass} ${stat.colorClass}`}>
                            <span className="material-symbols-outlined">{stat.icon}</span>
                        </div>
                        <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${stat.badgeClass}`}>
                            <span className="material-symbols-outlined text-sm">{stat.trend === 'up' ? 'trending_up' : 'trending_down'}</span>
                            <span>{stat.change}</span>
                        </div>
                    </div>
                    <div className="mt-4 flex flex-col gap-1">
                        <p className="text-sm font-medium text-slate-500 dark:text-[#9eb7a8]">{stat.title}</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}
