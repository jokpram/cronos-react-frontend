import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from '../api/axios';
import {
    ShoppingCart,
    Search,
    Filter,
    Star,
    ShieldCheck,
    ShoppingBag,
    Truck,
    Clock,
    CheckCircle2
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import CheckoutModal from '../components/CheckoutModal';
import { useAuthStore } from '../store/useAuthStore';
import ProductReviewModal from '../components/ProductReviewModal';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguageStore } from '../store/useLanguageStore';

const ShopPage: React.FC = () => {
    const { t } = useLanguageStore();
    const [isCheckoutOpen, setIsCheckoutOpen] = React.useState(false);
    const [selectedProductReview, setSelectedProductReview] = React.useState<any>(null);
    const addItem = useCartStore((state) => state.addItem);
    const cartItems = useCartStore((state) => state.items);

    const { data: productsResponse, isLoading } = useQuery({
        queryKey: ['products'],
        queryFn: () => axios.get('/products').then(res => res.data)
    });

    const products = productsResponse?.data || [];

    return (
        <div className="bg-slate-50 min-h-screen pb-32 selection:bg-primary-200">
            {/* Immersive Modern Header */}
            <section className="relative pt-32 pb-32 overflow-hidden bg-slate-900">
                {/* Dynamic Background Elements */}
                <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
                    <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-primary-600/20 blur-[120px] mix-blend-screen animate-pulse" />
                    <div className="absolute bottom-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[100px] mix-blend-screen" />
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay" />
                </div>

                <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-12">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className="max-w-2xl"
                        >
                            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white font-black text-[10px] uppercase tracking-[0.3em] mb-8 shadow-2xl">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
                                </span>
                                {t.shop.badge}
                            </div>
                            <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[1.1] mb-6">
                                {t.shop.title} <br />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-blue-400">
                                    {t.shop.titleAccent || 'Premium'}
                                </span>
                            </h1>
                            <p className="text-slate-400 text-lg font-medium max-w-xl leading-relaxed">
                                Discover the finest, blockchain-verified seafood sourced directly from our sustainable smart farms.
                            </p>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.8 }}
                            className="flex flex-col sm:flex-row gap-4 w-full md:w-auto mt-8 md:mt-0"
                        >
                            <div className="relative flex-1 md:min-w-[360px] group">
                                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-blue-600 rounded-3xl blur opacity-20 group-focus-within:opacity-50 transition-opacity duration-500" />
                                <div className="relative">
                                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 font-black group-focus-within:text-primary-500 transition-colors" />
                                    <input
                                        type="text"
                                        placeholder={t.shop.searchPlaceholder}
                                        className="w-full bg-slate-800/80 backdrop-blur-xl border border-white/10 rounded-3xl py-5 pl-16 pr-8 text-white font-bold outline-none focus:ring-2 focus:ring-primary-500/50 transition-all placeholder:text-slate-500"
                                    />
                                </div>
                            </div>
                            <button className="bg-slate-800/80 backdrop-blur-xl p-5 rounded-3xl border border-white/10 text-slate-300 hover:text-white hover:bg-slate-700 hover:border-white/20 transition-all active:scale-95 flex items-center justify-center min-w-[64px] group shadow-xl">
                                <Filter className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
                            </button>
                        </motion.div>
                    </div>
                </div>

                {/* Decorative Bottom Divider */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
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
                                        className="bg-white rounded-[40px] p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 transition-all duration-500 group flex flex-col hover:-translate-y-2"
                                    >
                                        <div className="h-[320px] relative overflow-hidden rounded-[32px] shadow-inner bg-slate-100">
                                            <img
                                                src={product.images?.[0] || "https://images.unsplash.com/photo-1559742811-8242895276c0?auto=format&fit=crop&q=80&w=1000"}
                                                alt={product.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-in-out"
                                            />
                                            {/* Gradient Overlay */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                            <div className="absolute top-5 left-5 flex flex-col gap-3 z-10">
                                                <motion.span
                                                    whileHover={{ scale: 1.05 }}
                                                    className="bg-white/95 backdrop-blur-xl px-4 py-2.5 rounded-2xl text-[10px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2 shadow-xl border border-white/50"
                                                >
                                                    <ShieldCheck className="w-4 h-4 text-primary-600" />
                                                    {product.batch ? t.shop.verified : 'Origin Unknown'}
                                                </motion.span>
                                            </div>

                                            <div className="absolute top-5 right-5 z-10">
                                                <button
                                                    onClick={(e) => { e.preventDefault(); setSelectedProductReview(product); }}
                                                    className="h-14 bg-white/95 backdrop-blur-xl rounded-2xl flex items-center gap-2 px-4 shadow-xl border border-white/50 hover:bg-white hover:scale-105 transition-all duration-300 active:scale-95 group/star"
                                                >
                                                    <Star className="w-5 h-5 text-amber-400 fill-amber-400 group-hover/star:animate-pulse" />
                                                    <span className="font-black text-slate-900 text-sm">{product.averageRating?.toFixed(1) || '0.0'}</span>
                                                    <span className="text-[10px] text-slate-400 font-bold">({product.reviewCount || 0})</span>
                                                </button>
                                            </div>

                                            {/* Stock Badge overlay */}
                                            {product.stock > 0 && (
                                                <div className="absolute bottom-5 left-5 z-10 translate-y-10 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                                                    <span className="bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black text-white uppercase tracking-widest border border-white/10">
                                                        {product.stock} kg in stock
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-8 pb-6 flex-1 flex flex-col relative z-20 bg-white rounded-b-[40px]">
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="w-full">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <p className="text-[10px] font-black justify-self-start text-primary-600 bg-primary-50 px-3 py-1 rounded-lg uppercase tracking-widest">
                                                            {product.grade || 'Export Grade'}
                                                        </p>
                                                        {product.batch && (
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right truncate max-w-[120px]">
                                                                Batch: {product.batch.species}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <h3 className="text-2xl font-black text-slate-900 line-clamp-1 group-hover:text-primary-600 transition-colors tracking-tight mt-2">{product.title}</h3>
                                                </div>
                                            </div>
                                            <p className="text-slate-500 text-sm font-medium line-clamp-2 leading-relaxed flex-grow">{product.description}</p>

                                            <div className="min-h-[1px] w-full bg-slate-100 my-6" />

                                            <div className="flex items-end justify-between mt-auto">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t.shop.pricePerKg}</p>
                                                    <p className="text-3xl font-black text-slate-900 tracking-tighter shrink-0 flex items-baseline gap-1">
                                                        <span className="text-lg text-slate-400 font-bold">Rp</span>
                                                        {product.price.toLocaleString()}
                                                    </p>
                                                </div>
                                                <div className="flex gap-3">
                                                    {useAuthStore.getState().user?.roles.includes('ROLE_KONSUMEN') && (
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={(e) => { e.preventDefault(); addItem(product); }}
                                                            className="h-16 w-16 rounded-[20px] bg-slate-900 text-white flex items-center justify-center hover:bg-primary-600 transition-colors shadow-xl shadow-slate-900/20 group/btn"
                                                        >
                                                            <ShoppingCart className="w-6 h-6 group-hover/btn:animate-bounce" />
                                                        </motion.button>
                                                    )}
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

            <ProductReviewModal
                isOpen={!!selectedProductReview}
                onClose={() => setSelectedProductReview(null)}
                product={selectedProductReview}
            />
        </div>
    );
};

export default ShopPage;
