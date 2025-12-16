import { useState } from 'react'
import { useCategories, useCreateCategory, useUpdateCategory, useDeleteCategory, useResetData } from '../hooks'
import { useCurrency } from '../context/CurrencyContext'

export default function Settings() {
    const [activeTab, setActiveTab] = useState('income')
    const [showAddModal, setShowAddModal] = useState(false)
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)
    const [selectedIcon, setSelectedIcon] = useState('work')
    const [selectedColor, setSelectedColor] = useState('bg-blue-500')

    // Form data
    const [formData, setFormData] = useState({
        name: '',
        description: ''
    })

    // Fetch categories
    const { data: categories, isLoading, error } = useCategories(activeTab)

    // Mutations
    const createCategory = useCreateCategory()
    const updateCategory = useUpdateCategory()
    const deleteCategory = useDeleteCategory()
    const resetData = useResetData()

    // Currency settings
    const { currency, setCurrency } = useCurrency()

    // Reset data handler
    const handleResetData = async (type = 'all') => {
        const messages = {
            transactions: 'This will delete all your transactions. This action cannot be undone.',
            categories: 'This will delete all your custom categories. This action cannot be undone.',
            uploads: 'This will delete all your uploaded receipts. This action cannot be undone.',
            all: 'This will delete all your transactions, categories, and uploads. This action cannot be undone.'
        }

        if (confirm(`Are you sure? ${messages[type]}`)) {
            try {
                await resetData.mutateAsync(type)
                alert('Data has been deleted successfully!')
            } catch (err) {
                console.error('Failed to reset data:', err)
                alert('Failed to reset data. Please try again.')
            }
        }
    }

    const tabs = [
        { id: 'income', label: 'Income' },
        { id: 'expense', label: 'Expenses' },
    ]

    const iconOptions = [
        'work', 'trending_up', 'laptop_mac', 'real_estate_agent', 'redeem',
        'shopping_cart', 'restaurant', 'local_gas_station', 'fitness_center',
        'movie', 'flight', 'bolt', 'shopping_bag', 'local_cafe', 'subscriptions'
    ]

    const colorOptions = [
        'bg-blue-500', 'bg-purple-500', 'bg-orange-500',
        'bg-teal-500', 'bg-pink-500', 'bg-red-500',
        'bg-green-500', 'bg-yellow-500', 'bg-indigo-500',
        'bg-cyan-500', 'bg-violet-500', 'bg-lime-500'
    ]

    // Map color class to actual color value for icons
    const getIconColorClass = (color) => {
        const colorMap = {
            'bg-blue-500': 'text-blue-500',
            'bg-purple-500': 'text-purple-500',
            'bg-orange-500': 'text-orange-500',
            'bg-teal-500': 'text-teal-500',
            'bg-pink-500': 'text-pink-500',
            'bg-red-500': 'text-red-500',
            'bg-green-500': 'text-green-500',
            'bg-yellow-500': 'text-yellow-500',
            'bg-indigo-500': 'text-indigo-500',
            'bg-cyan-500': 'text-cyan-500',
            'bg-violet-500': 'text-violet-500',
            'bg-lime-500': 'text-lime-500'
        }
        return colorMap[color] || 'text-blue-500'
    }

    const getIconBgClass = (color) => {
        const bgMap = {
            'bg-blue-500': 'bg-blue-500/10',
            'bg-purple-500': 'bg-purple-500/10',
            'bg-orange-500': 'bg-orange-500/10',
            'bg-teal-500': 'bg-teal-500/10',
            'bg-pink-500': 'bg-pink-500/10',
            'bg-red-500': 'bg-red-500/10',
            'bg-green-500': 'bg-green-500/10',
            'bg-yellow-500': 'bg-yellow-500/10',
            'bg-indigo-500': 'bg-indigo-500/10',
            'bg-cyan-500': 'bg-cyan-500/10',
            'bg-violet-500': 'bg-violet-500/10',
            'bg-lime-500': 'bg-lime-500/10'
        }
        return bgMap[color] || 'bg-blue-500/10'
    }

    const handleAddSubmit = async (e) => {
        e.preventDefault()
        try {
            await createCategory.mutateAsync({
                name: formData.name,
                description: formData.description || undefined,
                icon: selectedIcon,
                color: selectedColor,
                type: activeTab
            })
            setShowAddModal(false)
            resetForm()
        } catch (err) {
            console.error('Failed to create category:', err)
        }
    }

    const handleEditSubmit = async (e) => {
        e.preventDefault()
        if (!editingCategory) return
        try {
            await updateCategory.mutateAsync({
                id: editingCategory.id,
                name: formData.name,
                description: formData.description || undefined,
                icon: selectedIcon,
                color: selectedColor
            })
            setShowEditModal(false)
            resetForm()
        } catch (err) {
            console.error('Failed to update category:', err)
        }
    }

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this category?')) {
            try {
                await deleteCategory.mutateAsync(id)
            } catch (err) {
                console.error('Failed to delete category:', err)
            }
        }
    }

    const openEditModal = (category) => {
        setEditingCategory(category)
        setFormData({
            name: category.name,
            description: category.description || ''
        })
        setSelectedIcon(category.icon || 'work')
        setSelectedColor(category.color || 'bg-blue-500')
        setShowEditModal(true)
    }

    const resetForm = () => {
        setFormData({ name: '', description: '' })
        setSelectedIcon('work')
        setSelectedColor('bg-blue-500')
        setEditingCategory(null)
    }

    return (
        <div className="flex-1 overflow-y-auto">
            {/* Page Header */}
            <header className="flex flex-shrink-0 flex-wrap items-center justify-between gap-4 p-6 md:p-10">
                <div className="flex flex-col gap-1">
                    <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">Settings</h2>
                    <p className="text-base font-medium text-[#9eb7a8]">Organize your financial life by customizing your categories.</p>
                </div>
                <button
                    onClick={() => {
                        resetForm()
                        setShowAddModal(true)
                    }}
                    className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold tracking-wide text-background-dark transition hover:bg-opacity-90"
                >
                    <span className="material-symbols-outlined">add</span>
                    <span className="hidden sm:inline">New Category</span>
                </button>
            </header>

            {/* Content Area */}
            <div className="px-6 pb-6 md:px-10 md:pb-10">
                <div className="flex flex-col gap-6 max-w-[1200px]">
                    {/* Main Card with Tabs */}
                    <div className="bg-surface-dark rounded-2xl border border-[#3d5245] overflow-hidden flex flex-col min-h-[500px]">
                        {/* Tabs */}
                        <div className="border-b border-[#3d5245] px-6 pt-2">
                            <div className="flex gap-8">
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className="relative pb-4 pt-4 px-2 group"
                                    >
                                        <span className={`text-sm tracking-wide ${activeTab === tab.id ? 'font-bold text-white' : 'font-medium text-[#9eb7a8] group-hover:text-white'} transition-colors`}>
                                            {tab.label}
                                        </span>
                                        <div className={`absolute bottom-0 left-0 w-full h-[3px] rounded-t-full transition-colors ${activeTab === tab.id ? 'bg-primary' : 'bg-transparent group-hover:bg-surface-highlight'}`}></div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="p-6 md:p-8 flex-1">
                            {/* Loading State */}
                            {isLoading && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {[1, 2, 3, 4].map((i) => (
                                        <div key={i} className="bg-surface-highlight p-4 rounded-xl animate-pulse flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-slate-700"></div>
                                            <div className="flex-1">
                                                <div className="h-4 w-24 rounded bg-slate-700 mb-2"></div>
                                                <div className="h-3 w-32 rounded bg-slate-700"></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Error State */}
                            {error && (
                                <div className="text-center py-8">
                                    <span className="material-symbols-outlined text-4xl text-red-500">error</span>
                                    <p className="mt-4 text-red-400">Failed to load categories</p>
                                </div>
                            )}

                            {/* Empty State */}
                            {!isLoading && !error && (!categories || categories.length === 0) && (
                                <div className="text-center py-12">
                                    <span className="material-symbols-outlined text-4xl text-text-secondary">category</span>
                                    <p className="mt-4 text-text-secondary">No {activeTab} categories yet</p>
                                    <button
                                        onClick={() => {
                                            resetForm()
                                            setShowAddModal(true)
                                        }}
                                        className="mt-4 text-primary font-medium hover:underline"
                                    >
                                        Create your first category
                                    </button>
                                </div>
                            )}

                            {/* Categories Grid */}
                            {!isLoading && !error && categories && categories.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {categories.map((cat) => (
                                        <div key={cat.id} className="group bg-surface-highlight p-4 rounded-xl border border-transparent hover:border-primary/30 transition-all flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-full ${getIconBgClass(cat.color)} flex items-center justify-center ${getIconColorClass(cat.color)}`}>
                                                    <span className="material-symbols-outlined">{cat.icon || 'category'}</span>
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-white">{cat.name}</h3>
                                                    <p className="text-xs text-text-secondary">{cat.description || 'No description'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => openEditModal(cat)}
                                                    className="p-2 text-text-secondary hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">edit</span>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(cat.id)}
                                                    className="p-2 text-text-secondary hover:text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="border-t border-[#3d5245] p-4 flex justify-between items-center bg-background-dark">
                            <p className="text-sm text-text-secondary">
                                Showing {categories?.length || 0} {activeTab} categories
                            </p>
                        </div>
                    </div>

                    {/* Currency Settings Card */}
                    <div className="bg-surface-dark rounded-2xl border border-[#3d5245] overflow-hidden">
                        <div className="p-6 border-b border-[#3d5245]">
                            <h3 className="text-lg font-bold text-white">Currency Settings</h3>
                            <p className="text-sm text-text-secondary mt-1">Choose your preferred currency for displaying amounts</p>
                        </div>
                        <div className="p-6">
                            <div className="flex flex-col gap-4">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Display Currency</label>
                                <div className="grid grid-cols-2 gap-3 max-w-md">
                                    <button
                                        onClick={() => setCurrency('USD')}
                                        className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm transition-all ${currency === 'USD' ? 'bg-primary text-background-dark' : 'bg-surface-highlight text-text-secondary hover:bg-[#3a4b35]'}`}
                                    >
                                        <span className="text-xl">$</span>
                                        <span>USD (Dollar)</span>
                                    </button>
                                    <button
                                        onClick={() => setCurrency('IDR')}
                                        className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-sm transition-all ${currency === 'IDR' ? 'bg-primary text-background-dark' : 'bg-surface-highlight text-text-secondary hover:bg-[#3a4b35]'}`}
                                    >
                                        <span className="text-xl">Rp</span>
                                        <span>IDR (Rupiah)</span>
                                    </button>
                                </div>
                                <p className="text-xs text-text-secondary mt-2">
                                    {currency === 'IDR' ? 'Exchange rate: 1 USD = Rp 16.000' : 'Amounts are shown in US Dollars'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Danger Zone Card */}
                    <div className="bg-surface-dark rounded-2xl border border-red-500/30 overflow-hidden">
                        <div className="p-6 border-b border-red-500/30">
                            <h3 className="text-lg font-bold text-red-500">Danger Zone</h3>
                            <p className="text-sm text-text-secondary mt-1">Irreversible actions for your account. Choose what data to delete.</p>
                        </div>
                        <div className="p-6 flex flex-col gap-4">
                            {/* Reset Transactions */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface-highlight border border-[#3d5245]">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500">
                                        <span className="material-symbols-outlined">receipt_long</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white">Reset Transactions</h4>
                                        <p className="text-sm text-text-secondary">Delete all your transactions history.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleResetData('transactions')}
                                    disabled={resetData.isPending}
                                    className="shrink-0 px-5 py-2.5 rounded-full bg-orange-500/10 text-orange-500 font-bold border border-orange-500/30 hover:bg-orange-500/20 transition-colors disabled:opacity-50 text-sm"
                                >
                                    {resetData.isPending ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>

                            {/* Reset Categories */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface-highlight border border-[#3d5245]">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                                        <span className="material-symbols-outlined">category</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white">Reset Categories</h4>
                                        <p className="text-sm text-text-secondary">Delete all your custom categories.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleResetData('categories')}
                                    disabled={resetData.isPending}
                                    className="shrink-0 px-5 py-2.5 rounded-full bg-purple-500/10 text-purple-500 font-bold border border-purple-500/30 hover:bg-purple-500/20 transition-colors disabled:opacity-50 text-sm"
                                >
                                    {resetData.isPending ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>

                            {/* Reset Uploads/Receipts */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface-highlight border border-[#3d5245]">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                        <span className="material-symbols-outlined">image</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white">Reset Uploads</h4>
                                        <p className="text-sm text-text-secondary">Delete all your uploaded receipt images.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleResetData('uploads')}
                                    disabled={resetData.isPending}
                                    className="shrink-0 px-5 py-2.5 rounded-full bg-blue-500/10 text-blue-500 font-bold border border-blue-500/30 hover:bg-blue-500/20 transition-colors disabled:opacity-50 text-sm"
                                >
                                    {resetData.isPending ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>

                            {/* Reset All Data */}
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-red-500/5 border border-red-500/30">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
                                        <span className="material-symbols-outlined">delete_forever</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-red-400">Reset All Data</h4>
                                        <p className="text-sm text-text-secondary">Delete all transactions, categories, and uploads. This cannot be undone.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleResetData('all')}
                                    disabled={resetData.isPending}
                                    className="shrink-0 px-5 py-2.5 rounded-full bg-red-500/10 text-red-500 font-bold border border-red-500/30 hover:bg-red-500/20 transition-colors disabled:opacity-50 text-sm"
                                >
                                    {resetData.isPending ? 'Deleting...' : 'Delete All'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Category Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
                    <div className="bg-surface-dark rounded-2xl border border-[#3d5245] w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-[#3d5245] sticky top-0 bg-surface-dark z-10">
                            <h3 className="text-2xl font-bold text-white">Add New Category</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-text-secondary hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form className="p-6 flex flex-col gap-6" onSubmit={handleAddSubmit}>
                            {/* Category Name */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Category Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., Groceries, Salary, etc."
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white placeholder:text-text-secondary"
                                />
                            </div>

                            {/* Description */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Description (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Brief description of this category"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white placeholder:text-text-secondary"
                                />
                            </div>

                            {/* Icon Selection */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Select Icon</label>
                                <div className="grid grid-cols-5 gap-2 p-4 bg-background-dark border border-[#3d5245] rounded-xl max-h-40 overflow-y-auto">
                                    {iconOptions.map((icon) => (
                                        <button
                                            key={icon}
                                            type="button"
                                            onClick={() => setSelectedIcon(icon)}
                                            className={`flex items-center justify-center p-3 rounded-lg transition-all ${selectedIcon === icon ? 'bg-primary/20 text-primary' : 'bg-surface-highlight hover:bg-primary/20 hover:text-primary text-text-secondary'}`}
                                        >
                                            <span className="material-symbols-outlined">{icon}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color Selection */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Select Color</label>
                                <div className="grid grid-cols-6 gap-2">
                                    {colorOptions.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setSelectedColor(color)}
                                            className={`${color} h-10 rounded-lg hover:scale-110 transition-transform border-2 ${selectedColor === color ? 'border-white' : 'border-transparent hover:border-white'}`}
                                        ></button>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 sticky bottom-0 bg-surface-dark pb-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-3 rounded-full border border-[#3d5245] text-text-secondary font-bold hover:bg-surface-highlight transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createCategory.isPending}
                                    className="flex-1 py-3 rounded-full bg-primary text-background-dark font-bold hover:bg-green-400 transition-colors shadow-[0_0_20px_rgba(70,236,19,0.3)] disabled:opacity-50"
                                >
                                    {createCategory.isPending ? 'Creating...' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Category Modal */}
            {showEditModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowEditModal(false)}>
                    <div className="bg-surface-dark rounded-2xl border border-[#3d5245] w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-[#3d5245] sticky top-0 bg-surface-dark z-10">
                            <h3 className="text-2xl font-bold text-white">Edit Category</h3>
                            <button onClick={() => setShowEditModal(false)} className="text-text-secondary hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-2xl">close</span>
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form className="p-6 flex flex-col gap-6" onSubmit={handleEditSubmit}>
                            {/* Category Name */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Category Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g., Groceries, Salary, etc."
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white placeholder:text-text-secondary"
                                />
                            </div>

                            {/* Description */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Description (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Brief description of this category"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-background-dark border border-[#3d5245] rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none text-white placeholder:text-text-secondary"
                                />
                            </div>

                            {/* Icon Selection */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Select Icon</label>
                                <div className="grid grid-cols-5 gap-2 p-4 bg-background-dark border border-[#3d5245] rounded-xl max-h-40 overflow-y-auto">
                                    {iconOptions.map((icon) => (
                                        <button
                                            key={icon}
                                            type="button"
                                            onClick={() => setSelectedIcon(icon)}
                                            className={`flex items-center justify-center p-3 rounded-lg transition-all ${selectedIcon === icon ? 'bg-primary/20 text-primary' : 'bg-surface-highlight hover:bg-primary/20 hover:text-primary text-text-secondary'}`}
                                        >
                                            <span className="material-symbols-outlined">{icon}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color Selection */}
                            <div className="flex flex-col gap-2">
                                <label className="text-sm font-bold uppercase text-text-secondary tracking-wider">Select Color</label>
                                <div className="grid grid-cols-6 gap-2">
                                    {colorOptions.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() => setSelectedColor(color)}
                                            className={`${color} h-10 rounded-lg hover:scale-110 transition-transform border-2 ${selectedColor === color ? 'border-white' : 'border-transparent hover:border-white'}`}
                                        ></button>
                                    ))}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3 pt-4 sticky bottom-0 bg-surface-dark pb-2">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 py-3 rounded-full border border-[#3d5245] text-text-secondary font-bold hover:bg-surface-highlight transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={updateCategory.isPending}
                                    className="flex-1 py-3 rounded-full bg-primary text-background-dark font-bold hover:bg-green-400 transition-colors shadow-[0_0_20px_rgba(70,236,19,0.3)] disabled:opacity-50"
                                >
                                    {updateCategory.isPending ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
