import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, UserPlus, Loader2, AlertCircle, User, Phone, Briefcase, CheckCircle2, Ship, ChevronRight } from 'lucide-react';
import { register } from '../api/auth';
import { toast } from 'react-hot-toast';
import { useLanguageStore } from '../store/useLanguageStore';
import { motion, AnimatePresence } from 'framer-motion';

const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        role: 'KONSUMEN',
        name: '',
        phone: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const navigate = useNavigate();
    const { t } = useLanguageStore();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const response = await register(formData);
            if (response.success) {
                setSuccess(true);
                toast.success('Registration successful!');
                setTimeout(() => navigate('/login'), 2000);
            } else {
                setError(response.message || 'Registration failed');
                toast.error(response.message || 'Registration failed');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Server synchronization error');
            toast.error(err.response?.data?.message || 'Server synchronization error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 mesh-gradient relative overflow-hidden selection:bg-primary-200">
            {/* Background Orbs */}
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-primary-200/20 rounded-full blur-[120px] animate-pulse-slow" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[600px] h-[600px] bg-blue-100/20 rounded-full blur-[120px] animate-pulse-slow" />

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-2xl w-full premium-glass p-12 rounded-[56px] shadow-2xl relative z-10 border-white/50"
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
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">{t.register.title}</h2>
                    <p className="mt-3 text-sm text-slate-500 font-medium italic">
                        {t.register.subtitle}
                    </p>
                </div>

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-red-500 text-white p-5 rounded-3xl flex items-center gap-4 mb-8 shadow-xl shadow-red-500/20"
                        >
                            <AlertCircle className="w-6 h-6" />
                            <p className="text-xs font-black uppercase tracking-widest">{error}</p>
                        </motion.div>
                    )}

                    {success && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-primary-600 text-white p-6 rounded-[32px] flex items-center gap-4 mb-8 shadow-xl shadow-primary-900/20"
                        >
                            <CheckCircle2 className="w-8 h-8" />
                            <div>
                                <p className="font-black uppercase tracking-widest text-sm">Nexus Link Established</p>
                                <p className="text-xs text-primary-100 mt-1">Redirecting to Access Portal...</p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <form className="space-y-8" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.register.nameLabel}</label>
                            <div className="relative">
                                <User className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    name="name"
                                    type="text"
                                    required
                                    className="block w-full pl-14 pr-6 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900"
                                    placeholder={t.register.namePlaceholder}
                                    value={formData.name}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.register.emailLabel}</label>
                            <div className="relative">
                                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    name="email"
                                    type="email"
                                    required
                                    className="block w-full pl-14 pr-6 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900"
                                    placeholder={t.register.emailPlaceholder}
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.register.roleLabel}</label>
                            <div className="relative">
                                <Briefcase className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
                                <select
                                    name="role"
                                    className="block w-full pl-14 pr-10 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900 appearance-none uppercase text-xs tracking-widest"
                                    value={formData.role}
                                    onChange={handleChange}
                                >
                                    <option value="KONSUMEN">{t.register.roles.KONSUMEN}</option>
                                    <option value="PETAMBAK">{t.register.roles.PETAMBAK}</option>
                                    <option value="LOGISTIK">{t.register.roles.LOGISTIK}</option>
                                </select>
                                <ChevronRight className="absolute right-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 rotate-90" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.register.phoneLabel}</label>
                            <div className="relative">
                                <Phone className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    name="phone"
                                    type="text"
                                    className="block w-full pl-14 pr-6 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900"
                                    placeholder={t.register.phonePlaceholder}
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.register.passwordLabel}</label>
                            <div className="relative">
                                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                <input
                                    name="password"
                                    type="password"
                                    required
                                    className="block w-full pl-14 pr-6 py-5 bg-white/50 border border-white rounded-2xl focus:bg-white focus:ring-4 focus:ring-primary-500/10 transition-all outline-none font-bold text-slate-900"
                                    placeholder={t.register.passwordPlaceholder}
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-6 rounded-3xl shadow-2xl shadow-slate-900/30 disabled:opacity-50 text-sm font-black uppercase tracking-widest group mt-4 flex items-center justify-center gap-3"
                    >
                        {loading ? (
                            <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                        ) : (
                            <>
                                {t.register.submitButton}
                                <UserPlus className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <div className="text-center mt-12 pt-8 border-t border-white/40">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                        {t.register.hasAccount}{' '}
                        <Link to="/login" className="font-black text-primary-600 hover:text-primary-700 ml-2">
                            {t.register.loginLink}
                        </Link>
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default RegisterPage;
