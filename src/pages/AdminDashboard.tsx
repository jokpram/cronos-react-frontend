import React from 'react';
import {
    Users,
    ShieldAlert,
    FileText,
    Activity,
    UserCheck,
    Ban,
    MoreHorizontal,
    ShieldCheck,
    Globe,
    Database
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import axios from '../api/axios';
import { useLanguageStore } from '../store/useLanguageStore';

const AdminDashboard: React.FC = () => {
    const { t } = useLanguageStore();
    const statCards = [
        { icon: Users, label: t.admin.totalUsers, value: '2,543', change: '+12%', color: 'bg-slate-900 text-white shadow-slate-900/20', changeColor: 'text-primary-400' },
        { icon: ShieldAlert, label: t.admin.securityEvents, value: '18', change: '4 Critical', color: 'bg-red-600 text-white shadow-red-600/20', changeColor: 'text-red-200' },
        { icon: Activity, label: t.admin.nodeUptime, value: '99.9%', change: 'Stable', color: 'bg-primary-900 text-white shadow-primary-900/20', changeColor: 'text-primary-400' },
        { icon: FileText, label: t.admin.auditTrails, value: '1.2k', change: '24h', color: 'bg-blue-600 text-white shadow-blue-600/20', changeColor: 'text-blue-200' },
    ];
    const { data: usersResponse } = useQuery({
        queryKey: ['admin-users'],
        queryFn: () => axios.get('/auth/users').then(res => res.data).catch(() => ({ data: [] }))
    });

    const users = usersResponse?.data || [];

    const mockUsers = [
        { name: 'Budi Santoso', email: 'petambak@cronos.com', role: 'PETAMBAK', status: 'Active', time: '2m ago' },
        { name: 'Slamet Logistics', email: 'logistik@cronos.com', role: 'LOGISTIK', status: 'Active', time: '15m ago' },
        { name: 'Ahmad Yani', email: 'konsumen@cronos.com', role: 'KONSUMEN', status: 'Active', time: '1h ago' },
        { name: 'Dark Side', email: 'unknown@hacker.com', role: 'KONSUMEN', status: 'Suspended', time: '2d ago' },
    ];

    const displayUsers = users.length > 0 ? users : mockUsers;

    const roleColors: Record<string, string> = {
        PETAMBAK: 'bg-primary-50 text-primary-700',
        LOGISTIK: 'bg-blue-50 text-blue-700',
        KONSUMEN: 'bg-purple-50 text-purple-700',
        ADMIN: 'bg-red-50 text-red-700',
    };

    return (
        <main className="space-y-12 pb-20">
            {/* Stats Grid */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
                {statCards.map((stat, i) => (
                    <motion.article
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`${stat.color} p-8 rounded-[40px] shadow-xl relative overflow-hidden group`}
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-[0.08] group-hover:scale-125 transition-transform duration-1000">
                            <stat.icon className="w-32 h-32" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-6">
                                <stat.icon className="w-7 h-7 opacity-80" />
                                <span className={`${stat.changeColor} text-[10px] font-black uppercase tracking-widest`}>{stat.change}</span>
                            </div>
                            <p className="text-3xl font-black tracking-tighter mb-1">{stat.value}</p>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">{stat.label}</p>
                        </div>
                    </motion.article>
                ))}
            </section>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-12">
                {/* User Management Table */}
                <div className="xl:col-span-2">
                    <div className="bg-white rounded-[48px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 lg:p-10 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h2 className="text-2xl font-black text-slate-900 tracking-tight">{t.admin.identityRegistry}</h2>
                                <p className="text-slate-400 text-sm font-medium mt-1">{t.admin.systemSubtitle}</p>
                            </div>
                            <div className="flex gap-2">
                                <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-900/10">{t.admin.allNodes}</button>
                                <button className="text-slate-400 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-colors">{t.admin.pending}</button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50/50 text-slate-300 text-[9px] font-black uppercase tracking-[0.2em]">
                                        <th className="px-8 lg:px-10 py-5">Identity</th>
                                        <th className="px-6 py-5">Role</th>
                                        <th className="px-6 py-5">Status</th>
                                        <th className="px-6 py-5 hidden md:table-cell">Last Seen</th>
                                        <th className="px-8 py-5">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {displayUsers.map((user: any, i: number) => (
                                        <motion.tr
                                            key={i}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: i * 0.05 }}
                                            className="hover:bg-primary-50/20 transition-colors group"
                                        >
                                            <td className="px-8 lg:px-10 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black shadow-lg shadow-slate-900/10 group-hover:scale-110 transition-transform">
                                                        {(user.name || user.email).charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-slate-900 text-sm">{user.name || 'Unknown'}</p>
                                                        <p className="text-[10px] text-slate-400 font-bold tracking-wider">{user.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <span className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest ${roleColors[user.role] || 'bg-slate-100 text-slate-500'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className="flex items-center gap-2.5">
                                                    <div className={`w-2.5 h-2.5 rounded-full ${user.status === 'Active' || user.isActive ? 'bg-primary-500 shadow-lg shadow-primary-500/30' : 'bg-red-500 shadow-lg shadow-red-500/30'}`} />
                                                    <span className="text-sm font-bold text-slate-600">{user.status || (user.isActive ? 'Active' : 'Inactive')}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 text-sm text-slate-400 font-medium hidden md:table-cell">
                                                {user.time || 'Recently'}
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex gap-1">
                                                    <button className="p-2.5 text-slate-300 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
                                                        <UserCheck className="w-5 h-5" />
                                                    </button>
                                                    <button className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                                        <Ban className="w-5 h-5" />
                                                    </button>
                                                    <button className="p-2.5 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                                                        <MoreHorizontal className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Panel: System Health */}
                <div className="space-y-10">
                    <div className="bg-slate-900 p-12 rounded-[56px] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] rotate-12 group-hover:scale-125 transition-transform duration-1000">
                            <Globe className="w-64 h-64" />
                        </div>
                        <div className="relative z-10 space-y-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="bg-primary-500/10 p-3 rounded-2xl border border-white/5">
                                    <ShieldCheck className="text-primary-400 w-7 h-7" />
                                </div>
                                <h3 className="text-xl font-black tracking-tight">{t.admin.systemIntegrity}</h3>
                            </div>

                            <div className="space-y-6">
                                {[
                                    { label: t.admin.blockchainNode, value: 92, status: 'Active', color: 'bg-primary-500' },
                                    { label: t.admin.apiGateway, value: 99, status: 'Optimal', color: 'bg-blue-500' },
                                    { label: t.admin.dbCluster, value: 87, status: 'Healthy', color: 'bg-cyan-500' },
                                ].map((metric) => (
                                    <div key={metric.label}>
                                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                                            <span className="text-slate-400">{metric.label}</span>
                                            <span className="text-primary-400">{metric.status}</span>
                                        </div>
                                        <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden ring-1 ring-white/5">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${metric.value}%` }}
                                                transition={{ duration: 1, delay: 0.3 }}
                                                className={`${metric.color} h-full rounded-full`}
                                                style={{ boxShadow: `0 0 15px ${metric.color === 'bg-primary-500' ? 'rgba(34,197,94,0.4)' : 'rgba(59,130,246,0.4)'}` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="card-premium">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="bg-slate-900 p-3 rounded-2xl text-primary-400 shadow-lg">
                                <Database className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-black text-slate-900 tracking-tight">{t.admin.protocolStats}</h3>
                        </div>
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.admin.batchesAnchored}</span>
                                <span className="text-lg font-black text-slate-900">847</span>
                            </div>
                            <div className="h-px bg-slate-100" />
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.admin.shipmentsVerified}</span>
                                <span className="text-lg font-black text-slate-900">1,293</span>
                            </div>
                            <div className="h-px bg-slate-100" />
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.admin.revenue30d}</span>
                                <span className="text-lg font-black text-primary-600">Rp 45.2M</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ♻ CIRCULAR ANALYTICS */}
            <CircularAdminSection />
        </main>
    );
};

const CircularAdminSection: React.FC = () => {
    const { t } = useLanguageStore();
    const { data: analytics } = useQuery({
        queryKey: ['circular-admin-analytics'],
        queryFn: async () => {
            const res = await axios.get('/circular/admin/analytics');
            return res.data?.data;
        },
    });

    const stats = analytics || { totalMaterials: 0, totalWasteKg: 0, totalProcessedKg: 0, totalCo2Saved: 0, avgSustainabilityScore: 0, ecoVerifiedFarms: 0, topFarms: [] };

    return (
        <div className="mt-16">
            <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                <Activity className="w-7 h-7 text-green-600" />
                {t.circular.title}
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
                {[
                    { label: t.circular.totalWaste, value: `${parseFloat(stats.totalWasteKg || 0).toFixed(0)} kg`, color: 'bg-amber-50 text-amber-700 border-amber-100' },
                    { label: t.circular.totalProcessed, value: `${parseFloat(stats.totalProcessedKg || 0).toFixed(0)} kg`, color: 'bg-green-50 text-green-700 border-green-100' },
                    { label: t.circular.totalCo2Saved, value: `${parseFloat(stats.totalCo2Saved || 0).toFixed(1)} kg`, color: 'bg-blue-50 text-blue-700 border-blue-100' },
                    { label: t.circular.ecoFarms, value: `${stats.ecoVerifiedFarms}`, color: 'bg-purple-50 text-purple-700 border-purple-100' },
                ].map((s, i) => (
                    <div key={i} className={`${s.color} p-6 rounded-[28px] border`}>
                        <p className="text-[9px] font-black uppercase tracking-widest mb-2 opacity-70">{s.label}</p>
                        <p className="text-2xl font-black tracking-tighter">{s.value}</p>
                    </div>
                ))}
            </div>

            {stats.topFarms && stats.topFarms.length > 0 && (
                <div className="bg-white/80 backdrop-blur-xl rounded-[32px] p-8 border border-white shadow-lg">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 mb-6">{t.circular.farmRanking}</p>
                    <div className="space-y-4">
                        {stats.topFarms.slice(0, 5).map((farm: any, i: number) => (
                            <div key={farm.id || i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                                <div className="flex items-center gap-4">
                                    <span className="w-8 h-8 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-xs">{i + 1}</span>
                                    <span className="font-bold text-slate-900">{farm.farmName}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-lg font-black text-slate-900">{parseFloat(farm.finalScore).toFixed(1)}</span>
                                    {farm.isEcoVerified && (
                                        <span className="px-3 py-1 bg-green-100 text-green-700 text-[9px] font-black rounded-full uppercase tracking-widest">
                                            {t.circular.ecoVerified}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
