import { useState } from 'react';
import { useSignIn } from '../hooks';

export default function Login({ onSwitchToRegister }) {
    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const signIn = useSignIn();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await signIn.mutateAsync({ email, password });
            // Session will be detected by App.jsx automatically
        } catch (err) {
            setError(err.message || 'Failed to sign in. Please check your credentials.');
        }
    };

    return (
        <div className="flex min-h-screen w-full bg-background-dark">
            {/* Left Side: Visual/Branding */}
            <div className="hidden lg:flex w-1/2 relative bg-[#0a1109] overflow-hidden flex-col justify-between p-12">
                {/* Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-background-dark"></div>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent"></div>

                {/* Animated Grid Pattern */}
                <div className="absolute inset-0 opacity-20">
                    <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(to right, #46ec13 1px, transparent 1px), linear-gradient(to bottom, #46ec13 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
                </div>

                {/* Logo */}
                <div className="relative z-10 flex items-center gap-3 text-white">
                    <div className="flex items-center justify-center size-12 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary">
                        <span className="material-symbols-outlined text-2xl">ssid_chart</span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-wide">FinanceFlow</h2>
                </div>

                {/* Feature Cards */}
                <div className="relative z-10 flex flex-col gap-6">
                    {/* Feature List */}
                    <div className="bg-surface-dark/60 backdrop-blur-sm border border-white/5 rounded-2xl p-6">
                        <h3 className="text-lg font-bold text-white mb-4">Why FinanceFlow?</h3>
                        <div className="flex flex-col gap-3">
                            {[
                                { icon: 'shield', text: 'Bank-level security encryption' },
                                { icon: 'insights', text: 'AI-powered spending insights' },
                                { icon: 'sync', text: 'Real-time sync across devices' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                        <span className="material-symbols-outlined text-lg">{item.icon}</span>
                                    </div>
                                    <span className="text-sm text-gray-300">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side: Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 lg:p-20 relative">
                {/* Mobile Logo */}
                <div className="lg:hidden absolute top-6 left-6 flex items-center gap-2 text-white">
                    <div className="flex items-center justify-center size-8 rounded-full bg-primary/20 text-primary">
                        <span className="material-symbols-outlined text-lg">ssid_chart</span>
                    </div>
                    <span className="font-bold text-lg">FinanceFlow</span>
                </div>

                <div className="w-full max-w-[440px] flex flex-col gap-8">
                    {/* Header */}
                    <div className="flex flex-col gap-2 text-center lg:text-left">
                        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
                            Welcome Back
                        </h1>
                        <p className="text-base text-text-secondary">
                            Securely manage your personal and business finances.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm flex items-center gap-2">
                            <span className="material-symbols-outlined text-lg">error</span>
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                        {/* Email Field */}
                        <label className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-gray-300">Email Address</span>
                            <div className="relative">
                                <input
                                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#3d5245] text-sm text-black caret-black placeholder:text-gray-400 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                    placeholder="name@example.com"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={signIn.isPending}
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                                    <span className="material-symbols-outlined text-[20px]">mail</span>
                                </div>
                            </div>
                        </label>

                        {/* Password Field */}
                        <label className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-300">Password</span>
                                <a className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors" href="#">Forgot Password?</a>
                            </div>
                            <div className="relative">
                                <input
                                    className="w-full h-12 px-4 pr-12 rounded-xl bg-white border border-[#3d5245] text-sm text-black caret-black placeholder:text-gray-400 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                    placeholder="Enter your password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={signIn.isPending}
                                />
                                <button
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition-colors cursor-pointer p-1"
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <span className="material-symbols-outlined text-[20px]">
                                        {showPassword ? "visibility_off" : "visibility"}
                                    </span>
                                </button>
                            </div>
                        </label>

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={signIn.isPending}
                            className="w-full h-12 mt-2 bg-primary hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-background-dark font-bold text-base rounded-full transition-all shadow-[0_0_20px_rgba(70,236,19,0.3)] hover:shadow-[0_0_30px_rgba(70,236,19,0.5)] flex items-center justify-center gap-2"
                        >
                            {signIn.isPending ? (
                                <>
                                    <div className="size-5 rounded-full border-2 border-background-dark/30 border-t-background-dark animate-spin"></div>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Log In
                                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="text-center mt-4">
                        <p className="text-text-secondary text-sm">
                            Don't have an account?
                            <button
                                onClick={onSwitchToRegister}
                                className="font-bold text-primary hover:text-green-400 ml-1"
                            >
                                Create an account
                            </button>
                        </p>
                    </div>

                    {/* Secure Badge */}
                    <div className="flex justify-center items-center gap-2 mt-2 opacity-60">
                        <span className="material-symbols-outlined text-sm text-text-secondary">lock</span>
                        <span className="text-xs text-text-secondary">256-bit SSL Secure Connection</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
