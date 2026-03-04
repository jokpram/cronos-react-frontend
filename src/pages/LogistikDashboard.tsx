import React from 'react';
import {
    Truck,
    MapPin,
    Thermometer,
    QrCode,
    Navigation,
    Clock,
    MoreVertical,
    CheckCircle2,
    Activity,
    ShieldCheck,
    Box
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import axios from '../api/axios';
import { motion } from 'framer-motion';
import MapComponent from '../components/MapComponent';
import { useLanguageStore } from '../store/useLanguageStore';

const LogistikDashboard: React.FC<{ view?: string }> = ({ view: _view }) => {
    const { t } = useLanguageStore();
    const { data: deliveriesResponse, isLoading } = useQuery({
        queryKey: ['my-deliveries'],
        queryFn: () => axios.get('/deliveries').then(res => res.data)
    });

    const deliveries = deliveriesResponse?.data || [];

    return (
        <main className="space-y-12 pb-20">
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Active Deliveries */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-3xl font-black text-slate-900">{t.logistik.title}</h2>
                            <p className="text-slate-400 font-medium">{t.logistik.subtitle}</p>
                        </div>
                        <button className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm text-slate-400 hover:text-primary-600 transition-colors">
                            <MoreVertical className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="space-y-6">
                        {isLoading ? (
                            <div className="p-20 text-center flex flex-col items-center gap-4">
                                <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin" />
                                <p className="text-slate-400 font-bold italic">{t.logistik.loading}</p>
                            </div>
                        ) : deliveries.length === 0 ? (
                            <div className="bg-white/40 backdrop-blur-md p-20 rounded-[40px] border-4 border-dashed border-white text-center">
                                <Truck className="w-20 h-20 text-slate-200 mx-auto mb-6" />
                                <h3 className="text-2xl font-black text-slate-900 mb-2">{t.logistik.emptyTitle}</h3>
                                <p className="text-slate-500 max-w-sm mx-auto">{t.logistik.emptyDesc}</p>
                            </div>
                        ) : (
                            deliveries.map((delivery: any) => (
                                <motion.div
                                    key={delivery.id}
                                    whileHover={{ y: -5 }}
                                    className="bg-white p-10 rounded-[48px] border border-white shadow-[0_20px_60px_rgba(0,0,0,0.03)] relative overflow-hidden group"
                                >
                                    <div className="flex justify-between items-start mb-8">
                                        <div className="flex gap-6">
                                            <div className="bg-primary-900 w-16 h-16 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-primary-900/20">
                                                <Truck className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="font-black text-2xl text-slate-900 leading-tight">Order #{delivery.orderId?.substring(0, 8) || 'ORD-NEW'}</p>
                                                <p className="text-sm text-slate-400 font-bold uppercase tracking-wider mt-1">{delivery.status?.replace(/_/g, ' ') || 'PENDING'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="bg-blue-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-blue-500/20">
                                                {delivery.status?.replace(/_/g, ' ') || 'PENDING'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
                                        <div className="bg-slate-50 p-6 rounded-[32px] border border-white space-y-2">
                                            <div className="flex items-center gap-2 text-primary-600">
                                                <MapPin className="w-4 h-4" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">{t.logistik.currentNode}</p>
                                            </div>
                                            <p className="text-lg font-black text-slate-900">{delivery.currentLocation || 'N/A'}</p>
                                        </div>
                                        <div className="bg-slate-50 p-6 rounded-[32px] border border-white space-y-2">
                                            <div className="flex items-center gap-2 text-blue-500">
                                                <Thermometer className="w-4 h-4" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">{t.logistik.coldChain}</p>
                                            </div>
                                            <p className="text-lg font-black text-slate-900">{delivery.coldStorageTemperature || '0'}°C <span className="text-xs text-green-500 ml-1 font-bold">STABLE</span></p>
                                        </div>
                                        <div className="bg-slate-50 p-6 rounded-[32px] border border-white space-y-2">
                                            <div className="flex items-center gap-2 text-orange-500">
                                                <Clock className="w-4 h-4" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">{t.logistik.etaWindow}</p>
                                            </div>
                                            <p className="text-lg font-black text-slate-900">{delivery.createdAt ? new Date(delivery.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}</p>
                                        </div>
                                    </div>

                                    <article className="flex gap-4">
                                        <button className="flex-1 btn-primary py-5 text-sm gap-3 shadow-2xl shadow-primary-900/30">
                                            <Navigation className="w-5 h-5" />
                                            {t.logistik.updateTracker}
                                        </button>
                                        <button className="flex-1 btn-outline py-5 text-sm gap-3 border-slate-200 text-slate-600 hover:bg-slate-50">
                                            <QrCode className="w-5 h-5" />
                                            {t.logistik.signatureQR}
                                        </button>
                                    </article>
                                </motion.div>
                            ))
                        )}

                        {/* Placeholder for visual demo if no real deliveries yet */}
                        {!isLoading && deliveries.length === 0 && (
                            <div className="bg-white p-10 rounded-[48px] border border-white shadow-xl opacity-40">
                                <div className="flex items-center gap-6 mb-8">
                                    <div className="bg-slate-100 w-16 h-16 rounded-3xl flex items-center justify-center text-slate-400">
                                        <CheckCircle2 className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <p className="font-black text-2xl text-slate-300 italic">No historical data available</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Fleet Telematics & Map */}
                <aside className="space-y-10">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 mb-6">{t.logistik.liveFleetMap}</h2>
                        <div className="h-[400px] rounded-[48px] overflow-hidden shadow-2xl border-4 border-white">
                            <MapComponent readonly zoom={11} markers={[{ lat: -6.2, lng: 106.81 }]} />
                        </div>
                    </div>

                    <div className="bg-slate-900 p-10 rounded-[48px] text-white shadow-2xl space-y-10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-5">
                            <Activity className="w-48 h-48" />
                        </div>
                        <div className="relative z-10 space-y-8">
                            <h3 className="text-xl font-black mb-4 flex items-center gap-3">
                                <ShieldCheck className="text-primary-400" />
                                {t.logistik.telematicsCore}
                            </h3>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest">
                                    <span className="text-slate-400">Truck B-9021-UI</span>
                                    <span className="text-green-500">Optimal</span>
                                </div>
                                <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: "75%" }}
                                        className="bg-primary-500 h-full shadow-[0_0_15px_rgba(34,197,94,0.5)]"
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 italic uppercase">
                                    <span>Fuel: 75%</span>
                                    <span>Temp: -4.0°C</span>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest">
                                    <span className="text-slate-400">Truck B-1142-XS</span>
                                    <span className="text-orange-500">Standby</span>
                                </div>
                                <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: "10%" }}
                                        className="bg-slate-500 h-full"
                                    />
                                </div>
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 italic uppercase">
                                    <span>Maintenance Due</span>
                                    <span>Ready for Shift</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="premium-glass p-8 rounded-[40px] border-white flex items-center gap-6">
                        <div className="bg-orange-500/10 p-4 rounded-2xl text-orange-500">
                            <Box className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.logistik.totalPayload}</p>
                            <p className="text-2xl font-black text-slate-900">4,280 kg</p>
                        </div>
                    </div>
                </aside>
            </section>

            {/* ♻ CARBON EMISSION ESTIMATE */}
            <section className="mt-16">
                <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <Activity className="w-7 h-7 text-green-600" />
                    {t.circular.emissionEstimate}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-[32px] border border-green-100">
                        <p className="text-[10px] font-black uppercase tracking-widest text-green-600 mb-3">{t.circular.routeCarbon}</p>
                        <p className="text-4xl font-black text-green-700 tracking-tighter mb-2">12.4 kg</p>
                        <p className="text-xs text-slate-400">CO₂ per delivery route (avg)</p>
                        <div className="mt-4 h-3 bg-green-200 rounded-full overflow-hidden">
                            <div className="h-full bg-green-500 rounded-full" style={{ width: '38%' }} />
                        </div>
                        <p className="text-[9px] text-green-600 font-bold mt-2">38% below industry average</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-8 rounded-[32px] border border-blue-100">
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-3">{t.circular.carbonSaved}</p>
                        <p className="text-4xl font-black text-blue-700 tracking-tighter mb-2">67.8 kg</p>
                        <p className="text-xs text-slate-400">CO₂ saved this month via optimized routes</p>
                        <span className="inline-block mt-4 px-4 py-2 bg-green-100 text-green-700 text-[9px] font-black rounded-full uppercase tracking-widest">
                            {t.circular.ecoVerified}
                        </span>
                    </div>
                </div>
            </section>
        </main>
    );
};

export default LogistikDashboard;
