import React from 'react';
import {
    ShoppingBag,
    Search,
    Star,
    ExternalLink,
    ShieldCheck,
    CreditCard,
    Package,
    ArrowUpRight,
    Activity,
    Lock
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from '../api/axios';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useLanguageStore } from '../store/useLanguageStore';

const KonsumenDashboard: React.FC<{ view?: string }> = ({ view: _view }) => {
    const { t } = useLanguageStore();
    const { data: userOrdersResponse, isLoading } = useQuery({
        queryKey: ['my-orders'],
        queryFn: () => axios.get('/orders').then(res => res.data)
    });

    const orders = userOrdersResponse?.data || [];

    return (
        <main className="space-y-12 pb-20">
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Main Purchase History */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-3xl font-black text-slate-900">{t.konsumen.title}</h2>
                            <p className="text-slate-400 font-medium">{t.konsumen.subtitle}</p>
                        </div>
                        <button className="bg-white px-6 py-3 rounded-2xl border border-slate-100 text-primary-600 font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-primary-50 transition-all shadow-sm">
                            {t.konsumen.exportBtn} <ArrowUpRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {isLoading ? (
                            <div className="p-20 text-center flex flex-col items-center gap-4">
                                <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin" />
                                <p className="text-slate-400 font-bold italic uppercase tracking-widest text-[10px]">{t.konsumen.loading}</p>
                            </div>
                        ) : orders.length === 0 ? (
                            <div className="bg-white/40 backdrop-blur-md p-24 rounded-[64px] border-4 border-dashed border-white text-center">
                                <ShoppingBag className="w-24 h-24 text-slate-200 mx-auto mb-8" />
                                <h3 className="text-3xl font-black text-slate-900 mb-4">{t.konsumen.emptyTitle}</h3>
                                <p className="text-slate-500 max-w-sm mx-auto mb-10 font-medium">{t.konsumen.emptyDesc}</p>
                                <Link to="/shop" className="btn-primary py-5 px-12 text-sm shadow-2xl shadow-primary-900/40 inline-flex">{t.konsumen.exploreShop}</Link>
                            </div>
                        ) : (
                            orders.map((order: any, i: number) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="bg-white p-10 rounded-[56px] border border-white shadow-[0_20px_60px_rgba(0,0,0,0.02)] hover:shadow-2xl hover:shadow-primary-100/30 transition-all group"
                                >
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                                        <div className="flex items-center gap-8">
                                            <div className="bg-slate-900 w-20 h-20 rounded-[32px] flex items-center justify-center text-primary-400 shadow-2xl shadow-slate-900/20 group-hover:rotate-12 transition-transform duration-500">
                                                <ShoppingBag className="w-10 h-10" />
                                            </div>
                                            <div>
                                                <p className="font-black text-3xl text-slate-900 tracking-tighter uppercase italic">Order #{order.id?.substring(0, 8) || 'N/A'}</p>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className={`text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest ${order.status === 'PAID' ? 'bg-primary-900 text-primary-400 shadow-lg shadow-primary-900/20' : 'bg-slate-100 text-slate-400'
                                                        }`}>
                                                        {order.status || 'PENDING'}
                                                    </span>
                                                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-slate-50 p-6 rounded-[32px] border border-slate-100 text-right min-w-[200px]">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">{t.common.totalReserved}</p>
                                            <p className="text-3xl font-black text-slate-900 tracking-tighter">Rp {(order.totalAmount || 0).toLocaleString()}</p>
                                        </div>
                                    </div>

                                    <article className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-slate-50 items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                                                <Package className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{t.konsumen.allocation}</p>
                                                <p className="text-sm font-black text-slate-900 italic">1x Premium Batch</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="bg-primary-50 p-3 rounded-2xl text-primary-600">
                                                <ShieldCheck className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{t.konsumen.trustIndex}</p>
                                                <p className="text-sm font-black text-slate-900 italic">99.8% Verified</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-end gap-4">
                                            <button className="w-16 h-16 bg-slate-50 flex items-center justify-center rounded-[24px] text-slate-400 hover:bg-primary-50 hover:text-primary-600 transition-all border border-transparent hover:border-primary-100">
                                                <ExternalLink className="w-6 h-6" />
                                            </button>
                                            <Link to="/traceability" className="flex-1 btn-primary py-5 rounded-[24px] text-xs font-black shadow-xl shadow-primary-900/10 text-center">
                                                {t.konsumen.traceOrigins}
                                            </Link>
                                        </div>
                                    </article>
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>

                {/* Sidebar widgets */}
                <aside className="space-y-12">
                    {/* Traceability Entry Point */}
                    <div className="bg-slate-900 p-12 rounded-[64px] text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:scale-125 transition-transform duration-1000 rotate-12">
                            <ShieldCheck className="w-64 h-64" />
                        </div>
                        <div className="relative z-10">
                            <div className="bg-primary-500/10 w-16 h-16 rounded-3xl flex items-center justify-center text-primary-400 mb-8 border border-white/5">
                                <Lock className="w-8 h-8" />
                            </div>
                            <h3 className="text-3xl font-black mb-4 tracking-tighter italic">{t.konsumen.proofTerminal}</h3>
                            <p className="text-slate-400 text-sm font-medium mb-10 leading-relaxed">{t.konsumen.proofDesc}</p>

                            <div className="space-y-4">
                                <div className="relative">
                                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-primary-500 w-5 h-5" />
                                    <input
                                        type="text"
                                        placeholder={t.konsumen.searchPlaceholder}
                                        className="w-full bg-white/5 border border-white/10 rounded-[32px] py-6 pl-16 pr-6 text-white placeholder:text-slate-600 outline-none focus:bg-white/10 focus:ring-8 focus:ring-primary-500/10 transition-all font-bold text-sm tracking-widest"
                                    />
                                </div>
                                <button className="w-full bg-primary-600 text-white py-6 rounded-[32px] font-black uppercase tracking-[0.2em] text-xs hover:bg-primary-500 transition-all shadow-2xl shadow-primary-900/40 active:scale-95">
                                    {t.konsumen.decryptOrigins}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Subscription / Reorder Card */}
                    <div className="premium-glass p-12 rounded-[64px] border-white shadow-2xl overflow-hidden relative">
                        <div className="flex items-center justify-between mb-10">
                            <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">{t.konsumen.curatedList}</h3>
                            <Star className="text-yellow-500 w-6 h-6 fill-yellow-500" />
                        </div>

                        <div className="space-y-8">
                            {[1].map((i) => (
                                <div key={i} className="flex gap-8 p-6 hover:bg-white rounded-[40px] transition-all cursor-pointer group border border-transparent hover:border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50">
                                    <div className="w-24 h-24 bg-slate-100 rounded-[32px] overflow-hidden shadow-inner relative ring-4 ring-white">
                                        <img
                                            src="https://images.unsplash.com/photo-1559742811-8242895276c0?auto=format&fit=crop&q=80&w=200"
                                            alt="Shrimp"
                                            className="w-full h-full object-cover group-hover:scale-125 transition-transform duration-1000"
                                        />
                                        <div className="absolute inset-0 bg-primary-950/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-center">
                                        <p className="font-black text-slate-900 text-lg tracking-tighter mb-1 uppercase">Vaname Supreme</p>
                                        <div className="flex items-center justify-between">
                                            <p className="text-primary-600 font-black text-sm">Rp 125,000</p>
                                            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-50 rounded-full border border-slate-100">
                                                <Activity className="w-3 h-3 text-slate-400" />
                                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">3x History</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button className="w-full mt-12 py-6 rounded-[32px] bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] hover:bg-black transition-all flex items-center justify-center gap-4 shadow-2xl shadow-slate-900/20">
                            <CreditCard className="w-5 h-5 text-primary-400" />
                            {t.konsumen.manageWallet}
                        </button>
                    </div>
                </aside>
            </section>

            {/* ♻ IMPACT TRANSPARENCY */}
            <section className="mt-16">
                <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <ShieldCheck className="w-7 h-7 text-green-600" />
                    {t.circular.impactTitle}
                </h2>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-10 rounded-[40px] border border-green-100">
                    <p className="text-slate-500 font-medium mb-8">{t.circular.impactDesc}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-white/80 p-6 rounded-[28px] border border-white shadow">
                            <p className="text-[9px] font-black uppercase tracking-widest text-green-600 mb-2">{t.circular.carbonSaved}</p>
                            <p className="text-3xl font-black text-green-700 tracking-tighter">2.4 kg</p>
                            <p className="text-xs text-slate-400 mt-1">CO₂</p>
                        </div>
                        <div className="bg-white/80 p-6 rounded-[28px] border border-white shadow">
                            <p className="text-[9px] font-black uppercase tracking-widest text-blue-600 mb-2">{t.circular.wasteConverted}</p>
                            <p className="text-3xl font-black text-blue-700 tracking-tighter">8.7 kg</p>
                        </div>
                        <div className="bg-white/80 p-6 rounded-[28px] border border-white shadow">
                            <p className="text-[9px] font-black uppercase tracking-widest text-purple-600 mb-2">{t.circular.circularBadge}</p>
                            <span className="inline-block mt-2 px-4 py-2 bg-green-100 text-green-700 text-[10px] font-black rounded-full uppercase tracking-widest">
                                {t.circular.ecoVerified}
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
};

export default KonsumenDashboard;
