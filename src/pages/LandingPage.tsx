import React from 'react';
import {
    ShieldCheck,
    Database,
    Ship,
    ArrowRight,
    Globe,
    Zap,
    Lock,
    Cpu,
    ChevronDown
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguageStore } from '../store/useLanguageStore';

const LandingPage: React.FC = () => {
    const { t } = useLanguageStore();

    return (
        <div className="flex flex-col min-h-screen selection:bg-primary-200 selection:text-primary-900">
            {/* Cinematic Hero Section */}
            <section className="relative min-h-[90vh] flex items-center overflow-hidden mesh-gradient pb-20">
                <div className="absolute top-0 right-0 -mr-40 -mt-40 w-[600px] h-[600px] bg-primary-200/30 rounded-full blur-[120px] animate-pulse-slow" />
                <div className="absolute bottom-10 left-10 w-96 h-96 bg-blue-100/20 rounded-full blur-[100px] animate-pulse-slow" />

                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10 w-full">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -60 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full premium-glass text-primary-700 font-black text-xs uppercase tracking-[0.2em] mb-10"
                            >
                                <div className="w-2 h-2 rounded-full bg-primary-600 animate-pulse" />
                                <span>{t.landing.badge}</span>
                            </motion.div>

                            <h1 className="mb-10 text-glow-primary">
                                {t.landing.heroTitle1} <br />
                                <span className="text-primary-600 bg-gradient-to-r from-primary-600 to-primary-900 bg-clip-text text-transparent">{t.landing.heroTitle2}</span>
                            </h1>

                            <p className="text-xl text-slate-500 mb-12 max-w-xl leading-relaxed font-medium">
                                {t.landing.heroDesc}
                            </p>

                            <div className="flex flex-col sm:flex-row gap-6">
                                <Link to="/shop" className="btn-primary px-10 py-5 text-lg group shadow-2xl shadow-slate-900/20">
                                    {t.landing.ctaExplore}
                                    <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-2 transition-transform duration-500" />
                                </Link>
                                <Link to="/traceability" className="btn-outline px-10 py-5 text-lg bg-white/50 backdrop-blur-md">
                                    {t.landing.ctaVerify}
                                </Link>
                            </div>

                            <div className="mt-16 flex items-center gap-8 grayscale opacity-40">
                                <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">
                                    <Cpu className="w-4 h-4" /> {t.landing.badgeAI}
                                </div>
                                <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">
                                    <Lock className="w-4 h-4" /> {t.landing.badgeWeb3}
                                </div>
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0 }}
                            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                            className="relative group"
                        >
                            <div className="relative p-4 rounded-[64px] bg-white/30 backdrop-blur-3xl border border-white/50 shadow-[0_40px_100px_rgba(0,0,0,0.1)] ring-1 ring-white/20">
                                <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent rounded-[60px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                                <img
                                    src="https://images.unsplash.com/photo-1559742811-8242895276c0?auto=format&fit=crop&q=80&w=1200"
                                    alt="Sovereign Shrimp Farm"
                                    className="rounded-[48px] w-full object-cover h-[600px] shadow-inner"
                                />

                                <motion.div
                                    className="absolute -bottom-10 -right-10 premium-glass p-8 rounded-[40px] shadow-2xl animate-float max-w-xs"
                                >
                                    <div className="flex gap-4 items-start mb-4">
                                        <div className="bg-primary-600 p-3 rounded-2xl text-white">
                                            <ShieldCheck className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-900 leading-tight">Authenticity Guardian</p>
                                            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black mt-1">Status: {t.petambak.unbreakable}</p>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                        <div className="bg-primary-600 h-full w-full animate-pulse" />
                                    </div>
                                </motion.div>

                                <div className="absolute -top-10 -left-10 bg-slate-900 text-white p-8 rounded-[40px] shadow-2xl shadow-slate-900/40 hidden xl:block">
                                    <Zap className="text-primary-400 w-8 h-8 mb-3" />
                                    <p className="text-2xl font-black italic">99.9%</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Uptime</p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce opacity-20">
                    <ChevronDown className="w-8 h-8" />
                </div>
            </section>

            {/* Feature Matrix */}
            <section className="py-32 bg-slate-50 relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-24">
                        <div className="max-w-2xl">
                            <h2 className="mb-6">{t.landing.sectionTitle} <br /> <span className="text-slate-400">{t.landing.sectionTitleAccent}</span></h2>
                            <p className="text-xl text-slate-500 font-medium leading-relaxed">
                                {t.landing.sectionDesc}
                            </p>
                        </div>
                        <Link to="/features" className="text-primary-600 font-black uppercase tracking-[0.2em] text-xs flex items-center gap-3 group">
                            {t.landing.deepDive} <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        <motion.div whileHover={{ y: -10 }} className="card-premium group">
                            <div className="bg-slate-900 w-16 h-16 rounded-3xl flex items-center justify-center text-primary-400 mb-10 shadow-xl shadow-slate-900/20 group-hover:scale-110 transition-transform duration-500">
                                <Database className="w-8 h-8" />
                            </div>
                            <h3 className="mb-4">{t.landing.feature1Title}</h3>
                            <p className="text-slate-500 leading-relaxed font-medium">{t.landing.feature1Desc}</p>
                        </motion.div>

                        <motion.div whileHover={{ y: -10 }} className="card-premium group">
                            <div className="bg-primary-600 w-16 h-16 rounded-3xl flex items-center justify-center text-white mb-10 shadow-xl shadow-primary-600/20 group-hover:scale-110 transition-transform duration-500">
                                <ShieldCheck className="w-8 h-8" />
                            </div>
                            <h3 className="mb-4">{t.landing.feature2Title}</h3>
                            <p className="text-slate-500 leading-relaxed font-medium">{t.landing.feature2Desc}</p>
                        </motion.div>

                        <motion.div whileHover={{ y: -10 }} className="card-premium group">
                            <div className="bg-slate-100 w-16 h-16 rounded-3xl flex items-center justify-center text-slate-900 mb-10 group-hover:scale-110 transition-transform duration-500">
                                <Globe className="w-8 h-8" />
                            </div>
                            <h3 className="mb-4">{t.landing.feature3Title}</h3>
                            <p className="text-slate-500 leading-relaxed font-medium">{t.landing.feature3Desc}</p>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Dynamic CTA */}
            <section className="py-24 max-w-7xl mx-auto px-6 w-full">
                <div className="bg-slate-900 rounded-[64px] p-20 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10">
                        <div className="grid grid-cols-10 h-full">
                            {Array.from({ length: 40 }).map((_, i) => (
                                <div key={i} className="border border-white/20 p-8" />
                            ))}
                        </div>
                    </div>

                    <div className="relative z-10">
                        <h2 className="text-white mb-8">{t.landing.ctaTitle} <br />{t.landing.ctaTitle2}</h2>
                        <p className="text-slate-400 text-lg mb-12 max-w-xl mx-auto font-medium">
                            {t.landing.ctaDesc}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-6 justify-center">
                            <Link to="/login" className="bg-white text-slate-900 px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-primary-50 transition-colors shadow-2xl">
                                {t.landing.ctaJoin}
                            </Link>
                            <Link to="/shop" className="bg-white/10 text-white px-12 py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-white/20 transition-colors border border-white/20">
                                {t.landing.ctaShop}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 text-white py-20 relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.02]">
                    <div className="grid grid-cols-20 h-full">
                        {Array.from({ length: 100 }).map((_, i) => (
                            <div key={i} className="border border-white/20" />
                        ))}
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-16">
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="bg-primary-600 p-2.5 rounded-xl">
                                    <Ship className="text-white w-6 h-6" />
                                </div>
                                <span className="text-2xl font-black tracking-tighter">CRONOS</span>
                            </div>
                            <p className="text-slate-400 font-medium leading-relaxed max-w-md mb-8">
                                {t.landing.footerDesc}
                            </p>
                            <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                                <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />
                                {t.landing.footerStatus}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">{t.landing.footerPlatform}</h4>
                            <ul className="space-y-4">
                                {[
                                    { label: t.nav.features, to: '/features' },
                                    { label: t.nav.marketplace, to: '/shop' },
                                    { label: t.nav.traceability, to: '/traceability' },
                                ].map((link) => (
                                    <li key={link.to}>
                                        <Link to={link.to} className="text-slate-400 hover:text-white transition-colors font-medium text-sm">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-6">{t.landing.footerAccess}</h4>
                            <ul className="space-y-4">
                                {[
                                    { label: t.common.login, to: '/login' },
                                    { label: t.common.register, to: '/register' },
                                    { label: t.common.dashboard, to: '/dashboard' },
                                ].map((link) => (
                                    <li key={link.to}>
                                        <Link to={link.to} className="text-slate-400 hover:text-white transition-colors font-medium text-sm">
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="h-px bg-white/5 mb-10" />

                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <p className="text-slate-500 text-sm font-medium">
                            © {new Date().getFullYear()} {t.landing.footerCopyright}
                        </p>
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-600">
                            {t.landing.footerTagline}
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
