import { useState } from 'react';
import { useSignUp } from '../hooks';

export default function Register({ onSwitchToLogin }) {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const signUp = useSignUp();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate passwords match
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        // Validate password length
        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        try {
            await signUp.mutateAsync({ email, password, name });
            // Session will be detected by App.jsx automatically
        } catch (err) {
            setError(err.message || 'Failed to create account. Please try again.');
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
                    {/* Benefits */}
                    <div className="bg-surface-dark/80 backdrop-blur-sm border border-primary/20 rounded-2xl p-8">
                        <h3 className="text-xl font-bold text-white mb-6">Start Your Financial Journey</h3>
                        <div className="flex flex-col gap-4">
                            {[
                                { icon: 'check_circle', text: 'Free to start, no credit card required', color: 'text-primary' },
                                { icon: 'check_circle', text: 'Connect unlimited bank accounts', color: 'text-primary' },
                                { icon: 'check_circle', text: 'Smart budgeting & expense tracking', color: 'text-primary' },
                                { icon: 'check_circle', text: 'Export reports anytime (PDF/CSV)', color: 'text-primary' },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <span className={`material-symbols-outlined ${item.color}`}>{item.icon}</span>
                                    <span className="text-gray-300">{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Trust Indicators */}
                    <div className="flex gap-4">
                        <div className="bg-surface-dark/60 backdrop-blur-sm border border-white/5 rounded-xl p-4 flex-1 text-center">
                            <p className="text-2xl font-bold text-primary">50K+</p>
                            <p className="text-xs text-text-secondary">Active Users</p>
                        </div>
                        <div className="bg-surface-dark/60 backdrop-blur-sm border border-white/5 rounded-xl p-4 flex-1 text-center">
                            <p className="text-2xl font-bold text-primary">4.9★</p>
                            <p className="text-xs text-text-secondary">User Rating</p>
                        </div>
                        <div className="bg-surface-dark/60 backdrop-blur-sm border border-white/5 rounded-xl p-4 flex-1 text-center">
                            <p className="text-2xl font-bold text-primary">99.9%</p>
                            <p className="text-xs text-text-secondary">Uptime</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side: Register Form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 lg:p-12 relative">
                {/* Mobile Logo */}
                <div className="lg:hidden absolute top-6 left-6 flex items-center gap-2 text-white">
                    <div className="flex items-center justify-center size-8 rounded-full bg-primary/20 text-primary">
                        <span className="material-symbols-outlined text-lg">ssid_chart</span>
                    </div>
                    <span className="font-bold text-lg">FinanceFlow</span>
                </div>

                <div className="w-full max-w-[440px] flex flex-col gap-5">
                    {/* Header */}
                    <div className="flex flex-col gap-2 text-center lg:text-left">
                        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
                            Create Account
                        </h1>
                        <p className="text-base text-text-secondary">
                            Join thousands managing their finances smarter.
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
                    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                        {/* Name Field */}
                        <label className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-gray-300">Full Name</span>
                            <div className="relative">
                                <input
                                    className="w-full h-12 px-4 rounded-xl bg-white border border-[#3d5245] text-sm text-black caret-black placeholder:text-gray-400 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                    placeholder="John Doe"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    disabled={signUp.isPending}
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                                    <span className="material-symbols-outlined text-[20px]">person</span>
                                </div>
                            </div>
                        </label>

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
                                    disabled={signUp.isPending}
                                />
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none">
                                    <span className="material-symbols-outlined text-[20px]">mail</span>
                                </div>
                            </div>
                        </label>

                        {/* Password Field */}
                        <label className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-gray-300">Password</span>
                            <div className="relative">
                                <input
                                    className="w-full h-12 px-4 pr-12 rounded-xl bg-white border border-[#3d5245] text-sm text-black caret-black placeholder:text-gray-400 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                    placeholder="Create a strong password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    disabled={signUp.isPending}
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

                        {/* Confirm Password Field */}
                        <label className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-gray-300">Confirm Password</span>
                            <div className="relative">
                                <input
                                    className="w-full h-12 px-4 pr-12 rounded-xl bg-white border border-[#3d5245] text-sm text-black caret-black placeholder:text-gray-400 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                    placeholder="Confirm your password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    disabled={signUp.isPending}
                                />
                                <button
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-primary transition-colors cursor-pointer p-1"
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                >
                                    <span className="material-symbols-outlined text-[20px]">
                                        {showConfirmPassword ? "visibility_off" : "visibility"}
                                    </span>
                                </button>
                            </div>
                        </label>

                        {/* Register Button */}
                        <button
                            type="submit"
                            disabled={signUp.isPending}
                            className="w-full h-12 mt-2 bg-primary hover:bg-green-400 disabled:opacity-50 disabled:cursor-not-allowed text-background-dark font-bold text-base rounded-full transition-all shadow-[0_0_20px_rgba(70,236,19,0.3)] hover:shadow-[0_0_30px_rgba(70,236,19,0.5)] flex items-center justify-center gap-2"
                        >
                            {signUp.isPending ? (
                                <>
                                    <div className="size-5 rounded-full border-2 border-background-dark/30 border-t-background-dark animate-spin"></div>
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Footer */}
                    <div className="text-center">
                        <p className="text-text-secondary text-sm">
                            Already have an account?
                            <button
                                onClick={onSwitchToLogin}
                                className="font-bold text-primary hover:text-green-400 ml-1"
                            >
                                Log in
                            </button>
                        </p>
                    </div>

                    {/* Secure Badge */}
                    <div className="flex justify-center items-center gap-2 opacity-60">
                        <span className="material-symbols-outlined text-sm text-text-secondary">lock</span>
                        <span className="text-xs text-text-secondary">256-bit SSL Secure Connection</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
