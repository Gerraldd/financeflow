import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import StatsGrid from './components/StatsGrid'
import ChartSection from './components/ChartSection'
import TransactionsTable from './components/TransactionsTable'
import Transactions from './components/Transactions'
import Reports from './components/Reports'
import Settings from './components/Settings'
import Login from './components/Login'
import Register from './components/Register'
import { useSession } from './hooks'
import { CurrencyProvider } from './context/CurrencyContext'

function App() {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [currentView, setCurrentView] = useState('transactions')
    const [authView, setAuthView] = useState('login') // 'login' or 'register'

    // Use Better Auth session instead of local state
    const { data: session, isPending } = useSession()
    const isAuthenticated = !!session?.user

    // Show loading while checking session
    if (isPending) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background-dark">
                <div className="flex flex-col items-center gap-4">
                    <div className="size-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin"></div>
                    <span className="text-text-secondary">Loading...</span>
                </div>
            </div>
        )
    }

    // Show auth pages if not authenticated
    if (!isAuthenticated) {
        if (authView === 'register') {
            return (
                <Register
                    onSwitchToLogin={() => setAuthView('login')}
                />
            )
        }
        return (
            <Login
                onSwitchToRegister={() => setAuthView('register')}
            />
        )
    }

    return (
        <CurrencyProvider>
            <div className="flex h-screen w-full">
                {/* Side Navigation with routing props */}
                <Sidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                    currentView={currentView}
                    onViewChange={setCurrentView}
                />

                {/* Main Content */}
                <main className="flex flex-1 flex-col overflow-hidden relative">
                    {/* Mobile Header */}
                    <div className="lg:hidden flex items-center justify-between p-4 border-b border-surface-highlight bg-surface-dark">
                        <div className="flex items-center gap-2">
                            <div
                                className="bg-center bg-no-repeat bg-cover rounded-full size-8"
                                style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBVBylv_eFmNSMugXNzpmcS4KNDltXNFcB52KTOpPzU3zKngzycLE0UKpALa6PEzyzy6cCh6u10shDQvh9joacru0d9v24G_lQlcL0KL1i9zWMg0aN3TgWdDRmSjOOhh3sVq9ySefCkWpGbMNFMcMuLwaOPEGb-aeuTSWOCNy1mYa3M_c6dBXNNE9lL-l1Et-_1DF58KarFN7xugGLRRhsPvPr-FRCh_5A7W8ghYpdDYbe6kJuw__CQ4Ua8nyFk26JKqBLb-r_f5YU")' }}
                            />
                            <span className="font-bold">FinanceFlow</span>
                        </div>
                        <button className="text-white material-symbols-outlined" onClick={() => setSidebarOpen(!sidebarOpen)}>
                            menu
                        </button>
                    </div>

                    {/* View Switcher */}
                    {currentView === 'dashboard' && (
                        <div className="flex-1 overflow-y-auto">
                            <Header />
                            <div className="px-6 pb-6 md:px-10 md:pb-10">
                                <div className="flex flex-col gap-6 max-w-[1200px]">
                                    <StatsGrid />
                                    <ChartSection />
                                    <TransactionsTable onViewChange={setCurrentView} />
                                </div>
                            </div>
                        </div>
                    )}

                    {currentView === 'transactions' && <Transactions />}

                    {currentView === 'reports' && <Reports />}

                    {currentView === 'settings' && <Settings />}

                </main>
            </div>
        </CurrencyProvider>
    )
}

export default App

