import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Ship, Menu, X, User, ShoppingCart, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { motion, AnimatePresence } from 'framer-motion';
import LanguageSwitcher from './LanguageSwitcher';
import { toast } from 'react-hot-toast';

const Navbar: React.FC = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const { user, logout } = useAuthStore();
    const location = useLocation();
    const { t } = useLanguageStore();

    const navLinks = [
        { name: t.nav.traceability, path: '/traceability', icon: ShieldCheck },
        {
            name: t.nav.marketplace,
            path: '/shop',
            icon: ShoppingCart,
            show: !user || user.roles.includes('ROLE_KONSUMEN')
        },
        { name: t.nav.features, path: '/features', icon: ShieldCheck },
    ].filter(link => link.show !== false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-[100] px-6 py-6 pointer-events-none">
            <div className="max-w-7xl mx-auto flex justify-between items-center pointer-events-auto">
                {/* Logo Section */}
                <Link to="/" className="premium-glass px-8 py-4 rounded-[28px] flex items-center gap-3 group transition-all hover:scale-105 active:scale-95 shadow-2xl">
                    <div className="bg-slate-900 p-2 rounded-xl text-primary-400 group-hover:rotate-12 transition-transform duration-500">
                        <Ship className="h-6 w-6" />
                    </div>
                    <span className="font-black text-xl tracking-tighter bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                        CRONOS
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-3 premium-glass p-2 rounded-[32px] shadow-2xl border-white/40">
                    {navLinks.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${location.pathname === link.path
                                ? 'bg-slate-900 text-white shadow-xl'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                                }`}
                        >
                            <link.icon className="w-4 h-4" />
                            {link.name}
                        </Link>
                    ))}

                    <div className="w-px h-6 bg-slate-200 mx-1" />

                    <LanguageSwitcher />

                    <div className="w-px h-6 bg-slate-200 mx-1" />

                    {user ? (
                        <div className="flex items-center gap-2">
                            <Link to="/dashboard" className="bg-primary-600 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-primary-500 transition-all shadow-lg shadow-primary-900/20 active:scale-95 flex items-center gap-2">
                                <User className="w-4 h-4" />
                                {t.nav.console}
                            </Link>
                            <button
                                onClick={() => { logout(); toast.success('Logged out successfully'); }}
                                className="p-3 text-slate-400 hover:text-red-500 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl active:scale-95">
                            {t.nav.accessPortal}
                        </Link>
                    )}
                </div>

                {/* Mobile Toggle */}
                <div className="lg:hidden">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="premium-glass p-4 rounded-2xl text-slate-900 shadow-2xl active:scale-90 transition-all"
                    >
                        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="lg:hidden absolute top-32 left-6 right-6 premium-glass rounded-[40px] p-8 shadow-[0_40px_100px_rgba(0,0,0,0.1)] pointer-events-auto border-4 border-white"
                    >
                        <div className="space-y-4">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.path}
                                    to={link.path}
                                    onClick={() => setIsOpen(false)}
                                    className="block p-5 rounded-3xl bg-slate-50 font-black text-slate-400 uppercase tracking-[0.2em] text-xs hover:bg-primary-50 hover:text-primary-600 transition-all"
                                >
                                    {link.name}
                                </Link>
                            ))}

                            <div className="flex justify-center py-2">
                                <LanguageSwitcher />
                            </div>

                            <div className="h-px bg-slate-100 my-4" />
                            {user ? (
                                <>
                                    <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block p-5 rounded-3xl bg-slate-900 text-white font-black uppercase tracking-widest text-center shadow-2xl">
                                        {t.nav.openDashboard}
                                    </Link>
                                    <button onClick={() => { logout(); toast.success('Logged out successfully'); setIsOpen(false); }} className="w-full p-5 rounded-3xl text-red-500 font-black uppercase tracking-widest text-xs">
                                        {t.nav.signOut}
                                    </button>
                                </>
                            ) : (
                                <Link to="/login" onClick={() => setIsOpen(false)} className="block p-5 rounded-3xl bg-slate-900 text-white font-black uppercase tracking-widest text-center shadow-2xl">
                                    {t.nav.loginToCore}
                                </Link>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
