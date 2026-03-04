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
import { toast } from 'react-hot-toast';

const AdminDashboard: React.FC<{ view?: string }> = ({ view }) => {
    const { t } = useLanguageStore();
    const [userTab, setUserTab] = React.useState<'ALL' | 'PENDING'>('ALL');
    const { data: usersResponse, refetch: refetchUsers } = useQuery({
        queryKey: ['admin-users'],
        queryFn: () => axios.get('/auth/users').then(res => res.data).catch(() => ({ data: [] }))
    });

    const { data: batchesResponse } = useQuery({
        queryKey: ['admin-batches'],
        queryFn: () => axios.get('/batches').then(res => res.data).catch(() => ({ data: [] }))
    });

    const users = usersResponse?.data || [];
    const batches = batchesResponse?.data || [];

    const statCards = [
        {
            icon: Users,
            label: t.admin.totalUsers,
            value: users.length.toString(),
            change: '+100%',
            color: 'bg-slate-900 text-white shadow-slate-900/20',
            changeColor: 'text-primary-400'
        },
        {
            icon: ShieldAlert,
            label: t.admin.securityEvents,
            value: '0',
            change: 'Normal',
            color: 'bg-red-600 text-white shadow-red-600/20',
            changeColor: 'text-red-200'
        },
        {
            icon: Activity,
            label: t.admin.nodeUptime,
            value: '99.9%',
            change: 'Stable',
            color: 'bg-primary-900 text-white shadow-primary-900/20',
            changeColor: 'text-primary-400'
        },
        {
            icon: FileText,
            label: t.admin.auditTrails,
            value: batches.length.toString(),
            change: 'Live',
            color: 'bg-blue-600 text-white shadow-blue-600/20',
            changeColor: 'text-blue-200'
        },
    ];

    const mockUsers = [
        { name: 'Budi Santoso', email: 'petambak@cronos.com', role: 'PETAMBAK', status: 'Active', time: '2m ago' },
        { name: 'Slamet Logistics', email: 'logistik@cronos.com', role: 'LOGISTIK', status: 'Active', time: '15m ago' },
        { name: 'Ahmad Yani', email: 'konsumen@cronos.com', role: 'KONSUMEN', status: 'Active', time: '1h ago' },
        { name: 'Dark Side', email: 'unknown@hacker.com', role: 'KONSUMEN', status: 'Suspended', time: '2d ago' },
    ];

    const displayUsers = users.length > 0 ? users : mockUsers;
    const filteredUsers = displayUsers.filter((u: any) => {
        if (userTab === 'ALL') return true;
        return u.status === 'PENDING';
    });

    const roleColors: Record<string, string> = {
        PETAMBAK: 'bg-primary-50 text-primary-700',
        LOGISTIK: 'bg-blue-50 text-blue-700',
        KONSUMEN: 'bg-purple-50 text-purple-700',
        ADMIN: 'bg-red-50 text-red-700',
    };

    const renderOverview = () => (
        <div className="space-y-12">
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
                <div className="xl:col-span-2">
                    {renderUserManagement()}
                </div>
                <div className="space-y-10">
                    {renderSystemHealth()}
                    {renderProtocolStats()}
                </div>
            </div>

            <CircularAdminSection />
        </div>
    );

    const renderUserManagement = () => (
        <section className="bg-white rounded-[48px] border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-8 lg:p-10 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{t.admin.identityRegistry}</h2>
                    <p className="text-slate-400 text-sm font-medium mt-1">{t.admin.systemSubtitle}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setUserTab('ALL')}
                        className={`${userTab === 'ALL' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10' : 'text-slate-400 hover:bg-slate-50'} px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors`}
                    >
                        {t.admin.allNodes}
                    </button>
                    <button
                        onClick={() => setUserTab('PENDING')}
                        className={`${userTab === 'PENDING' ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/10' : 'text-slate-400 hover:bg-slate-50'} px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors`}
                    >
                        {t.admin.pending}
                    </button>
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
                        {filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-10 py-20 text-center text-slate-400 font-bold italic">No users found</td>
                            </tr>
                        ) : (
                            filteredUsers.map((user: any, i: number) => (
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
                                                <p className="text-[10px] text-slate-400 font-bold tracking-wider">{user.email || 'No Email'}</p>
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
                                            {user.status === 'PENDING' && (
                                                <>
                                                    <button onClick={() => handleVerifyUser(user.id, 'approve')} className="p-2.5 text-slate-300 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all" title="Approve">
                                                        <UserCheck className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => handleVerifyUser(user.id, 'reject')} className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="Reject">
                                                        <Ban className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                            <button className="p-2.5 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                                                <MoreHorizontal className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );

    const renderSystemHealth = () => (
        <aside className="bg-slate-900 p-12 rounded-[56px] text-white shadow-2xl relative overflow-hidden group">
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
        </aside>
    );

    const renderProtocolStats = () => (
        <aside className="card-premium">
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
        </aside>
    );

    const renderReports = () => (
        <div className="space-y-12">
            <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Reports</h2>
                <p className="text-slate-400 text-sm font-medium mt-1">Audit and analyze network performance and compliance</p>
            </div>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <article className="bg-white rounded-[48px] border border-slate-100 shadow-sm p-10 space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                            <FileText className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Activity Logs</h3>
                    </div>
                    <div className="space-y-4">
                        {[
                            { event: 'Admin Login', actor: 'admin@cronos.com', time: '2 mins ago', status: 'SUCCESS' },
                            { event: 'Batch Verified', actor: 'admin@cronos.com', time: '15 mins ago', status: 'COMPLETED' },
                            { event: 'System Backup', actor: 'SYSTEM', time: '1 hour ago', status: 'SUCCESS' },
                        ].map((log, i) => (
                            <div key={i} className="flex justify-between items-center py-4 border-b border-slate-50 last:border-0">
                                <div>
                                    <p className="font-bold text-slate-900">{log.event}</p>
                                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{log.actor} • {log.time}</p>
                                </div>
                                <span className="px-3 py-1 bg-slate-900 text-white text-[9px] font-black rounded-lg uppercase tracking-[0.2em]">{log.status}</span>
                            </div>
                        ))}
                    </div>
                </article>

                <article className="bg-slate-900 rounded-[48px] p-10 text-white shadow-2xl space-y-8">
                    <div className="flex items-center gap-4">
                        <div className="bg-white/10 p-3 rounded-2xl text-primary-400">
                            <Activity className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-black tracking-tight">Network Health</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                        <div className="p-6 rounded-[32px] bg-white/5 border border-white/5">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Node Uptime</p>
                            <p className="text-2xl font-black italic text-primary-400">99.99%</p>
                        </div>
                        <div className="p-6 rounded-[32px] bg-white/5 border border-white/5">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Sync Status</p>
                            <p className="text-2xl font-black italic">OPTIMAL</p>
                        </div>
                    </div>
                    <div className="pt-4 border-t border-white/10">
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Real-time Latency (ms)</p>
                        <div className="flex items-end gap-2 h-16">
                            {[40, 60, 45, 70, 50, 65, 55, 60, 50, 40].map((h, i) => (
                                <div key={i} className="flex-1 bg-primary-500/30 rounded-t-lg" style={{ height: `${h}%` }} />
                            ))}
                        </div>
                    </div>
                </article>
            </section>

            <section className="bg-white rounded-[48px] border border-slate-100 shadow-sm p-10">
                <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Compliance & Audits</h3>
                    <button
                        onClick={handleDownloadReport}
                        className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform active:scale-95 shadow-xl"
                    >
                        Download Activity Report
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-300 text-[9px] font-black uppercase tracking-[0.2em]">
                                <th className="px-6 py-5">Audit ID</th>
                                <th className="px-6 py-5">Frequency</th>
                                <th className="px-6 py-5">Next Check</th>
                                <th className="px-6 py-5">Security Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {[
                                { id: 'AUD-9921', freq: 'Monthly', next: '2026-03-15', status: 'SECURE' },
                                { id: 'AUD-8842', freq: 'Weekly', next: '2026-03-01', status: 'PENDING' },
                            ].map((audit) => (
                                <tr key={audit.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-8 font-black text-slate-900">{audit.id}</td>
                                    <td className="px-6 py-8 text-slate-500 font-medium">{audit.freq}</td>
                                    <td className="px-6 py-8 text-slate-500 font-medium">{audit.next}</td>
                                    <td className="px-6 py-8">
                                        <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.1em] ${audit.status === 'SECURE' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {audit.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );

    return (
        <main className="space-y-12 pb-20">
            {view === 'validation' && renderValidationCenter()}
            {view === 'reports' && renderReports()}
            {view === 'users' && (
                <div className="xl:col-span-2">
                    {renderUserManagement()}
                </div>
            )}
            {(view === 'overview' || !view) && renderOverview()}
        </main>
    );

    function renderValidationCenter() {
        return (
            <div className="space-y-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Validation Center</h2>
                        <p className="text-slate-400 text-sm font-medium mt-1">Verify and approve system-wide activities</p>
                    </div>
                </div>

                <section className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2 space-y-12">
                        {/* Batch Verification Queue */}
                        <article className="bg-white rounded-[48px] border border-slate-100 shadow-sm overflow-hidden">
                            <div className="p-8 lg:p-10 border-b border-slate-50">
                                <h3 className="text-xl font-black text-slate-900 tracking-tight">Petambak: Batch Verification Queue</h3>
                                <p className="text-slate-400 text-sm font-medium mt-1">Process pending product batches for marketplace listing</p>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-slate-50/50 text-slate-300 text-[9px] font-black uppercase tracking-[0.2em]">
                                            <th className="px-8 lg:px-10 py-5">Batch ID</th>
                                            <th className="px-6 py-5">Species / Farm</th>
                                            <th className="px-6 py-5">Stock</th>
                                            <th className="px-6 py-5">Status</th>
                                            <th className="px-8 py-5 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {batches.filter((b: any) => b.verificationStatus === 'PENDING').length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-10 py-20 text-center text-slate-400 font-bold italic">No pending batches found</td>
                                            </tr>
                                        ) : (
                                            batches.filter((b: any) => b.verificationStatus === 'PENDING').map((batch: any) => (
                                                <tr key={batch.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-8 lg:px-10 py-6 text-sm font-black text-slate-900 truncate max-w-[120px]">{batch.id}</td>
                                                    <td className="px-6 py-6 font-bold text-slate-600">
                                                        {batch.species} <br />
                                                        <span className="text-[10px] text-slate-400 uppercase tracking-widest">{batch.farmName || 'Unknown Farm'}</span>
                                                    </td>
                                                    <td className="px-6 py-6 font-black text-slate-900">{batch.totalCount}</td>
                                                    <td className="px-6 py-6">
                                                        <span className="bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest">PENDING</span>
                                                    </td>
                                                    <td className="px-8 py-6 text-right">
                                                        <div className="flex gap-2 justify-end">
                                                            <button
                                                                onClick={() => handleVerifyBatch(batch.id, 'VERIFIED')}
                                                                className="bg-primary-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-primary-900/20 active:scale-95"
                                                            >
                                                                Verify
                                                            </button>
                                                            <button
                                                                onClick={() => handleVerifyBatch(batch.id, 'REJECTED')}
                                                                className="bg-red-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-900/20 active:scale-95"
                                                            >
                                                                Reject
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </article>

                        {/* Logistik Oversight */}
                        <article className="bg-white rounded-[48px] border border-slate-100 shadow-sm p-10">
                            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Logistik: Shipment Monitoring</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="p-8 rounded-[32px] bg-slate-50 border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Active Deliveries</p>
                                    <div className="flex items-end gap-4">
                                        <span className="text-4xl font-black text-slate-900">12</span>
                                        <span className="text-primary-600 text-sm font-bold mb-1">+2 urgent</span>
                                    </div>
                                </div>
                                <div className="p-8 rounded-[32px] bg-slate-50 border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Avg. Delivery Time</p>
                                    <div className="flex items-end gap-4">
                                        <span className="text-4xl font-black text-slate-900">4.2h</span>
                                        <span className="text-blue-600 text-sm font-bold mb-1">-15% improved</span>
                                    </div>
                                </div>
                            </div>
                        </article>
                    </div>

                    <aside className="space-y-12">
                        {/* Konsumen Oversight */}
                        <article className="bg-slate-900 p-10 rounded-[56px] text-white shadow-2xl space-y-8">
                            <h3 className="text-xl font-black tracking-tight">Konsumen Oversight</h3>
                            <div className="space-y-6">
                                <div className="p-6 rounded-[32px] bg-white/5 border border-white/5">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Wallet Volume</p>
                                    <p className="text-2xl font-black italic text-primary-400">Rp 128.5M</p>
                                </div>
                                <div className="p-6 rounded-[32px] bg-white/5 border border-white/5">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Daily Transactions</p>
                                    <p className="text-2xl font-black italic">456</p>
                                </div>
                            </div>
                            <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-50 transition-colors">
                                View Activity Log
                            </button>
                        </article>

                        {/* Verification Rules */}
                        <article className="card-premium">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="bg-primary-50 p-3 rounded-2xl text-primary-600">
                                    <ShieldCheck className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-black text-slate-900 tracking-tight">Security Protocol</h3>
                            </div>
                            <p className="text-slate-500 text-sm font-medium leading-relaxed">
                                All batches must be verified by an administrator before they are visible to consumers in the open marketplace.
                            </p>
                        </article>
                    </aside>
                </section>
            </div>
        );
    }

    async function handleVerifyUser(id: string, action: 'approve' | 'reject') {
        try {
            await axios.post(`/auth/users/${id}/${action}`);
            toast.success(`User ${action}d successfully`);
            refetchUsers();
        } catch (error: any) {
            console.error(`Failed to ${action} user`, error);
            toast.error(error.response?.data?.message || `Failed to ${action} user`);
        }
    }

    async function handleVerifyBatch(id: string, status: string) {
        try {
            await axios.post(`/batches/${id}/verify`, { status });
            toast.success(`Batch ${status.toLowerCase()} successfully`);
            // Refetch or update local state
            window.location.reload(); // Simple refresh for now
        } catch (error: any) {
            console.error('Failed to verify batch', error);
            toast.error(error.response?.data?.message || 'Failed to verify batch');
        }
    }

    async function handleDownloadReport() {
        try {
            const response = await axios.get('/reports/download', {
                responseType: 'blob', // Important for downloading files
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `cronos_admin_report_${new Date().getTime()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            toast.success('Report downloaded successfully');
        } catch (error) {
            console.error('Failed to download report', error);
            toast.error('Failed to download report');
        }
    }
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
