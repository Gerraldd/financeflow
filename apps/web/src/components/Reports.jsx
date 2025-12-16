import { useState } from 'react'
import { useSummary, useIncomeExpense, useCategoryBreakdown, useExportData } from '../hooks'

export default function Reports() {
    const [showExportModal, setShowExportModal] = useState(false)
    const [exportStartDate, setExportStartDate] = useState('2023-01-01')
    const [exportEndDate, setExportEndDate] = useState(new Date().toISOString().split('T')[0])
    const [includeDetails, setIncludeDetails] = useState(true)

    // Fetch data
    const { data: summary, isLoading: summaryLoading } = useSummary()
    const { data: incomeExpenseData, isLoading: chartLoading } = useIncomeExpense()
    const { data: categoryData, isLoading: categoryLoading } = useCategoryBreakdown()

    // Export mutation
    const exportData = useExportData()

    // Format currency
    const formatCurrency = (value) => {
        const num = parseFloat(value) || 0
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(num)
    }

    // Create stats from API data
    const stats = summary ? [
        {
            title: 'Total Income',
            value: formatCurrency(summary.totalIncome),
            change: summary.incomeChange ? `${summary.incomeChange > 0 ? '+' : ''}${summary.incomeChange}%` : '+0%',
            changeColor: 'text-green-500 bg-green-50 dark:bg-green-900/20',
            icon: 'payments',
            iconBg: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-primary'
        },
        {
            title: 'Total Expense',
            value: formatCurrency(summary.totalExpense),
            change: summary.expenseChange ? `${summary.expenseChange > 0 ? '+' : ''}${summary.expenseChange}%` : '+0%',
            changeColor: 'text-orange-500 bg-orange-50 dark:bg-orange-900/20',
            icon: 'shopping_cart',
            iconBg: 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
        },
        {
            title: 'Net Savings',
            value: formatCurrency(summary.balance),
            change: summary.balanceChange ? `${summary.balanceChange > 0 ? '+' : ''}${summary.balanceChange}%` : '+0%',
            changeColor: 'text-green-500 bg-green-50 dark:bg-green-900/20',
            icon: 'account_balance_wallet',
            iconBg: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
        },
    ] : []

    // Transform income/expense data for bar chart
    const barData = incomeExpenseData?.length > 0
        ? incomeExpenseData.map(item => ({
            month: new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'short' }),
            income: Math.min(100, (parseFloat(item.income) / 10000) * 100) || 0, // Scale to percentage
            expense: Math.min(100, (parseFloat(item.expense) / 10000) * 100) || 0
        }))
        : []

    // Transform category data
    const totalExpense = categoryData?.reduce((sum, cat) => sum + parseFloat(cat.total || 0), 0) || 1
    const categories = categoryData?.slice(0, 4).map((cat, index) => {
        const colors = ['bg-primary', 'bg-orange-400', 'bg-blue-400', 'bg-purple-400']
        const icons = ['shopping_bag', 'bolt', 'movie', 'flight']
        const percent = Math.round((parseFloat(cat.total) / totalExpense) * 100)
        return {
            name: cat.categoryName || 'Other',
            amount: formatCurrency(cat.total),
            percent,
            color: colors[index % colors.length],
            icon: cat.icon || icons[index % icons.length]
        }
    }) || []

    // Calculate donut chart percentages
    const donutSegments = categories.map((cat, i) => {
        const start = categories.slice(0, i).reduce((sum, c) => sum + c.percent, 0)
        return { start, end: start + cat.percent, color: cat.color }
    })

    // Build conic gradient
    const buildConicGradient = () => {
        if (donutSegments.length === 0) return 'conic-gradient(#3d5245 0% 100%)'
        const colorMap = {
            'bg-primary': '#46ec13',
            'bg-orange-400': '#fb923c',
            'bg-blue-400': '#60a5fa',
            'bg-purple-400': '#a78bfa'
        }
        let gradient = 'conic-gradient('
        donutSegments.forEach((seg, i) => {
            const color = colorMap[seg.color] || '#3d5245'
            gradient += `${color} ${seg.start}% ${seg.end}%`
            if (i < donutSegments.length - 1) gradient += ', '
        })
        gradient += ')'
        return gradient
    }

    const handleExport = async (format) => {
        try {
            await exportData.mutateAsync({
                format,
                startDate: exportStartDate,
                endDate: exportEndDate,
                includeDetails
            })
            setShowExportModal(false)
        } catch (err) {
            console.error('Export failed:', err)
        }
    }

    const isLoading = summaryLoading || chartLoading || categoryLoading

    return (
        <div className="flex-1 overflow-y-auto">
            {/* Page Header - matching Dashboard layout */}
            <header className="flex flex-shrink-0 flex-wrap items-center justify-between gap-4 p-6 md:p-10">
                <div className="flex flex-col gap-1">
                    <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">Reports</h2>
                    <p className="text-base font-medium text-[#9eb7a8]">Overview of your personal and business finances</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="hidden md:flex items-center gap-2 rounded-full border border-[#3d5245] bg-card-dark px-4 py-2">
                        <span className="material-symbols-outlined text-slate-400">calendar_today</span>
                        <span className="text-sm font-semibold text-slate-200">Year: {new Date().getFullYear()}</span>
                    </div>
                    <button
                        onClick={() => setShowExportModal(true)}
                        className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold tracking-wide text-background-dark transition hover:bg-opacity-90"
                    >
                        <span className="material-symbols-outlined">download</span>
                        <span className="hidden sm:inline">Export</span>
                    </button>
                </div>
            </header>

            {/* Content Area - matching Dashboard layout */}
            <div className="px-6 pb-6 md:px-10 md:pb-10">
                <div className="flex flex-col gap-6 max-w-[1200px]">
                    {/* Stats Cards */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-surface-dark p-6 rounded-2xl border border-[#3d5245] shadow-sm animate-pulse">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className="w-12 h-12 rounded-full bg-slate-700"></div>
                                        <div className="w-16 h-6 rounded-full bg-slate-700"></div>
                                    </div>
                                    <div className="h-4 w-24 rounded bg-slate-700 mb-2"></div>
                                    <div className="h-8 w-32 rounded bg-slate-700"></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {stats.map((stat) => (
                                <div key={stat.title} className="bg-surface-dark p-6 rounded-2xl border border-[#3d5245] shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-full ${stat.iconBg}`}>
                                            <span className="material-symbols-outlined">{stat.icon}</span>
                                        </div>
                                        <span className={`${stat.changeColor} px-3 py-1 rounded-full text-xs font-bold`}>{stat.change}</span>
                                    </div>
                                    <p className="text-text-secondary text-sm font-medium">{stat.title}</p>
                                    <p className="text-3xl font-bold mt-1 text-white">{stat.value}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Charts Section */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                        {/* Main Bar Chart */}
                        <div className="xl:col-span-2 bg-surface-dark p-6 md:p-8 rounded-2xl border border-[#3d5245] shadow-sm flex flex-col gap-6">
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-bold text-white">Income vs Expense</h3>
                                <div className="flex items-center gap-4 text-sm font-medium">
                                    <div className="flex items-center gap-2">
                                        <div className="size-3 rounded-full bg-primary"></div>
                                        <span className="text-text-secondary">Income</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="size-3 rounded-full bg-orange-400/80"></div>
                                        <span className="text-text-secondary">Expense</span>
                                    </div>
                                </div>
                            </div>
                            {/* Bar Chart */}
                            <div className="flex-1 flex items-end justify-between gap-2 md:gap-4 h-64 pt-6 border-b border-[#3d5245] relative">
                                {/* Grid Lines */}
                                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0">
                                    {[...Array(5)].map((_, i) => <div key={i} className="w-full h-px bg-[#3d5245]"></div>)}
                                </div>
                                {/* Bars */}
                                {barData.length > 0 ? (
                                    barData.map((d) => (
                                        <div key={d.month} className="flex flex-col items-center justify-end h-full w-full gap-2 z-10 group cursor-pointer">
                                            <div className="flex items-end gap-1 h-[80%] w-full justify-center">
                                                <div className="w-2 md:w-4 bg-primary rounded-t-sm transition-all hover:bg-green-300" style={{ height: `${d.income}%` }}></div>
                                                <div className="w-2 md:w-4 bg-orange-400/80 rounded-t-sm transition-all hover:bg-orange-300" style={{ height: `${d.expense}%` }}></div>
                                            </div>
                                            <span className="text-xs text-text-secondary font-medium">{d.month}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="flex-1 flex items-center justify-center text-text-secondary">
                                        No data available
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Breakdown Donut Chart */}
                        <div className="bg-surface-dark p-6 md:p-8 rounded-2xl border border-[#3d5245] shadow-sm flex flex-col">
                            <h3 className="text-xl font-bold mb-6 text-white">Expense Breakdown</h3>
                            <div className="flex items-center justify-center relative mb-8">
                                <div className="size-48 rounded-full" style={{ background: buildConicGradient() }}>
                                    <div className="absolute inset-4 bg-surface-dark rounded-full flex items-center justify-center flex-col">
                                        <span className="text-sm text-text-secondary font-medium">Total</span>
                                        <span className="text-2xl font-bold text-white">{formatCurrency(totalExpense)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 mt-auto">
                                {categories.length > 0 ? categories.map((item) => (
                                    <div key={item.name} className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            <div className={`size-2 rounded-full ${item.color}`}></div>
                                            <span className="font-medium text-text-secondary">{item.name}</span>
                                        </div>
                                        <span className="font-bold text-white">{item.percent}%</span>
                                    </div>
                                )) : (
                                    <p className="text-text-secondary text-center">No expense data</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Top Categories */}
                    <div className="bg-surface-dark p-6 md:p-8 rounded-2xl border border-[#3d5245] shadow-sm">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">Top Categories</h3>
                            <button className="text-primary text-sm font-bold hover:underline">View All</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {categories.length > 0 ? categories.map((cat) => (
                                <div key={cat.name} className="flex items-center gap-4">
                                    <div className="bg-surface-highlight p-3 rounded-full">
                                        <span className="material-symbols-outlined text-text-secondary">{cat.icon}</span>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between mb-1">
                                            <span className="font-bold text-white">{cat.name}</span>
                                            <span className="font-bold text-white">{cat.amount}</span>
                                        </div>
                                        <div className="w-full bg-surface-highlight rounded-full h-2">
                                            <div className={`${cat.color} h-2 rounded-full`} style={{ width: `${cat.percent}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            )) : (
                                <p className="text-text-secondary col-span-2 text-center py-8">No category data available</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Export Modal */}
            {showExportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowExportModal(false)}>
                    <div className="bg-surface-dark rounded-2xl border border-[#3d5245] w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-[#3d5245]">
                            <h3 className="text-2xl font-bold text-white">Export Data</h3>
                            <button onClick={() => setShowExportModal(false)} className="text-text-secondary hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6">
                            <p className="text-text-secondary text-sm mb-6">Select date range and format to download your reports.</p>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <label className="flex flex-col gap-2">
                                    <span className="text-xs font-bold uppercase text-text-secondary tracking-wider">Start Date</span>
                                    <input
                                        className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white"
                                        type="date"
                                        value={exportStartDate}
                                        onChange={(e) => setExportStartDate(e.target.value)}
                                    />
                                </label>
                                <label className="flex flex-col gap-2">
                                    <span className="text-xs font-bold uppercase text-text-secondary tracking-wider">End Date</span>
                                    <input
                                        className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white"
                                        type="date"
                                        value={exportEndDate}
                                        onChange={(e) => setExportEndDate(e.target.value)}
                                    />
                                </label>
                            </div>

                            <div className="flex flex-col gap-3 mb-8">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input
                                        checked={includeDetails}
                                        onChange={(e) => setIncludeDetails(e.target.checked)}
                                        className="h-5 w-5 cursor-pointer rounded-md border border-[#3d5245] bg-transparent checked:border-primary checked:bg-primary accent-primary"
                                        type="checkbox"
                                    />
                                    <span className="text-sm font-medium text-text-secondary group-hover:text-primary transition-colors">Include detailed transaction logs</span>
                                </label>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => handleExport('csv')}
                                    disabled={exportData.isPending}
                                    className="flex items-center justify-center gap-2 border border-[#3d5245] hover:bg-surface-highlight py-3 rounded-full font-bold text-sm transition-colors text-white disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-[20px]">description</span>
                                    {exportData.isPending ? 'Exporting...' : 'CSV'}
                                </button>
                                <button
                                    onClick={() => handleExport('pdf')}
                                    disabled={exportData.isPending}
                                    className="flex items-center justify-center gap-2 bg-primary text-background-dark py-3 rounded-full font-bold text-sm transition-transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(70,236,19,0.3)] disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                                    PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
