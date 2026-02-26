import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from '../api/axios';
import {
    ShoppingCart,
    Search,
    Filter,
    Star,
    ShieldCheck,
    ArrowRight,
    ShoppingBag,
    LayoutGrid,
    Truck,
    Clock,
    CheckCircle2
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import CheckoutModal from '../components/CheckoutModal';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguageStore } from '../store/useLanguageStore';

const ShopPage: React.FC = () => {
    const { t } = useLanguageStore();
    const [isCheckoutOpen, setIsCheckoutOpen] = React.useState(false);
    const addItem = useCartStore((state) => state.addItem);
    const cartItems = useCartStore((state) => state.items);

    const { data: productsResponse, isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: () => axios.get('/products').then(res => res.data)
    });

    const products = productsResponse?.data || [];

    return (
        <div className="bg-slate-50 min-h-screen pb-32 selection:bg-primary-200">
            {/* Immersive Header */}
            <section className="relative pt-20 pb-24 overflow-hidden mesh-gradient border-b border-white">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white font-black text-[10px] uppercase tracking-[0.2em] mb-6 shadow-xl shadow-slate-900/10">
                                <LayoutGrid className="w-3 h-3" />
                                <span>{t.shop.badge}</span>
                            </div>
                            <h1 className="text-glow-primary">{t.shop.title} <br /> <span className="text-primary-600">{t.shop.titleAccent}</span></h1>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="flex gap-4 w-full md:w-auto"
                        >
                            <div className="relative flex-1 md:min-w-[400px]">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 font-black" />
                                <input
                                    type="text"
                                    placeholder={t.shop.searchPlaceholder}
                                    className="w-full bg-white/80 backdrop-blur-xl border border-white rounded-[28px] py-6 pl-14 pr-10 text-slate-900 font-bold outline-none focus:ring-4 focus:ring-primary-500/20 transition-all shadow-xl shadow-slate-100/50"
                                />
                            </div>
                            <button className="bg-white p-6 rounded-[28px] border border-white shadow-xl text-slate-400 hover:text-primary-600 transition-all active:scale-95 group">
                                <Filter className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
                            </button>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Main Shop Interface */}
            <div className="max-w-7xl mx-auto px-6 lg:px-8 mt-20">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-16">
                    {/* Sidebar Filters */}
                    <div className="hidden lg:block space-y-12">
                        <div className="space-y-8">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em]">{t.shop.refine}</h3>
                            <div className="space-y-5">
                                {['Vaname', 'Black Tiger', 'Prawn', 'Organic'].map((cat) => (
                                    <label key={cat} className="flex items-center group cursor-pointer">
                                        <div className="relative flex items-center justify-center">
                                            <input type="checkbox" className="peer appearance-none w-6 h-6 rounded-lg border-2 border-slate-200 checked:bg-primary-600 checked:border-primary-600 transition-all" />
                                            <CheckCircle2 className="absolute w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                                        </div>
                                        <span className="ml-4 font-black text-slate-400 group-hover:text-slate-900 transition-colors uppercase text-xs tracking-widest">{cat}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="bg-slate-900 p-10 rounded-[48px] text-white overflow-hidden relative group shadow-2xl shadow-slate-900/20">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-1000 rotate-12">
                                <Truck className="w-48 h-48" />
                            </div>
                            <div className="relative z-10">
                                <div className="bg-primary-500/10 w-12 h-12 rounded-2xl flex items-center justify-center text-primary-400 mb-6">
                                    <Clock className="w-6 h-6" />
                                </div>
                                <h4 className="text-xl font-black mb-4">{t.shop.coldChainTitle}</h4>
                                <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">{t.shop.coldChainDesc}</p>
                                <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-primary-50 transition-colors">
                                    {t.shop.deliveryPolicy}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="lg:col-span-3">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-[400px] space-y-6">
                                <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin shadow-inner" />
                                <p className="text-slate-400 font-black uppercase tracking-widest text-xs animate-pulse">{t.shop.loading}</p>
                            </div>
                        ) : products.length === 0 ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-white/40 backdrop-blur-md p-24 rounded-[64px] border-4 border-dashed border-white text-center"
                            >
                                <ShoppingBag className="w-24 h-24 text-slate-200 mx-auto mb-8" />
                                <h3 className="text-3xl font-black text-slate-900 mb-4">{t.shop.emptyTitle}</h3>
                                <p className="text-slate-500 font-medium max-w-sm mx-auto">{t.shop.emptyDesc}</p>
                            </motion.div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {products.map((product: any, idx: number) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 40 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.1 }}
                                        className="card-premium flex flex-col group p-2 overflow-hidden"
                                    >
                                        <div className="h-72 relative overflow-hidden rounded-[40px] shadow-inner">
                                            <img
                                                src={product.images[0] || "https://images.unsplash.com/photo-1559742811-8242895276c0"}
                                                alt={product.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 grayscale group-hover:grayscale-0"
                                            />
                                            <div className="absolute top-6 left-6 flex flex-col gap-3">
                                                <span className="bg-white/90 backdrop-blur-xl px-4 py-2 rounded-2xl text-[9px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 shadow-xl ring-1 ring-white">
                                                    <ShieldCheck className="w-3 h-3 text-primary-600" /> {t.shop.verified}
                                                </span>
                                            </div>
                                            <div className="absolute bottom-6 right-6 h-12 w-12 bg-white/90 backdrop-blur-xl rounded-2xl flex items-center justify-center text-yellow-500 shadow-2xl ring-1 ring-white group-hover:rotate-12 transition-transform">
                                                <Star className="w-6 h-6 fill-current" />
                                            </div>
                                        </div>

                                        <div className="p-8 pb-10 flex-1 flex flex-col">
                                            <div className="flex justify-between items-start mb-6">
                                                <div>
                                                    <h3 className="text-2xl font-black text-slate-900 line-clamp-1 group-hover:text-primary-600 transition-colors uppercase tracking-tight">{product.title}</h3>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{t.shop.grade}: {product.grade || 'Export Quality'}</p>
                                                </div>
                                            </div>
                                            <p className="text-slate-500 text-sm font-medium line-clamp-2 mb-10 leading-relaxed">{product.description}</p>

                                            <div className="flex items-end justify-between mt-auto">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.shop.pricePerKg}</p>
                                                    <p className="text-3xl font-black text-slate-900 italic">Rp {product.price.toLocaleString()}</p>
                                                </div>
                                                <div className="flex gap-4">
                                                    <button
                                                        onClick={() => addItem(product)}
                                                        className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center hover:bg-primary-600 active:scale-90 transition-all shadow-xl shadow-slate-900/10"
                                                    >
                                                        <ShoppingCart className="w-6 h-6" />
                                                    </button>
                                                    <button className="w-16 h-16 rounded-2xl bg-white border border-slate-100 text-slate-400 flex items-center justify-center hover:bg-slate-50 transition-all">
                                                        <ArrowRight className="w-6 h-6" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Floating High-End Cart */}
            <AnimatePresence>
                {cartItems.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 100 }}
                        className="fixed bottom-12 right-12 z-50"
                    >
                        <button
                            onClick={() => setIsCheckoutOpen(true)}
                            className="bg-slate-900 text-white p-8 rounded-[40px] shadow-[0_30px_60px_rgba(0,0,0,0.3)] relative group ring-8 ring-white/30 backdrop-blur-xl"
                        >
                            <span className="absolute -top-4 -right-4 bg-primary-600 w-12 h-12 rounded-2xl border-4 border-white flex items-center justify-center font-black text-lg shadow-xl animate-bounce">
                                {cartItems.length}
                            </span>
                            <ShoppingCart className="w-10 h-10" />
                            <div className="absolute right-0 bottom-full mb-8 opacity-0 group-hover:opacity-100 transition-all pointer-events-none translate-y-2 group-hover:translate-y-0">
                                <div className="bg-slate-900 text-white p-6 rounded-[32px] shadow-2xl min-w-56 ring-1 ring-white/10">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 italic">{t.shop.cartTotal}</p>
                                    <p className="text-2xl font-black italic">Rp {useCartStore.getState().items.reduce((a, b) => a + (b.price * b.quantity), 0).toLocaleString()}</p>
                                    <div className="h-px bg-white/10 my-4" />
                                    <p className="text-[10px] text-primary-400 font-bold uppercase tracking-tighter">{t.shop.checkoutReady}</p>
                                </div>
                            </div>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setIsCheckoutOpen(false)}
            />
        </div>
    );
};

export default ShopPage;
