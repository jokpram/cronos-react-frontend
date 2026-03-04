import React, { useState } from 'react';
import {
    Plus,
    Package,
    Activity,
    Anchor,
    Droplets,
    Zap,
    MapPin,
    ShieldCheck,
    Navigation,
    Info,
    Loader2
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import MapComponent from '../components/MapComponent';
import { useLanguageStore } from '../store/useLanguageStore';

const premiumStatColors = {
    primary: "bg-primary-900 shadow-primary-900/20",
    blue: "bg-blue-600 shadow-blue-600/20",
    purple: "bg-purple-600 shadow-purple-600/20",
    cyan: "bg-cyan-600 shadow-cyan-600/20"
};

const StatCard: React.FC<{ icon: React.ElementType, label: string, value: string, color: string }> = ({ icon: Icon, label, value, color }) => (
    <motion.article
        whileHover={{ y: -5 }}
        className="bg-white/80 backdrop-blur-xl p-8 rounded-[32px] border border-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] flex flex-col"
    >
        <div className={`w-14 h-14 ${color} shadow-lg rounded-2xl flex items-center justify-center mb-6`}>
            <Icon className="w-7 h-7 text-white" />
        </div>
        <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">{label}</p>
        <p className="text-3xl font-black text-slate-900 tracking-tighter">{value}</p>
    </motion.article>
);

// ♻ Circular Economy Section
const CircularEconomySection: React.FC = () => {
    const { t } = useLanguageStore();
    const { data: materials = [] } = useQuery({
        queryKey: ['circular-dashboard'],
        queryFn: async () => {
            const res = await axios.get('/circular/dashboard');
            return res.data?.data || [];
        },
    });

    const materialTypeLabel = (type: string) => {
        const map: Record<string, string> = {
            SHELL: t.circular.shell,
            SLUDGE: t.circular.sludge,
            WASTE_WATER: t.circular.wasteWater,
            REJECT_SHRIMP: t.circular.rejectShrimp,
        };
        return map[type] || type;
    };

    const totalWaste = materials.reduce((acc: number, m: any) => acc + (parseFloat(m.estimatedWeightKg) || 0), 0);
    const processedCount = materials.filter((m: any) => m.isProcessed).length;
    const processRate = materials.length > 0 ? Math.round((processedCount / materials.length) * 100) : 0;

    return (
        <section className="mt-16">
            <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                <Zap className="w-7 h-7 text-primary-600" />
                {t.circular.title}
            </h2>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <article className="bg-green-50 p-8 rounded-[32px] border border-green-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-green-600 mb-2">{t.circular.totalWaste}</p>
                    <p className="text-3xl font-black text-green-700 tracking-tighter">{totalWaste.toFixed(1)} kg</p>
                </article>
                <article className="bg-blue-50 p-8 rounded-[32px] border border-blue-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-2">{t.circular.processed}</p>
                    <p className="text-3xl font-black text-blue-700 tracking-tighter">{processedCount} / {materials.length}</p>
                </article>
                <article className="bg-purple-50 p-8 rounded-[32px] border border-purple-100">
                    <p className="text-[10px] font-black uppercase tracking-widest text-purple-600 mb-2">{t.circular.efficiency}</p>
                    <p className="text-3xl font-black text-purple-700 tracking-tighter">{processRate}%</p>
                    {processRate >= 80 && (
                        <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-700 text-[9px] font-black rounded-full uppercase tracking-widest">
                            {t.circular.ecoVerified}
                        </span>
                    )}
                </article>
            </div>

            {/* Materials Table */}
            {materials.length > 0 && (
                <div className="bg-white/80 backdrop-blur-xl rounded-[32px] p-8 border border-white shadow-lg overflow-hidden">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300 mb-6">{t.circular.tabMaterials}</p>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    <th className="text-left pb-4">{t.circular.materialType}</th>
                                    <th className="text-right pb-4">{t.circular.estimatedWeight}</th>
                                    <th className="text-right pb-4">{t.circular.chitin}</th>
                                    <th className="text-right pb-4">{t.circular.status}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {materials.map((m: any, i: number) => (
                                    <tr key={m.id || i} className="border-t border-slate-50">
                                        <td className="py-4 font-bold text-slate-900">{materialTypeLabel(m.materialType)}</td>
                                        <td className="py-4 text-right font-mono text-slate-600">{parseFloat(m.estimatedWeightKg).toFixed(2)}</td>
                                        <td className="py-4 text-right font-mono text-slate-600">{parseFloat(m.chitinPercentage || 0).toFixed(1)}%</td>
                                        <td className="py-4 text-right">
                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${m.isProcessed ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {m.isProcessed ? t.circular.processed : t.circular.unprocessed}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </section>
    );
};


const PetambakDashboard: React.FC<{ view?: string }> = ({ view }) => {
    const { t } = useLanguageStore();
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
    const [isFarmModalOpen, setIsFarmModalOpen] = useState(false);
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedBatchForProduct, setSelectedBatchForProduct] = useState<any>(null);
    const [productData, setProductData] = useState({
        title: '',
        description: '',
        price: '',
        stock: '',
        image: ''
    });

    const [batchData, setBatchData] = useState({
        species: '',
        grade: 'Grade A',
        totalWeight: '',
        farmId: '',
        stockingDate: '',
        seedAgeAtStocking: '',
        estimatedHarvestDate: ''
    });
    const [farmData, setFarmData] = useState({
        name: '',
        address: '',
        lat: -6.2,
        lng: 106.81
    });

    const queryClient = useQueryClient();

    // Queries
    const { data: farmsResponse, isLoading: farmsLoading } = useQuery({
        queryKey: ['my-farms'],
        queryFn: () => axios.get('/farms').then(res => res.data)
    });

    const { data: batchesResponse, isLoading: batchesLoading } = useQuery({
        queryKey: ['my-batches'],
        queryFn: () => axios.get('/batches').then(res => res.data)
    });

    const farms = farmsResponse?.data || [];
    const batches = batchesResponse?.data || [];

    // Mutations
    const createFarmMutation = useMutation({
        mutationFn: (newFarm: any) => axios.post('/farms', newFarm),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-farms'] });
            toast.success('Farm registered successfully!');
            setIsFarmModalOpen(false);
        },
        onError: () => toast.error('Failed to register farm.')
    });

    const createBatchMutation = useMutation({
        mutationFn: (newBatch: any) => axios.post('/batches', newBatch),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-batches'] });
            toast.success('Batch launched on blockchain!');
            setIsBatchModalOpen(false);
            setBatchData({
                species: '',
                grade: 'Grade A',
                totalWeight: '',
                farmId: '',
                stockingDate: '',
                seedAgeAtStocking: '',
                estimatedHarvestDate: ''
            });
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to launch batch.')
    });

    const harvestBatchMutation = useMutation({
        mutationFn: (batchId: string) => axios.patch(`/batches/${batchId}/harvest`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-batches'] });
            queryClient.invalidateQueries({ queryKey: ['circular-dashboard'] });
            toast.success('Batch harvested! Waste materials generated in Circular Economy module.');
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to harvest batch.')
    });

    const createProductMutation = useMutation({
        mutationFn: (newProduct: any) => axios.post('/products', newProduct),
        onSuccess: () => {
            toast.success('Product listed on marketplace successfully!');
            setIsProductModalOpen(false);
            setProductData({ title: '', description: '', price: '', stock: '', image: '' });
            setSelectedBatchForProduct(null);
        },
        onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to list product.')
    });

    const handleCreateFarm = () => {
        if (!farmData.name || !farmData.address) {
            toast.error('Name and address are required.');
            return;
        }
        createFarmMutation.mutate({
            ...farmData,
            locationCoordinates: `${farmData.lat},${farmData.lng}`
        });
    };

    const handleCreateBatch = () => {
        if (!batchData.species || !batchData.totalWeight || !batchData.farmId) {
            toast.error('All fields are required.');
            return;
        }
        createBatchMutation.mutate({
            ...batchData,
            totalWeight: parseFloat(batchData.totalWeight),
            harvestDate: new Date().toISOString().split('T')[0]
        });
    };

    const handleCreateProduct = () => {
        if (!productData.title || !productData.price || !productData.stock || !selectedBatchForProduct) {
            toast.error('Required fields: Title, Price, and Stock.');
            return;
        }
        createProductMutation.mutate({
            ...productData,
            price: parseFloat(productData.price),
            stock: parseInt(productData.stock, 10),
            images: productData.image ? [productData.image] : [],
            isActive: true,
            batch: { id: selectedBatchForProduct.id }
        });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                toast.error('Image size should be less than 2MB');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setProductData({ ...productData, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const renderOverview = () => (
        <section className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <StatCard icon={Package} label={t.petambak.totalBatches} value={batches.length.toString()} color={premiumStatColors.primary} />
                <StatCard icon={MapPin} label={t.petambak.activeFarms} value={farms.length.toString()} color={premiumStatColors.blue} />
                <StatCard icon={Anchor} label={t.petambak.onChain} value={batches.filter((b: any) => b.isAnchored).length.toString()} color={premiumStatColors.purple} />
                <StatCard icon={Droplets} label={t.petambak.healthIndex} value="98%" color={premiumStatColors.cyan} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2">
                    {renderBatchList()}
                </div>
                <div>
                    {renderTelemetry()}
                </div>
            </div>

            <CircularEconomySection />
        </section>
    );

    const renderBatchList = (isFull: boolean = false) => (
        <section className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-black text-slate-900">{t.petambak.inventoryTitle}</h2>
                    <p className="text-slate-400 font-medium">{t.petambak.inventoryDesc}</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    disabled={farms.length === 0}
                    onClick={() => setIsBatchModalOpen(true)}
                    className="btn-primary py-4 px-8 text-sm flex items-center gap-2 shadow-2xl shadow-primary-900/40 disabled:opacity-30 disabled:grayscale"
                >
                    <Plus className="w-5 h-5" />
                    {t.petambak.launchBatch}
                </motion.button>
            </div>

            <div className={`grid ${isFull ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8' : 'gap-6'}`}>
                {batchesLoading ? (
                    <div className="p-20 text-center flex flex-col items-center gap-4 col-span-full">
                        <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin" />
                        <p className="text-slate-400 font-bold italic uppercase tracking-widest text-[10px]">Syncing Decentralized State...</p>
                    </div>
                ) : batches.length === 0 ? (
                    <div className="bg-white/40 backdrop-blur-md p-24 rounded-[64px] border-4 border-dashed border-white text-center col-span-full">
                        <Package className="w-24 h-24 text-slate-200 mx-auto mb-8" />
                        <h3 className="text-3xl font-black text-slate-900 mb-4">{t.petambak.emptyTitle}</h3>
                        <p className="text-slate-500 max-w-sm mx-auto font-medium">{t.petambak.emptyDesc}</p>
                    </div>
                ) : (
                    batches.map((batch: any, i: number) => (
                        <motion.div
                            key={batch.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={`bg-white p-8 rounded-[40px] border border-white shadow-sm hover:shadow-2xl hover:shadow-primary-100/50 transition-all group flex flex-col justify-between gap-8 h-full`}
                        >
                            <div className="flex items-center gap-6">
                                <div className="bg-slate-900 w-16 h-16 rounded-[24px] flex items-center justify-center text-primary-400 group-hover:scale-110 transition-transform duration-500 shadow-xl">
                                    <Zap className="w-8 h-8" />
                                </div>
                                <div>
                                    <p className="font-black text-slate-900 text-xl tracking-tighter uppercase italic">{batch.species || 'Unknown'}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{batch.grade || 'N/A'}</span>
                                        <div className="w-1 h-1 bg-slate-200 rounded-full" />
                                        <span className="text-[9px] font-black text-primary-600 uppercase tracking-widest">{batch.totalWeight || 0}kg</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-300">
                                    <span>Sync Status</span>
                                    <span className={batch.isAnchored ? 'text-primary-600' : 'text-amber-500'}>
                                        {batch.isAnchored ? t.petambak.proofValid : t.petambak.offChain}
                                    </span>
                                </div>
                                <div className="h-1.5 bg-slate-50 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: batch.isAnchored ? '100%' : '40%' }}
                                        className={`h-full ${batch.isAnchored ? 'bg-primary-500' : 'bg-amber-500'}`}
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {!batch.isHarvested ? (
                                    <button
                                        onClick={() => harvestBatchMutation.mutate(batch.id)}
                                        disabled={harvestBatchMutation.isPending}
                                        className="flex-1 h-14 bg-green-600 text-white flex items-center justify-center rounded-2xl hover:bg-green-700 transition-all font-black text-[10px] uppercase tracking-widest shadow-lg shadow-green-900/10 disabled:opacity-50"
                                    >
                                        {harvestBatchMutation.isPending && harvestBatchMutation.variables === batch.id ? <Loader2 className="w-5 h-5 animate-spin" /> : t.petambak.harvest}
                                    </button>
                                ) : batch.verificationStatus === 'VERIFIED' ? (
                                    <button
                                        onClick={() => {
                                            setSelectedBatchForProduct(batch);
                                            setIsProductModalOpen(true);
                                        }}
                                        className="flex-1 h-14 bg-blue-600 text-white flex items-center justify-center rounded-2xl hover:bg-blue-700 transition-all font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-900/10"
                                    >
                                        + MARKETPLACE
                                    </button>
                                ) : (
                                    <div className="flex-1 h-14 bg-slate-50 text-slate-400 flex items-center justify-center rounded-2xl border border-slate-100 font-black text-[10px] uppercase tracking-widest">
                                        {batch.verificationStatus === 'REJECTED' ? 'REJECTED' : batch.verificationStatus === 'PENDING' ? 'VERIFYING...' : t.petambak.harvested}
                                    </div>
                                )}
                                <button className="w-14 h-14 bg-slate-900 text-white flex items-center justify-center rounded-2xl hover:bg-primary-600 transition-all shadow-xl active:scale-95">
                                    <Navigation className="w-5 h-5" />
                                </button>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>
        </section>
    );

    const renderTelemetry = () => (
        <aside className="space-y-12">
            <div>
                <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                    <Activity className="w-7 h-7 text-primary-600" />
                    Environmental Forensics
                </h2>
                <div className="bg-slate-900 p-12 rounded-[56px] border border-white/5 text-white shadow-[0_40px_100px_rgba(0,0,0,0.1)] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:scale-125 transition-transform duration-1000 rotate-12">
                        <Activity className="w-64 h-64" />
                    </div>
                    <div className="relative z-10 space-y-10">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-primary-400 text-[10px] font-black uppercase tracking-[0.3em] mb-3 font-bold italic">{t.petambak.phLabel}</p>
                                <p className="text-6xl font-black tracking-tighter">8.2</p>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                <span className="text-green-400 text-[10px] font-black uppercase tracking-widest">Normal</span>
                            </div>
                        </div>
                        <div className="h-px bg-white/5 w-full" />
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] mb-3 font-bold italic">{t.petambak.tempLabel}</p>
                                <p className="text-6xl font-black tracking-tighter">28.5<span className="text-2xl text-slate-500">°C</span></p>
                            </div>
                            <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full">
                                <span className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Optimal</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="premium-glass p-10 rounded-[48px] border-white shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                    <h4 className="font-black text-slate-900 text-xl tracking-tight">{t.petambak.nodeIntegrity}</h4>
                    <ShieldCheck className="w-6 h-6 text-primary-600" />
                </div>
                <div className="space-y-6">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                        <span>{t.petambak.healthStatus}</span>
                        <span className="text-primary-600 italic">{t.petambak.unbreakable}</span>
                    </div>
                    <div className="h-4 bg-slate-100 rounded-full overflow-hidden p-1 shadow-inner">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: "95%" }}
                            transition={{ duration: 1.5 }}
                            className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full shadow-[0_0_15px_rgba(34,197,94,0.3)]"
                        />
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center mt-4 italic">
                        {t.petambak.syncActive}
                    </p>
                </div>
            </div>
        </aside>
    );

    return (
        <main className="space-y-12 pb-20">
            {/* NO FARM ALERT */}
            {!farmsLoading && farms.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-amber-50 border border-amber-100 p-8 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-amber-500/5"
                >
                    <div className="flex items-center gap-6">
                        <div className="bg-amber-500 p-4 rounded-3xl text-white shadow-lg shadow-amber-500/20">
                            <Info className="w-8 h-8" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black text-amber-900 mb-1">{t.petambak.alertTitle}</h3>
                            <p className="text-amber-700 font-medium">{t.petambak.alertDesc}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsFarmModalOpen(true)}
                        className="bg-amber-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all active:scale-95 shadow-xl shadow-amber-900/20 whitespace-nowrap"
                    >
                        {t.petambak.alertCta}
                    </button>
                </motion.div>
            )}

            {view === 'batches' && renderBatchList(true)}
            {(view === 'overview' || !view) && renderOverview()}

            {/* FARM REGISTRATION MODAL */}
            <AnimatePresence>
                {isFarmModalOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-4xl rounded-[56px] shadow-2xl overflow-hidden flex flex-col md:flex-row border-4 border-white"
                        >
                            <div className="flex-1 p-12 lg:p-16 max-h-[90vh] overflow-y-auto">
                                <div className="mb-12">
                                    <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-blue-500/10">
                                        <MapPin className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-4xl font-black text-slate-900 tracking-tight">{t.petambak.registerNodeTitle}</h3>
                                    <p className="text-slate-400 font-medium mt-2">{t.petambak.registerNodeDesc}</p>
                                </div>

                                <div className="space-y-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.farmIdentity}</label>
                                        <input
                                            type="text"
                                            value={farmData.name}
                                            onChange={(e) => setFarmData({ ...farmData, name: e.target.value })}
                                            placeholder={t.petambak.farmIdentityPlaceholder}
                                            className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900 shadow-inner"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.geoAddress}</label>
                                        <textarea
                                            value={farmData.address}
                                            onChange={(e) => setFarmData({ ...farmData, address: e.target.value })}
                                            placeholder={t.petambak.geoAddressPlaceholder}
                                            className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900 shadow-inner h-32 resize-none"
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleCreateFarm}
                                    disabled={createFarmMutation.isPending}
                                    className="btn-primary w-full py-6 rounded-[32px] text-lg shadow-2xl shadow-primary-900/40 mt-12 disabled:opacity-50"
                                >
                                    {createFarmMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : t.petambak.anchorFarm}
                                </button>
                                <button onClick={() => setIsFarmModalOpen(false)} className="w-full mt-6 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">{t.petambak.abortInit}</button>
                            </div>

                            <div className="w-full md:w-[450px] bg-slate-50 relative group min-h-[400px]">
                                <MapComponent
                                    onLocationSelect={(lat, lng) => setFarmData({ ...farmData, lat, lng })}
                                    center={[farmData.lat, farmData.lng]}
                                />
                                <div className="absolute bottom-10 left-10 right-10 z-[1000]">
                                    <div className="bg-slate-900/90 backdrop-blur-3xl p-6 rounded-[32px] border border-white/10 text-white flex items-center gap-6 shadow-2xl">
                                        <div className="bg-primary-600 p-4 rounded-2xl shadow-lg ring-4 ring-primary-500/20">
                                            <Navigation className="w-5 h-5" />
                                        </div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed">{t.petambak.precisionTarget} <br /><span className="text-primary-400">{t.petambak.mapHint}</span></p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* BATCH REGISTRATION MODAL */}
                {isBatchModalOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-[56px] shadow-2xl p-12 lg:p-16 border-4 border-white relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-12 opacity-[0.02] rotate-12">
                                <Zap className="w-96 h-96" />
                            </div>

                            <div className="mb-12 relative z-10">
                                <div className="w-16 h-16 bg-primary-900 text-primary-400 rounded-3xl flex items-center justify-center mb-6 shadow-2xl">
                                    <Zap className="w-8 h-8" />
                                </div>
                                <h3 className="text-4xl font-black text-slate-900 tracking-tight">{t.petambak.launchAssetTitle}</h3>
                                <p className="text-slate-400 font-medium mt-2 italic">{t.petambak.launchAssetDesc}</p>
                            </div>

                            <div className="space-y-8 relative z-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.speciesLabel}</label>
                                        <input
                                            type="text"
                                            value={batchData.species}
                                            onChange={(e) => setBatchData({ ...batchData, species: e.target.value })}
                                            placeholder={t.petambak.speciesPlaceholder}
                                            className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.volumeLabel}</label>
                                        <input
                                            type="number"
                                            value={batchData.totalWeight}
                                            onChange={(e) => setBatchData({ ...batchData, totalWeight: e.target.value })}
                                            placeholder="0"
                                            className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.stockingDateLabel}</label>
                                    <input
                                        type="date"
                                        value={batchData.stockingDate}
                                        onChange={(e) => setBatchData({ ...batchData, stockingDate: e.target.value })}
                                        className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.seedAgeLabel}</label>
                                    <input
                                        type="number"
                                        value={batchData.seedAgeAtStocking}
                                        onChange={(e) => setBatchData({ ...batchData, seedAgeAtStocking: e.target.value })}
                                        placeholder="0"
                                        className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.estimatedHarvestLabel}</label>
                                    <input
                                        type="date"
                                        value={batchData.estimatedHarvestDate}
                                        onChange={(e) => setBatchData({ ...batchData, estimatedHarvestDate: e.target.value })}
                                        className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.gradeLabel}</label>
                                    <select
                                        value={batchData.grade}
                                        onChange={(e) => setBatchData({ ...batchData, grade: e.target.value })}
                                        className="w-full bg-slate-50 border-none rounded-3xl px-8 py-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900 appearance-none uppercase text-xs tracking-widest cursor-pointer"
                                    >
                                        <option value="Grade A+">{t.petambak.gradeA}</option>
                                        <option value="Grade A">{t.petambak.gradeB}</option>
                                        <option value="Grade B">{t.petambak.gradeC}</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{t.petambak.originNode}</label>
                                    <select
                                        value={batchData.farmId}
                                        onChange={(e) => setBatchData({ ...batchData, farmId: e.target.value })}
                                        className="w-full bg-slate-900 text-white border-none rounded-3xl px-8 py-6 focus:ring-8 focus:ring-primary-500/10 outline-none font-bold appearance-none uppercase text-xs tracking-widest cursor-pointer shadow-2xl"
                                    >
                                        <option value="">{t.petambak.selectOrigin}</option>
                                        {farms.map((farm: any) => (
                                            <option key={farm.id} value={farm.id}>{farm.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <button
                                onClick={handleCreateBatch}
                                disabled={createBatchMutation.isPending}
                                className="btn-primary w-full py-6 rounded-[32px] text-lg shadow-2xl shadow-primary-900/40 mt-12 disabled:opacity-50"
                            >
                                {createBatchMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : t.petambak.executeProof}
                            </button>
                            <button onClick={() => setIsBatchModalOpen(false)} className="w-full mt-6 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">{t.petambak.cancelExec}</button>
                        </motion.div>
                    </div>
                )}

                {/* PRODUCT LISTING MODAL */}
                {isProductModalOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white w-full max-w-2xl rounded-[56px] shadow-2xl p-12 lg:p-16 border-4 border-white relative overflow-hidden"
                        >
                            <div className="mb-12 relative z-10">
                                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mb-6 shadow-2xl">
                                    <Package className="w-8 h-8" />
                                </div>
                                <h3 className="text-4xl font-black text-slate-900 tracking-tight">List Product</h3>
                                <p className="text-slate-400 font-medium mt-2 italic">Sell verified batch '{selectedBatchForProduct?.species}' on CRONOS Marketplace.</p>
                            </div>

                            <div className="space-y-8 relative z-10">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Title</label>
                                    <input
                                        type="text"
                                        value={productData.title}
                                        onChange={(e) => setProductData({ ...productData, title: e.target.value })}
                                        placeholder="e.g. Premium Vannamei Select"
                                        className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                                    <textarea
                                        value={productData.description}
                                        onChange={(e) => setProductData({ ...productData, description: e.target.value })}
                                        placeholder="Product description..."
                                        className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900 h-24 resize-none"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price (Rp)</label>
                                        <input
                                            type="number"
                                            value={productData.price}
                                            onChange={(e) => setProductData({ ...productData, price: e.target.value })}
                                            placeholder="50000"
                                            className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock (kg)</label>
                                        <input
                                            type="number"
                                            value={productData.stock}
                                            onChange={(e) => setProductData({ ...productData, stock: e.target.value })}
                                            placeholder="100"
                                            className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Image</label>

                                    <div className="flex gap-4 items-center">
                                        <div className="flex-1">
                                            <input
                                                type="url"
                                                value={productData.image}
                                                onChange={(e) => setProductData({ ...productData, image: e.target.value })}
                                                placeholder="Enter image URL..."
                                                className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900"
                                            />
                                        </div>
                                        <div className="text-slate-300 font-bold uppercase text-[10px]">OR</div>
                                        <div className="relative flex-1">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <div className="w-full bg-slate-900 text-white rounded-3xl p-6 text-center font-bold text-sm tracking-wide cursor-pointer hover:bg-primary-600 transition-colors">
                                                UPLOAD FROM DEVICE
                                            </div>
                                        </div>
                                    </div>

                                    {productData.image && (
                                        <div className="mt-6 flex justify-center">
                                            <div className="h-40 w-40 rounded-[32px] overflow-hidden shadow-2xl border-4 border-white relative group">
                                                <img src={productData.image} alt="Preview" className="h-full w-full object-cover" />
                                                <button
                                                    onClick={() => setProductData({ ...productData, image: '' })}
                                                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-bold text-xs uppercase tracking-widest backdrop-blur-sm"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <button
                                onClick={handleCreateProduct}
                                disabled={createProductMutation.isPending}
                                className="btn-primary w-full py-6 rounded-[32px] text-lg shadow-2xl shadow-primary-900/40 mt-12 disabled:opacity-50"
                            >
                                {createProductMutation.isPending ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : 'PUBLISH ON MARKET'}
                            </button>
                            <button onClick={() => { setIsProductModalOpen(false); setSelectedBatchForProduct(null); }} className="w-full mt-6 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">CANCEL</button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </main>
    );
};

export default PetambakDashboard;
