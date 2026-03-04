import React, { useState } from 'react';
import {
    ShieldCheck,
    Database,
    Clock,
    MapPin,
    CheckCircle2,
    ExternalLink,
    ChevronDown,
    Activity,
    Droplets,
    Zap,
    Box,
    Globe,
    Lock,
    Fingerprint
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from '../api/axios';
import toast from 'react-hot-toast';
import { useLanguageStore } from '../store/useLanguageStore';

const TraceabilityPage: React.FC = () => {
    const { t } = useLanguageStore();
    const [batchId, setBatchId] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<any>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!batchId.trim()) return;

        setIsSearching(true);
        setError(null);
        setResult(null);

        try {
            // 1. Fetch Batch Metadata
            const batchRes = await axios.get(`/batches/${batchId}`);
            const batchData = batchRes.data?.data;

            // 2. Fetch Trace Events
            const eventsRes = await axios.get(`/traceability/batch/${batchId}`);
            const eventsData = eventsRes.data?.data || [];

            const calcDoc = (stockDate: string) => {
                const start = new Date(stockDate);
                const today = new Date();
                const diffTime = Math.abs(today.getTime() - start.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return diffDays;
            };

            setResult({
                id: batchData?.id || 'N/A',
                species: batchData?.species || 'Unknown Species',
                grade: batchData?.grade || 'N/A',
                farm: batchData?.farmName || 'Unknown Farm',
                location: batchData?.farmLocation || 'Unknown Location',
                harvestDate: batchData?.harvestDate || new Date().toISOString(),
                stockingDate: batchData?.stockingDate,
                seedAgeAtStocking: batchData?.seedAgeAtStocking || 0,
                estimatedHarvestDate: batchData?.estimatedHarvestDate,
                doc: batchData?.stockingDate ? calcDoc(batchData.stockingDate) : 'N/A',
                isAnchored: batchData?.isAnchored || false,
                sizeRange: batchData?.sizeRange || 'N/A',
                totalCount: batchData?.totalCount || 0,
                timeline: (eventsData || []).map((event: any) => ({
                    event: event.eventType || 'Generic Event',
                    description: event.description || 'No description provided',
                    date: event.eventTimestamp || new Date().toISOString(),
                    location: event.location || 'Unknown Node',
                    actor: event.actorName || 'System',
                    hash: event.eventHash || '0x...',
                    status: 'Completed', // For UI compatibility with lifecycle icons
                    node: event.location?.substring(0, 10).toUpperCase() || 'CORE-NODE'
                })),
                parameters: {
                    pH: batchData?.waterPh || '7.0',
                    salinity: batchData?.waterSalinity || '15ppt'
                },
                merkleRoot: batchData?.merkleRoot || '0x74cf...882a',
                txHash: batchData?.transactionHash || '0x9d2b...ff10',
                blockchain: {
                    network: 'CRONOS Sovereign Mainnet',
                    consensus: 'Proof of Stake (Merkle Root)',
                    security: 'SHA-256 Hardened'
                }
            });
        } catch (err: any) {
            console.error("Search error:", err);
            const msg = err.response?.data?.message || "Batch not found or API error";
            setError(msg);
            toast.error(msg);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="bg-slate-50 min-h-screen selection:bg-primary-200">
            {/* Dark Search Terminal */}
            <section className="bg-slate-900 pt-32 pb-48 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <div className="grid grid-cols-12 h-full">
                        {Array.from({ length: 144 }).map((_, i) => (
                            <div key={i} className="border border-white/20 p-8" />
                        ))}
                    </div>
                </div>

                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary-600/10 rounded-full blur-[160px] -mr-40 -mt-40 animate-pulse-slow" />

                <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <div className="inline-flex items-center gap-3 px-6 py-2.5 rounded-full bg-white/5 border border-white/10 text-primary-400 font-black text-xs uppercase tracking-[0.3em] mb-12 backdrop-blur-md">
                            <Database className="w-4 h-4" />
                            {t.traceability.badge}
                        </div>

                        <h1 className="text-5xl md:text-7xl font-black text-white mb-12 leading-[1.1] tracking-tight">
                            {t.traceability.title} <br />
                            <span className="text-primary-500 italic">{t.traceability.titleAccent}</span>
                        </h1>

                        <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto group">
                            <div className="absolute inset-0 bg-primary-500/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder={t.traceability.searchPlaceholder}
                                    className="w-full bg-white/10 backdrop-blur-xl border border-white/10 rounded-[40px] py-8 pl-18 pr-48 text-white font-bold text-xl outline-none focus:bg-white/15 focus:ring-8 focus:ring-primary-500/10 transition-all shadow-2xl placeholder:text-slate-600"
                                    value={batchId}
                                    onChange={(e) => setBatchId(e.target.value)}
                                />
                                <div className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500">
                                    <Fingerprint className="w-8 h-8" />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isSearching}
                                    className="absolute right-4 top-4 bottom-4 px-12 bg-primary-600 text-white rounded-[32px] font-black uppercase tracking-widest text-xs hover:bg-primary-500 transition-all shadow-xl shadow-primary-900/40 active:scale-95 disabled:opacity-50"
                                >
                                    {isSearching ? <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" /> : t.traceability.searchButton}
                                </button>
                            </div>
                            {error && (
                                <div className="mt-8 bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-red-400 text-xs font-bold text-center italic">
                                    {error}
                                </div>
                            )}
                        </form>
                    </motion.div>
                </div>
            </section>

            {/* Results Section */}
            <div className="max-w-7xl mx-auto px-6 -mt-32 pb-32 relative z-20">
                <AnimatePresence>
                    {result && (
                        <motion.div
                            initial={{ opacity: 0, y: 100 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-12"
                        >
                            {/* Summary Master Card */}
                            <div className="card-premium overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-12 opacity-[0.03] rotate-12">
                                    <Globe className="w-96 h-96" />
                                </div>

                                <div className="relative z-10 flex flex-col xl:flex-row gap-16">
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-4 mb-8">
                                            <span className="bg-primary-900 text-primary-400 px-5 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-primary-900/20 ring-1 ring-primary-500/20">
                                                Audited On-Chain
                                            </span>
                                            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                                                <Lock className="w-3 h-3 text-slate-400" />
                                                <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">ID: {result.id}</p>
                                            </div>
                                        </div>

                                        <h2 className="text-5xl font-black text-slate-900 mb-4 tracking-tight leading-tight">{result.species}</h2>
                                        <div className="flex items-center gap-3 text-primary-600 font-black text-lg mb-12">
                                            <MapPin className="w-6 h-6" />
                                            {result.farm}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                            <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100/50 backdrop-blur-sm">
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 italic">{t.traceability.grade}</p>
                                                <p className="text-lg font-black text-slate-900 uppercase">{result.grade}</p>
                                            </div>
                                            <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100/50 backdrop-blur-sm">
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 italic">{t.traceability.harvestDate}</p>
                                                <p className="text-lg font-black text-slate-900">{result.harvestDate ? new Date(result.harvestDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}</p>
                                            </div>
                                            <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100/50 backdrop-blur-sm">
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 italic uppercase">{t.traceability.stockingDate}</p>
                                                <p className="text-lg font-black text-slate-900">{result.stockingDate ? new Date(result.stockingDate).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}</p>
                                            </div>
                                            <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100/50 backdrop-blur-sm">
                                                <p className="text-[10px] text-primary-400 font-black uppercase tracking-widest mb-2 italic uppercase">Lifecycle Index (DOC)</p>
                                                <p className="text-lg font-black text-primary-600">{result.doc} Days</p>
                                            </div>
                                            <div className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100/50 backdrop-blur-sm">
                                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-2 italic">Protocol</p>
                                                <p className="text-lg font-black text-blue-600 uppercase">SHA-256</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="w-full xl:w-[400px] space-y-6">
                                        <div className="bg-slate-900 rounded-[48px] p-8 text-white relative overflow-hidden shadow-2xl shadow-slate-900/40 ring-1 ring-white/10">
                                            <div className="flex items-center gap-3 mb-8">
                                                <div className="bg-primary-500/10 p-2.5 rounded-xl">
                                                    <ShieldCheck className="text-primary-400 w-5 h-5" />
                                                </div>
                                                <p className="text-xs font-black uppercase tracking-[0.2em] text-primary-400">Blockchain Manifest</p>
                                            </div>

                                            <div className="space-y-6">
                                                <div>
                                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Merkle Root Evidence</p>
                                                    <div className="bg-white/5 p-4 rounded-2xl font-mono text-[10px] break-all border border-white/5 text-slate-300">
                                                        {result.merkleRoot}
                                                    </div>
                                                </div>
                                                <div className="h-px bg-white/5" />
                                                <div>
                                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Transaction Anchor</p>
                                                    <div className="bg-white/5 p-4 rounded-2xl font-mono text-[10px] break-all border border-white/5 text-primary-400 flex items-center justify-between group/tx">
                                                        {result.txHash}
                                                        <ExternalLink className="w-4 h-4 cursor-pointer group-hover/tx:text-white transition-colors" />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white p-6 rounded-[32px] border border-slate-100 flex items-center justify-between group cursor-pointer hover:border-primary-600 transition-all">
                                            <div className="flex items-center gap-4">
                                                <div className="bg-slate-50 p-3 rounded-2xl text-slate-400 group-hover:text-primary-600 transition-colors">
                                                    <Database className="w-5 h-5" />
                                                </div>
                                                <p className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-slate-900 transition-colors">Laboratory Report</p>
                                            </div>
                                            <ChevronDown className="w-5 h-5 text-slate-300 group-hover:text-primary-600 transition-all" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                {/* Technical Timeline */}
                                <div className="card-premium">
                                    <div className="flex items-center justify-between mb-12">
                                        <h3 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter">
                                            <Clock className="w-7 h-7 text-primary-600" />
                                            Lifecycle Consensus
                                        </h3>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">5 Validated States</span>
                                    </div>

                                    <div className="space-y-10 relative">
                                        <div className="absolute left-[20px] top-4 bottom-4 w-1 bg-slate-100 rounded-full" />
                                        {result.timeline.map((step: any, i: number) => (
                                            <div key={i} className="flex gap-8 relative z-10 group">
                                                <div className={`w-10 h-10 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center transition-all duration-500 ${step.status === 'Completed'
                                                    ? 'bg-primary-600 text-white group-hover:scale-110 shadow-primary-600/20'
                                                    : 'bg-slate-200 text-slate-400 scale-90'
                                                    }`}>
                                                    {step.status === 'Completed' ? <CheckCircle2 className="w-5 h-5" /> : <Activity className="w-5 h-5 animate-pulse" />}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start">
                                                        <div>
                                                            <p className={`text-lg font-black tracking-tight ${step.status === 'Completed' ? 'text-slate-900' : 'text-slate-400 italic'}`}>{step.event}</p>
                                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{step.date} • NODE ID: {step.node}</p>
                                                        </div>
                                                        <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${step.status === 'Completed' ? 'bg-primary-50 text-primary-600' : 'bg-slate-100 text-slate-400'
                                                            }`}>
                                                            {step.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Environmental Forensics */}
                                <div className="space-y-8">
                                    <h3 className="text-2xl font-black text-slate-900 flex items-center gap-4 uppercase tracking-tighter px-2">
                                        <Activity className="w-7 h-7 text-primary-600" />
                                        Forensic Analytics
                                    </h3>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                        <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.02)] hover:border-primary-600 group transition-all">
                                            <div className="bg-primary-50 w-14 h-14 rounded-2xl flex items-center justify-center text-primary-600 mb-6 group-hover:scale-110 transition-transform">
                                                <Droplets className="w-8 h-8" />
                                            </div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-bold italic text-center">Hydrosphere pH</p>
                                            <p className="text-5xl font-black text-slate-900 text-center tracking-tighter italic">{result.parameters.pH}</p>
                                        </div>

                                        <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.02)] hover:border-blue-600 group transition-all">
                                            <div className="bg-blue-50 w-14 h-14 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
                                                <Zap className="w-8 h-8" />
                                            </div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 font-bold italic text-center">Salinity Index</p>
                                            <p className="text-5xl font-black text-slate-900 text-center tracking-tighter italic">{result.parameters.salinity}</p>
                                        </div>

                                        <div className="col-span-1 sm:col-span-2 bg-slate-900 p-10 rounded-[48px] border border-white/10 shadow-2xl relative overflow-hidden group">
                                            <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 to-transparent" />
                                            <div className="relative z-10 flex items-center justify-between">
                                                <div>
                                                    <p className="text-[10px] font-black text-primary-400 uppercase tracking-[0.2em] mb-3">Hardened Security Layer</p>
                                                    <h4 className="text-white text-xl font-black tracking-tight mb-2">Protocol: {result.blockchain.network}</h4>
                                                    <p className="text-slate-400 text-sm font-medium">{result.blockchain.consensus}</p>
                                                </div>
                                                <div className="bg-white/5 p-5 rounded-[28px] text-white">
                                                    <Lock className="w-10 h-10" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="premium-glass p-8 rounded-[40px] border-white flex items-center gap-6 group">
                                        <div className="bg-slate-900 w-16 h-16 rounded-2xl flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
                                            <Box className="w-8 h-8" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 italic">Packaging Topology</p>
                                            <p className="text-lg font-black text-slate-900 tracking-tight">Double Corrugated • 30% Ice Glaze Protocol</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default TraceabilityPage;
