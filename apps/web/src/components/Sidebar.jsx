import clsx from 'clsx'
import { useSession, useSignOut } from '../hooks'

export default function Sidebar({ isOpen, onClose, currentView, onViewChange }) {
    const { data: session } = useSession()
    const signOut = useSignOut()

    const handleLogout = () => {
        signOut.mutate()
    }

    // Menu items based on the "4 menus" instruction and mapped to Dashboard HTML icons where possible
    const navItems = [
        { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
        { id: 'transactions', icon: 'credit_card', label: 'Transactions' }, // Using 'credit_card' from Dashboard HTML
        { id: 'reports', icon: 'monitoring', label: 'Reports' }, // Using 'monitoring' (Analytics icon) for Reports
        { id: 'settings', icon: 'settings', label: 'Settings' },
    ]

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={clsx(
                    "fixed inset-0 z-20 bg-black/50 transition-opacity lg:hidden",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
            />

            <aside className={clsx(
                "fixed inset-y-0 left-0 z-30 flex w-72 flex-col justify-between border-r border-slate-200 bg-card-light p-6 transition-transform dark:border-white/10 dark:bg-background-dark lg:static lg:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex flex-col gap-8">
                    {/* Logo */}
                    <div className="flex items-center gap-3 px-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary">
                            <span className="material-symbols-outlined text-2xl">ssid_chart</span>
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">FinanceFlow</h1>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex flex-col gap-2">
                        {navItems.map((item) => {
                            const isActive = currentView === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        onViewChange(item.id)
                                        onClose()
                                    }}
                                    className={clsx(
                                        "flex w-full items-center gap-4 rounded-full px-4 py-3 text-sm transition-colors",
                                        isActive
                                            ? "bg-primary font-semibold text-background-dark shadow-sm"
                                            : "font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                                    )}
                                >
                                    <span className="material-symbols-outlined">{item.icon}</span>
                                    {item.label}
                                </button>
                            )
                        })}
                    </nav>
                </div>

                {/* User Profile */}
                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/5">
                    <div
                        className="h-10 w-10 overflow-hidden rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold"
                    >
                        {session?.user?.name?.charAt(0)?.toUpperCase() || session?.user?.email?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                    <div className="flex flex-col text-left flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {session?.user?.name || 'User'}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {session?.user?.email || ''}
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        disabled={signOut.isPending}
                        className="text-slate-400 hover:text-red-500 disabled:opacity-50 transition-colors p-1"
                        title="Logout"
                    >
                        {signOut.isPending ? (
                            <div className="size-5 rounded-full border-2 border-slate-300 border-t-slate-500 animate-spin"></div>
                        ) : (
                            <span className="material-symbols-outlined text-xl">logout</span>
                        )}
                    </button>
                </div>
            </aside>
        </>
    )
}
