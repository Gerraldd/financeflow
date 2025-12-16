import { useState, useMemo } from 'react'
import { useSummary, useIncomeExpense } from '../hooks'
import { useCurrency } from '../context/CurrencyContext'

export default function ChartSection() {
    const [selectedPeriod, setSelectedPeriod] = useState('week')
    const { formatCurrency } = useCurrency()

    // Calculate date range based on selected period
    const dateRange = useMemo(() => {
        const now = new Date()
        const endDate = now.toISOString().split('T')[0]
        let startDate

        switch (selectedPeriod) {
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                break
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
                break
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1).toISOString().split('T')[0]
                break
            default:
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        }

        return { startDate, endDate }
    }, [selectedPeriod])

    const { data: summary, isLoading: summaryLoading } = useSummary(dateRange)
    const { data: incomeExpenseData, isLoading: chartLoading } = useIncomeExpense(dateRange)

    const totalIncome = parseFloat(summary?.totalIncome) || 0
    const totalExpense = parseFloat(summary?.totalExpense) || 0

    // Generate chart points from data
    const chartPoints = useMemo(() => {
        if (!incomeExpenseData || incomeExpenseData.length === 0) {
            // Return default points if no data
            return {
                income: [0, 0, 0, 0, 0, 0, 0],
                expense: [0, 0, 0, 0, 0, 0, 0]
            }
        }

        // Extract income and expense values
        const incomeValues = incomeExpenseData.map(d => parseFloat(d.income) || 0)
        const expenseValues = incomeExpenseData.map(d => parseFloat(d.expense) || 0)

        // Pad or take last 7 points for display
        const padArray = (arr, length) => {
            if (arr.length >= length) return arr.slice(-length)
            return [...Array(length - arr.length).fill(0), ...arr]
        }

        return {
            income: padArray(incomeValues, 7),
            expense: padArray(expenseValues, 7)
        }
    }, [incomeExpenseData])

    // Generate SVG path from data points
    const generatePath = (values, height = 150, width = 478) => {
        if (values.every(v => v === 0)) {
            // Flat line if all zeros
            return `M0 ${height - 20} L${width} ${height - 20}`
        }

        const maxValue = Math.max(...values, 1)
        const points = values.map((value, index) => {
            const x = (index / (values.length - 1)) * width
            const y = height - 20 - ((value / maxValue) * (height - 40))
            return { x, y }
        })

        // Create smooth curve
        let path = `M${points[0].x} ${points[0].y}`
        for (let i = 0; i < points.length - 1; i++) {
            const current = points[i]
            const next = points[i + 1]
            const midX = (current.x + next.x) / 2
            path += ` C${midX} ${current.y} ${midX} ${next.y} ${next.x} ${next.y}`
        }

        return path
    }

    // Generate filled area path
    const generateAreaPath = (values, height = 150, width = 478) => {
        const linePath = generatePath(values, height, width)
        return `${linePath} L${width} ${height} L0 ${height} Z`
    }

    const incomePath = generatePath(chartPoints.income)
    const incomeAreaPath = generateAreaPath(chartPoints.income)
    const expensePath = generatePath(chartPoints.expense)

    // X-axis labels based on period
    const xAxisLabels = useMemo(() => {
        const now = new Date()

        if (selectedPeriod === 'week') {
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            return Array.from({ length: 7 }, (_, i) => {
                const date = new Date(now.getTime() - (6 - i) * 24 * 60 * 60 * 1000)
                return days[date.getDay()]
            })
        } else if (selectedPeriod === 'month') {
            const weeksInMonth = Math.ceil(now.getDate() / 7)
            return Array.from({ length: 7 }, (_, i) => {
                if (i < weeksInMonth) return `Week ${i + 1}`
                return ''
            }).filter(Boolean)
        } else {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
            return months.slice(0, now.getMonth() + 1).slice(-7)
        }
    }, [selectedPeriod])

    return (
        <div className="flex flex-col gap-6 rounded-lg border border-slate-100 bg-card-light p-6 shadow-sm dark:border-[#3d5245] dark:bg-card-dark lg:flex-row">
            {/* Chart Header & Legend */}
            <div className="flex flex-col gap-6 lg:w-1/3">
                <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Cash Flow Trends</h3>
                    <p className="text-sm text-slate-500 dark:text-[#9eb7a8]">Income vs Expense over time</p>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                        <div className="h-3 w-3 rounded-full bg-primary"></div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Income</p>
                        <p className="ml-auto text-sm font-bold text-slate-900 dark:text-white">
                            {summaryLoading ? '...' : formatCurrency(totalIncome)}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="h-3 w-3 rounded-full bg-red-400"></div>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Expense</p>
                        <p className="ml-auto text-sm font-bold text-slate-900 dark:text-white">
                            {summaryLoading ? '...' : formatCurrency(totalExpense)}
                        </p>
                    </div>
                </div>
                {/* Segmented Control */}
                <div className="mt-auto flex rounded-full bg-slate-100 p-1 dark:bg-background-dark">
                    {['week', 'month', 'year'].map((period) => (
                        <button
                            key={period}
                            onClick={() => setSelectedPeriod(period)}
                            className={`flex h-9 flex-1 items-center justify-center rounded-full text-sm font-semibold transition-all capitalize ${selectedPeriod === period
                                    ? 'bg-white text-slate-900 shadow-sm dark:bg-primary dark:text-background-dark'
                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                        >
                            {period}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chart Visualization */}
            <div className="flex-1 pt-4 lg:pt-0 min-h-[250px] relative">
                {chartLoading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                    </div>
                ) : (
                    <>
                        <svg className="overflow-visible" fill="none" height="100%" preserveAspectRatio="none" viewBox="0 0 478 150" width="100%" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear" x1="239" x2="239" y1="0" y2="150">
                                    <stop stopColor="#38e07b" stopOpacity="0.3"></stop>
                                    <stop offset="1" stopColor="#38e07b" stopOpacity="0"></stop>
                                </linearGradient>
                            </defs>
                            {/* Income Area */}
                            <path d={incomeAreaPath} fill="url(#paint0_linear)"></path>
                            {/* Income Line */}
                            <path d={incomePath} stroke="#38e07b" strokeLinecap="round" strokeWidth="4"></path>
                            {/* Expense Line */}
                            <path d={expensePath} stroke="#f87171" strokeDasharray="6 6" strokeLinecap="round" strokeWidth="3"></path>
                        </svg>
                        {/* X Axis Labels */}
                        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs font-semibold text-slate-400 dark:text-[#9eb7a8] pt-4">
                            {xAxisLabels.map((label, i) => (
                                <span key={i}>{label}</span>
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}

