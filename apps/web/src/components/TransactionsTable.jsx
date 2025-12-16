import { useTransactions } from '../hooks'
import { useCurrency } from '../context/CurrencyContext'

export default function TransactionsTable({ onViewChange }) {
    // Fetch latest 5 transactions
    const { data: transactionsData, isLoading, error } = useTransactions({
        page: 1,
        limit: 5
    })

    const transactions = transactionsData?.data || []

    // Currency formatting
    const { formatCurrency } = useCurrency()

    // Icon mapping based on category name
    const getIconForCategory = (categoryName) => {
        const iconMap = {
            'salary': 'work',
            'freelance': 'laptop_mac',
            'investment': 'trending_up',
            'food': 'restaurant',
            'groceries': 'shopping_cart',
            'transport': 'local_gas_station',
            'entertainment': 'movie',
            'shopping': 'shopping_bag',
            'health': 'fitness_center',
            'subscription': 'subscriptions',
            'utilities': 'bolt',
            'default': 'payments'
        }
        const key = categoryName?.toLowerCase() || 'default'
        return iconMap[key] || iconMap['default']
    }

    const formatAmount = (amount, type) => {
        return formatCurrency(amount, type)
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const formatShortDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'numeric',
            day: 'numeric'
        })
    }

    return (
        <div className="flex flex-col rounded-lg border border-slate-100 bg-card-light shadow-sm dark:border-[#3d5245] dark:bg-card-dark">
            <div className="flex items-center justify-between p-6 pb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Transactions</h3>
                <button onClick={() => onViewChange?.('transactions')} className="text-sm font-semibold text-primary hover:text-green-400">View All</button>
            </div>
            <div className="flex flex-col">
                {/* Header Row */}
                <div className="hidden grid-cols-12 gap-4 border-b border-slate-100 px-6 py-3 text-xs font-bold uppercase tracking-wider text-slate-400 dark:border-white/5 dark:text-slate-500 sm:grid">
                    <div className="col-span-2">Date</div>
                    <div className="col-span-3">Description</div>
                    <div className="col-span-2">Category</div>
                    <div className="col-span-2">Status</div>
                    <div className="col-span-3 text-right">Amount</div>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="p-8 text-center">
                        <div className="animate-spin inline-block w-6 h-6 border-2 border-primary border-t-transparent rounded-full"></div>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Loading...</p>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="p-8 text-center">
                        <span className="material-symbols-outlined text-2xl text-red-500">error</span>
                        <p className="mt-2 text-sm text-red-400">Failed to load transactions</p>
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && !error && transactions.length === 0 && (
                    <div className="p-8 text-center">
                        <span className="material-symbols-outlined text-2xl text-slate-400 dark:text-slate-500">receipt_long</span>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No transactions yet</p>
                    </div>
                )}

                {/* Transaction Rows */}
                {!isLoading && !error && transactions.map((t, index) => (
                    <div key={t.id} className={`group grid grid-cols-12 items-center gap-4 px-6 py-4 transition-colors hover:bg-slate-50 dark:hover:bg-white/5 ${index > 0 ? 'border-t border-slate-100 dark:border-white/5' : ''}`}>
                        <div className="col-span-6 sm:col-span-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                            <span className="hidden sm:inline">{formatDate(t.transactionDate)}</span>
                            <span className="sm:hidden">{formatShortDate(t.transactionDate)}</span>
                        </div>
                        <div className="col-span-6 sm:col-span-3 flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-white/10">
                                <span className="material-symbols-outlined text-slate-600 dark:text-white">{t.category?.icon || getIconForCategory(t.category?.name)}</span>
                            </div>
                            <div className="flex flex-col min-w-0">
                                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{t.description || 'No description'}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 sm:hidden">{t.category?.name || 'Uncategorized'} • {t.status}</p>
                            </div>
                        </div>
                        <div className="col-span-2 hidden sm:block text-sm font-medium text-slate-500 dark:text-slate-400">{t.category?.name || 'Uncategorized'}</div>
                        <div className="col-span-2 hidden sm:block">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${t.status === 'completed' ? 'bg-green-500/10 text-green-500' :
                                t.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' :
                                    'bg-red-500/10 text-red-500'
                                }`}>{t.status}</span>
                        </div>
                        <div className={`col-span-12 sm:col-span-3 flex justify-end text-sm font-bold ${t.type === 'income' ? 'text-primary' : 'text-slate-900 dark:text-white'}`}>
                            {formatAmount(t.amount, t.type)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
