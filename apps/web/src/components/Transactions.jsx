import { useState } from 'react'
import { useTransactions, useCreateTransaction, useCategories } from '../hooks'
import { useUploadReceipt } from '../hooks/useUploads'
import { useCurrency } from '../context/CurrencyContext'

export default function Transactions() {
    const [showAddModal, setShowAddModal] = useState(false)
    const [transactionType, setTransactionType] = useState('expense')
    const [receiptPreview, setReceiptPreview] = useState(null)
    const [receiptFile, setReceiptFile] = useState(null)
    const [page, setPage] = useState(1)
    const [filters, setFilters] = useState({})
    const [searchQuery, setSearchQuery] = useState('')

    // Form state
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        categoryId: '',
        amount: '',
        description: ''
    })

    // Fetch transactions
    const { data: transactionsData, isLoading, error } = useTransactions({
        page,
        limit: 10,
        ...filters,
        search: searchQuery || undefined
    })

    // Fetch categories for dropdown
    const { data: categories } = useCategories(transactionType)

    // Mutations
    const createTransaction = useCreateTransaction()
    const uploadReceipt = useUploadReceipt()

    const transactions = transactionsData?.data || []
    const pagination = transactionsData?.pagination || { page: 1, totalPages: 1, total: 0 }

    // Currency formatting
    const { formatCurrency, currency } = useCurrency()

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

    const getIconBgColor = (type, category) => {
        if (type === 'income') return 'bg-blue-500/10 text-blue-400'
        const colors = [
            'bg-orange-500/10 text-orange-400',
            'bg-purple-500/10 text-purple-400',
            'bg-teal-500/10 text-teal-400',
            'bg-pink-500/10 text-pink-400',
            'bg-red-500/10 text-red-400',
        ]
        return colors[(category?.charCodeAt(0) || 0) % colors.length]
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

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setReceiptFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setReceiptPreview(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            let receiptId = null

            // Upload receipt if exists
            if (receiptFile) {
                const uploadResult = await uploadReceipt.mutateAsync(receiptFile)
                receiptId = uploadResult?.id
            }

            // Build transaction data - only include non-empty fields
            // Convert amount to USD if current currency is IDR (divide by exchange rate)
            const EXCHANGE_RATE = 16000
            // Remove any non-numeric characters except decimal point, then parse
            const cleanedAmount = formData.amount.toString().replace(/[^0-9.]/g, '')
            const inputAmount = parseFloat(cleanedAmount) || 0

            // If currency is IDR, the user entered an IDR amount - convert to USD for storage
            // If currency is USD, the user entered a USD amount - store as-is
            const amountInUSD = currency === 'IDR' ? (inputAmount / EXCHANGE_RATE) : inputAmount

            const transactionData = {
                type: transactionType,
                amount: amountInUSD.toFixed(6), // Use 6 decimals for precision during currency conversion
                transactionDate: formData.date,
                status: 'completed'
            }

            // Only add optional fields if they have values
            if (formData.categoryId) {
                transactionData.categoryId = formData.categoryId
            }
            if (formData.description && formData.description.trim()) {
                transactionData.description = formData.description.trim()
            }
            if (receiptId) {
                transactionData.receiptId = receiptId
            }

            // Create transaction
            await createTransaction.mutateAsync(transactionData)

            // Reset form and close modal
            setShowAddModal(false)
            setFormData({
                date: new Date().toISOString().split('T')[0],
                categoryId: '',
                amount: '',
                description: ''
            })
            setReceiptPreview(null)
            setReceiptFile(null)
        } catch (err) {
            console.error('Failed to create transaction:', err)
        }
    }

    return (
        <div className="flex-1 overflow-y-auto">
            {/* Page Header */}
            <header className="flex flex-shrink-0 flex-wrap items-center justify-between gap-4 p-6 md:p-10">
                <div className="flex flex-col gap-1">
                    <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">Transactions</h2>
                    <p className="text-base font-medium text-[#9eb7a8]">Manage and track your financial activity across all accounts.</p>
                </div>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold tracking-wide text-background-dark transition hover:bg-opacity-90"
                >
                    <span className="material-symbols-outlined">add</span>
                    <span className="hidden sm:inline">Add Transaction</span>
                </button>
            </header>

            {/* Content Area */}
            <div className="px-6 pb-6 md:px-10 md:pb-10">
                <div className="flex flex-col gap-6 max-w-[1200px]">
                    {/* Search and Filters */}
                    <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center bg-surface-dark p-2 rounded-[24px] border border-[#3d5245]">
                        <div className="w-full lg:w-auto flex-1 max-w-lg">
                            <label className="flex w-full items-center gap-3 bg-surface-highlight rounded-full px-4 h-12 focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                                <span className="material-symbols-outlined text-text-secondary">search</span>
                                <input
                                    className="flex-1 bg-transparent border-none outline-none text-white placeholder-text-secondary w-full text-sm font-medium focus:ring-0 p-0"
                                    placeholder="Search by merchant, category, or amount..."
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </label>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto no-scrollbar px-2">
                            <button
                                onClick={() => setFilters({ ...filters, type: filters.type ? undefined : 'expense' })}
                                className={`flex h-10 shrink-0 items-center gap-2 rounded-full ${filters.type ? 'bg-primary text-background-dark' : 'bg-surface-highlight hover:bg-[#3a4b35]'} transition-colors px-4 border border-transparent hover:border-text-secondary/20`}
                            >
                                <span className="text-sm font-medium">Type: {filters.type || 'All'}</span>
                                <span className="material-symbols-outlined text-lg">keyboard_arrow_down</span>
                            </button>
                            <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-highlight hover:bg-[#3a4b35] transition-colors text-text-secondary">
                                <span className="material-symbols-outlined text-lg">filter_list</span>
                            </button>
                        </div>
                    </div>

                    {/* Transactions Table */}
                    <div className="flex flex-col bg-surface-dark rounded-[32px] overflow-hidden border border-[#3d5245] shadow-xl">
                        {/* Table Header */}
                        <div className="grid grid-cols-12 gap-4 p-5 border-b border-[#3d5245] bg-surface-highlight text-text-secondary text-xs font-bold uppercase tracking-wider">
                            <div className="col-span-2 pl-2">Date</div>
                            <div className="col-span-3">Description</div>
                            <div className="col-span-2 hidden md:block">Category</div>
                            <div className="col-span-2 hidden md:block">Status</div>
                            <div className="col-span-3 md:col-span-3 text-right pr-2">Amount</div>
                        </div>

                        {/* Loading State */}
                        {isLoading && (
                            <div className="p-8 text-center">
                                <div className="animate-spin inline-block w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
                                <p className="mt-4 text-text-secondary">Loading transactions...</p>
                            </div>
                        )}

                        {/* Error State */}
                        {error && (
                            <div className="p-8 text-center">
                                <span className="material-symbols-outlined text-4xl text-red-500">error</span>
                                <p className="mt-4 text-red-400">Failed to load transactions</p>
                            </div>
                        )}

                        {/* Empty State */}
                        {!isLoading && !error && transactions.length === 0 && (
                            <div className="p-8 text-center">
                                <span className="material-symbols-outlined text-4xl text-text-secondary">receipt_long</span>
                                <p className="mt-4 text-text-secondary">No transactions found</p>
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="mt-4 text-primary font-medium hover:underline"
                                >
                                    Add your first transaction
                                </button>
                            </div>
                        )}

                        {/* Table Body */}
                        {!isLoading && !error && transactions.map((t) => (
                            <div key={t.id} className="grid grid-cols-12 gap-4 p-4 items-center border-b border-[#3d5245] hover:bg-surface-highlight transition-colors group cursor-pointer last:border-b-0">
                                <div className="col-span-2 flex items-center">
                                    <p className="text-text-secondary text-sm">{formatDate(t.transactionDate)}</p>
                                </div>
                                <div className="col-span-10 md:col-span-3 flex items-center gap-4">
                                    <div className={`flex items-center justify-center size-12 rounded-full ${getIconBgColor(t.type, t.category?.name)} shrink-0`}>
                                        <span className="material-symbols-outlined">{t.category?.icon || getIconForCategory(t.category?.name)}</span>
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <p className="text-white text-base font-bold truncate">{t.description || 'No description'}</p>
                                        <p className="text-text-secondary text-sm md:hidden">{t.category?.name || 'Uncategorized'} • {t.status}</p>
                                    </div>
                                </div>
                                <div className="col-span-2 hidden md:flex items-center">
                                    <span className={`px-3 py-1 rounded-full ${t.type === 'income' ? 'bg-blue-500/10 text-blue-400' : 'bg-surface-highlight text-text-secondary'} text-xs font-medium`}>
                                        {t.category?.name || 'Uncategorized'}
                                    </span>
                                </div>
                                <div className="col-span-2 hidden md:flex items-center">
                                    <span className={`px-3 py-1 rounded-full ${t.status === 'completed' ? 'bg-green-500/10 text-green-500' : t.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'} text-xs font-medium capitalize`}>
                                        {t.status}
                                    </span>
                                </div>
                                <div className="col-span-12 md:col-span-3 flex items-center justify-end pr-2">
                                    <p className={`${t.type === 'income' ? 'text-primary' : 'text-white group-hover:text-primary'} font-bold text-base tracking-tight transition-colors`}>
                                        {formatAmount(t.amount, t.type)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {!isLoading && !error && pagination.totalPages > 0 && (
                        <div className="flex items-center justify-between py-4 pb-12">
                            <div className="text-text-secondary text-sm font-medium">
                                Showing <span className="text-white">{((pagination.page - 1) * 10) + 1}</span> to <span className="text-white">{Math.min(pagination.page * 10, pagination.total)}</span> of <span className="text-white">{pagination.total}</span> results
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="flex items-center justify-center size-10 rounded-full bg-surface-highlight text-text-secondary disabled:opacity-50 hover:bg-[#3a4b35] transition-colors"
                                >
                                    <span className="material-symbols-outlined text-xl">chevron_left</span>
                                </button>
                                {[...Array(Math.min(pagination.totalPages, 5))].map((_, i) => {
                                    const pageNum = i + 1
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => setPage(pageNum)}
                                            className={`flex items-center justify-center size-10 rounded-full ${page === pageNum ? 'bg-primary text-background-dark font-bold' : 'text-text-secondary hover:bg-surface-highlight'} transition-colors`}
                                        >
                                            {pageNum}
                                        </button>
                                    )
                                })}
                                <button
                                    onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                                    disabled={page === pagination.totalPages}
                                    className="flex items-center justify-center size-10 rounded-full bg-surface-highlight text-white hover:bg-[#3a4b35] transition-colors disabled:opacity-50"
                                >
                                    <span className="material-symbols-outlined text-xl">chevron_right</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add Transaction Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
                    <div className="bg-surface-dark rounded-2xl border border-[#3d5245] w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-[#3d5245]">
                            <h3 className="text-2xl font-bold text-white">Add Transaction</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-text-secondary hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form className="p-6 flex flex-col gap-6" onSubmit={handleSubmit}>
                            {/* Transaction Type */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Transaction Type</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTransactionType('income')
                                            setFormData({ ...formData, categoryId: '' })
                                        }}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${transactionType === 'income' ? 'bg-primary text-background-dark' : 'bg-surface-highlight text-text-secondary hover:bg-[#3a4b35]'}`}
                                    >
                                        <span className="material-symbols-outlined">trending_up</span>
                                        Income
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setTransactionType('expense')
                                            setFormData({ ...formData, categoryId: '' })
                                        }}
                                        className={`flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${transactionType === 'expense' ? 'bg-primary text-background-dark' : 'bg-surface-highlight text-text-secondary hover:bg-[#3a4b35]'}`}
                                    >
                                        <span className="material-symbols-outlined">trending_down</span>
                                        Expense
                                    </button>
                                </div>
                            </div>

                            {/* Date */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Date</label>
                                <input
                                    type="date"
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>

                            {/* Category */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Category</label>
                                <select
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white"
                                    value={formData.categoryId}
                                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                >
                                    <option value="">Select Category</option>
                                    {categories?.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Amount */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Amount</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-bold">{currency === 'IDR' ? 'Rp' : '$'}</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                        value={formData.amount}
                                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        className={`w-full bg-background-dark border border-[#3d5245] rounded-xl ${currency === 'IDR' ? 'pl-10' : 'pl-8'} pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white`}
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Description</label>
                                <textarea
                                    rows="3"
                                    placeholder="Add notes or description..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white resize-none"
                                ></textarea>
                            </div>

                            {/* Receipt Upload */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Receipt (Optional)</label>
                                <div className="relative">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="receipt-upload"
                                    />
                                    <label
                                        htmlFor="receipt-upload"
                                        className="flex flex-col items-center justify-center gap-3 w-full bg-background-dark border-2 border-dashed border-[#3d5245] rounded-xl p-6 cursor-pointer hover:border-primary/50 transition-colors"
                                    >
                                        {receiptPreview ? (
                                            <div className="relative w-full">
                                                <img src={receiptPreview} alt="Receipt preview" className="w-full h-48 object-cover rounded-lg" />
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault()
                                                        setReceiptPreview(null)
                                                        setReceiptFile(null)
                                                    }}
                                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                                >
                                                    <span className="material-symbols-outlined text-lg">close</span>
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <span className="material-symbols-outlined text-4xl text-text-secondary">cloud_upload</span>
                                                <div className="text-center">
                                                    <p className="text-sm font-medium text-white">Click to upload receipt</p>
                                                    <p className="text-xs text-text-secondary mt-1">PNG, JPG up to 10MB</p>
                                                </div>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-3 rounded-full border border-[#3d5245] text-text-secondary font-bold hover:bg-surface-highlight transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createTransaction.isPending}
                                    className="flex-1 py-3 rounded-full bg-primary text-background-dark font-bold hover:bg-green-400 transition-colors shadow-[0_0_20px_rgba(70,236,19,0.3)] disabled:opacity-50"
                                >
                                    {createTransaction.isPending ? 'Creating...' : 'Add Transaction'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
