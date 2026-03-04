import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Truck,
    Users,
    Settings,
    LogOut,
    Search,
    MessageSquare,
    ChevronRight,
    Ship,
    Menu,
    X,
    Bell,
    Wallet,
    ShieldCheck,
    FileText,
    User,
    Activity
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { motion, AnimatePresence } from 'framer-motion';
import LanguageSwitcher from './LanguageSwitcher';

interface SidebarItemProps {
    to: string;
    icon: React.ElementType;
    label: string;
    active?: boolean;
    onClick?: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ to, icon: Icon, label, active, onClick }) => (
    <Link
        to={to}
        onClick={onClick}
        className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${active
            ? 'bg-slate-900 text-white shadow-xl shadow-slate-900/10'
            : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
            }`}
    >
        <Icon className={`w-5 h-5 ${active ? 'text-primary-400' : 'group-hover:text-primary-600'}`} />
        <span className="font-bold text-sm">{label}</span>
        {active && <ChevronRight className="ml-auto w-4 h-4 text-primary-400" />}
    </Link>
);

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, logout } = useAuthStore();
    const { t } = useLanguageStore();
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const pageTitles: Record<string, { title: string; subtitle: string }> = {
        '/dashboard': { title: t.dashboard.commandCenter, subtitle: t.dashboard.commandCenterSub },
        '/dashboard/batches': { title: t.dashboard.batchLedger, subtitle: t.dashboard.batchLedgerSub },
        '/dashboard/deliveries': { title: t.dashboard.fleetOps, subtitle: t.dashboard.fleetOpsSub },
        '/dashboard/users': { title: t.dashboard.identityRegistry, subtitle: t.dashboard.identityRegistrySub },
        '/dashboard/chat': { title: t.dashboard.secureComms, subtitle: t.dashboard.secureCommsSub },
        '/dashboard/settings': { title: t.dashboard.systemConfig, subtitle: t.dashboard.systemConfigSub },
        '/dashboard/reports': { title: 'System Reports', subtitle: 'Audit and analyze network performance and compliance' },
        '/dashboard/validation': { title: 'Validation Center', subtitle: 'Verify and approve system-wide activities' },
        '/dashboard/wallet': { title: 'Digital Wallet', subtitle: 'Manage your transactions and balances' },
        '/dashboard/feed': { title: 'Social Feed', subtitle: 'Connect with the CRONOS community' },
        '/dashboard/profile': { title: 'My Profile', subtitle: 'Manage your identity and preferences' },
    };

    const menuItems = [
        { to: '/dashboard', icon: LayoutDashboard, label: t.dashboard.overview },
        { to: '/dashboard/batches', icon: Package, label: t.dashboard.myBatches, roles: ['PETAMBAK'] },
        { to: '/dashboard/deliveries', icon: Truck, label: t.dashboard.shipments, roles: ['LOGISTIK'] },
        { to: '/dashboard/validation', icon: ShieldCheck, label: 'Validation Center', roles: ['ADMIN'] },
        { to: '/dashboard/reports', icon: FileText, label: 'System Reports', roles: ['ADMIN'] },
        { to: '/dashboard/users', icon: Users, label: t.dashboard.users, roles: ['ADMIN'] },
        { to: '/dashboard/chat', icon: MessageSquare, label: t.dashboard.messages },
        { to: '/dashboard/wallet', icon: Wallet, label: 'Wallet', roles: ['KONSUMEN'] },
        { to: '/dashboard/feed', icon: Activity, label: 'Social Feed' },
        { to: '/dashboard/profile', icon: User, label: 'My Profile' },
        { to: '/dashboard/settings', icon: Settings, label: t.dashboard.settings },
    ];

    const filteredItems = menuItems.filter(item =>
        !item.roles || (user && item.roles.some(role => user.roles.includes(`ROLE_${role}`)))
    );

    const currentPage = pageTitles[location.pathname] || { title: 'Dashboard', subtitle: 'Platform overview' };

    const roleBadge = user?.roles[0]?.replace('ROLE_', '') || 'USER';
    const roleColors: Record<string, string> = {
        ADMIN: 'bg-red-500/10 text-red-600',
        PETAMBAK: 'bg-primary-500/10 text-primary-700',
        LOGISTIK: 'bg-blue-500/10 text-blue-700',
        KONSUMEN: 'bg-purple-500/10 text-purple-700',
    };

    const SidebarContent = () => (
        <>
            <div className="flex items-center gap-4 mb-12 px-2">
                <div className="bg-slate-900 p-3 rounded-2xl shadow-xl shadow-slate-900/10">
                    <Ship className="text-primary-400 w-6 h-6" />
                </div>
                <div>
                    <span className="text-xl font-black tracking-tighter text-slate-900 block leading-none">
                        CRONOS
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300">Console v1.0</span>
                </div>
            </div>

            <nav className="flex-1 space-y-2">
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300 ml-5 mb-4">{t.dashboard.navigation}</p>
                {filteredItems.map((item) => (
                    <SidebarItem
                        key={item.to}
                        to={item.to}
                        icon={item.icon}
                        label={item.label}
                        active={location.pathname === item.to}
                        onClick={() => setIsMobileOpen(false)}
                    />
                ))}
            </nav>

            <div className="pt-6 mt-6 border-t border-slate-100">
                <div className="mb-5 flex justify-center">
                    <LanguageSwitcher />
                </div>

                <div className="bg-slate-50 p-5 rounded-[28px] mb-5 flex items-center gap-4">
                    <div className="bg-slate-900 w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black shadow-lg text-lg">
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div className="overflow-hidden flex-1">
                        <p className="font-black text-slate-900 truncate text-sm leading-tight">{user?.name}</p>
                        <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full mt-1 inline-block ${roleColors[roleBadge] || 'bg-slate-100 text-slate-500'}`}>
                            {roleBadge}
                        </span>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-4 px-5 py-4 text-red-400 hover:bg-red-50 w-full rounded-2xl transition-all font-bold text-sm group"
                >
                    <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                    {t.dashboard.signOut}
                </button>
            </div>
        </>
    );

    return (
        <div className="flex min-h-screen bg-slate-50 relative">
            <aside className="w-80 bg-white border-r border-slate-100 p-8 hidden lg:flex flex-col fixed h-full z-20">
                <nav className="flex flex-col h-full">
                    <SidebarContent />
                </nav>
            </aside>

            <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-slate-900 p-2 rounded-xl">
                        <Ship className="text-primary-400 w-5 h-5" />
                    </div>
                    <span className="font-black text-lg tracking-tighter text-slate-900">CRONOS</span>
                </div>
                <button
                    onClick={() => setIsMobileOpen(true)}
                    className="bg-slate-50 p-3 rounded-xl text-slate-900"
                >
                    <Menu className="w-6 h-6" />
                </button>
            </div>

            <AnimatePresence>
                {isMobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-900/30 backdrop-blur-md z-40 lg:hidden"
                            onClick={() => setIsMobileOpen(false)}
                        />
                        <motion.aside
                            initial={{ x: -320 }}
                            animate={{ x: 0 }}
                            exit={{ x: -320 }}
                            transition={{ type: 'spring', damping: 30 }}
                            className="fixed top-0 left-0 bottom-0 w-80 bg-white p-8 flex flex-col z-50 shadow-2xl lg:hidden"
                        >
                            <button
                                onClick={() => setIsMobileOpen(false)}
                                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900"
                            >
                                <X className="w-6 h-6" />
                            </button>
                            <SidebarContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            <main className="flex-1 lg:ml-80 p-6 lg:p-12 pt-24 lg:pt-12 relative">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
                    <div>
                        <h1 className="text-3xl lg:text-4xl font-black text-slate-900 mb-1 tracking-tight">
                            {currentPage.title}
                        </h1>
                        <p className="text-slate-400 font-medium text-sm">{currentPage.subtitle}</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group hidden md:block">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 group-focus-within:text-primary-600 transition-colors" />
                            <input
                                type="text"
                                placeholder={t.dashboard.searchPlaceholder}
                                className="bg-white border border-slate-100 rounded-2xl pl-12 pr-6 py-3.5 text-sm outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-200 transition-all w-64 shadow-sm font-medium"
                            />
                        </div>
                        <button className="bg-white p-3.5 rounded-2xl border border-slate-100 text-slate-400 relative hover:text-primary-600 transition-colors shadow-sm active:scale-95">
                            <div className="absolute top-2.5 right-2.5 w-2 h-2 bg-primary-600 rounded-full border-2 border-white" />
                            <Bell className="w-5 h-5" />
                        </button>
                        <button className="bg-slate-900 p-3.5 rounded-2xl text-white shadow-lg shadow-slate-900/10 active:scale-95 hidden md:block">
                            <Settings className="w-5 h-5" />
                        </button>
                    </div>
                </header>

                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="relative z-10"
                >
                    {children}
                </motion.div>

                <div className="fixed top-0 right-0 w-[40vw] h-[40vh] bg-primary-100/20 rounded-full blur-[150px] -mr-[20vw] -mt-[20vh] pointer-events-none" />
                <div className="fixed bottom-0 left-[30%] w-[20vw] h-[20vh] bg-blue-50/30 rounded-full blur-[100px] pointer-events-none" />
            </main>
        </div>
    );
};

export default DashboardLayout;
