import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, Loader2, AlertCircle, Ship } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { login } from '../api/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const { t } = useLanguageStore();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await login({ email, password });
            if (response.success) {
                setAuth(response.data, response.data.token);
                // Assuming 'role' is part of response.data or needs to be derived
                // For now, I'll add the toast as requested.
                // If 'role' is needed for localStorage, it should be extracted from response.data
                // localStorage.setItem('role', response.data.role); // Example if role is in response.data

                toast.success('Login successful!');

                // The provided Code Edit had an incomplete switch statement.
                // I'm only adding the toast.success as per the explicit instruction.
                // If role-based redirection is intended, it needs to be fully implemented.
                navigate('/');
            } else {
                setError(response.message || 'Identity verification failed');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid credentials or server synchronization error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 mesh-gradient relative overflow-hidden selection:bg-primary-200">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[500px] h-[500px] bg-primary-200/20 rounded-full blur-[100px] animate-pulse-slow" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[500px] h-[500px] bg-blue-100/20 rounded-full blur-[100px] animate-pulse-slow" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-md w-full premium-glass p-12 rounded-[48px] shadow-2xl relative z-10 border-white/50"
            >
                <div className="text-center mb-12">
                    <Link to="/" className="inline-flex items-center gap-3 group mb-8">
                        <div className="bg-slate-900 p-3 rounded-2xl text-primary-400">
                            <Ship className="h-8 w-8" />
                        </div>
                        <span className="font-black text-2xl tracking-tighter bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                            CRONOS
                        </span>
                    </Link>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">{t.login.title}</h2>
                    <p className="mt-3 text-sm text-slate-500 font-medium">
                        {t.login.subtitle}
                    </p>
                </div>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="bg-red-500 text-white p-5 rounded-3xl flex items-center gap-4 mb-8 shadow-xl shadow-red-500/20 ring-1 ring-red-400/50"
                        >
                            <AlertCircle className="w-6 h-6 flex-shrink-0" />
                            <p className="text-xs font-black uppercase tracking-widest">{error}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <form className="space-y-8" onSubmit={handleSubmit}>
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.login.emailLabel}</label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    type="email"
                                    required
                                    className="block w-full pl-14 pr-6 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900"
                                    placeholder={t.login.emailPlaceholder}
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.login.passwordLabel}</label>
                                <button type="button" className="text-[10px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider">
                                    {t.login.forgotPassword}
                                </button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    type="password"
                                    required
                                    className="block w-full pl-14 pr-6 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900"
                                    placeholder={t.login.passwordPlaceholder}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-5 rounded-3xl shadow-2xl shadow-slate-900/30 disabled:opacity-50 text-sm font-black uppercase tracking-widest group"
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-3">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                {t.login.submitting}
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                {t.login.submitButton}
                                <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </span>
                        )}
                    </button>
                </form>

                <div className="text-center mt-12">
                    <p className="text-xs text-slate-400 font-medium">
                        {t.login.noAccount}{' '}
                        <Link to="/register" className="font-black text-primary-600 hover:text-primary-700 uppercase tracking-widest ml-1">
                            {t.login.registerLink}
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
