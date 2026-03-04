import React, { useState } from 'react';
import {
    X,
    ShoppingBag,
    CheckCircle2,
    CreditCard,
    ArrowRight,
    Loader2,
    Wallet
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import axios from '../api/axios';
import toast from 'react-hot-toast';

interface CheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
    const { items, clearCart } = useCartStore();
    const { user, updateUser } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState<any>(null);
    const [paymentMethod, setPaymentMethod] = useState<'midtrans' | 'wallet'>('midtrans');

    const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const hasSufficientBalance = user?.balance !== undefined && user.balance >= total;

    const handleCheckout = async () => {
        if (!user) {
            toast.error("Please login to proceed with checkout.");
            return;
        }

        setLoading(true);

        try {
            const orderRequest = {
                shippingAddress: "Indramayu, Jawa Barat", // Mocked address
                items: items.map(item => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            };

            const response = await axios.post('/orders/checkout', orderRequest);
            if (response.data.success) {
                const order = response.data.data;

                if (paymentMethod === 'wallet') {
                    try {
                        const walletRes = await axios.post(`/orders/${order.id}/pay-wallet`);
                        if (walletRes.data.success) {
                            setOrderSuccess(walletRes.data.data);
                            clearCart();
                            toast.success("Payment successful via CRONOS Wallet!");

                            // Refresh balance
                            const balanceRes = await axios.get('/wallet/balance');
                            if (balanceRes.data.success) {
                                updateUser({ ...user, balance: balanceRes.data.data });
                            }
                        }
                    } catch (walletErr: any) {
                        toast.error(walletErr.response?.data?.message || "Wallet payment failed. Please use Midtrans.");
                        setOrderSuccess(order);
                        clearCart();
                    }
                } else {
                    setOrderSuccess(order);
                    clearCart();
                    if (order.midtransUrl) {
                        setTimeout(() => {
                            window.open(order.midtransUrl, '_blank');
                        }, 2000);
                    }
                }
            } else {
                toast.error(response.data.message || "Failed to process order.");
            }
        } catch (err: any) {
            toast.error(err.response?.data?.message || "An error occurred during checkout.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-primary-950/40 backdrop-blur-md" onClick={onClose} />

            <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary-600 p-2 rounded-xl text-white">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900">Checkout Secure</h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors">
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                <div className="p-8 max-h-[70vh] overflow-y-auto">
                    {orderSuccess ? (
                        <div className="text-center py-10 space-y-6">
                            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 className="w-12 h-12" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">Order Placed!</h3>
                            <p className="text-gray-500 font-medium">Your order #{orderSuccess.id.substring(0, 8).toUpperCase()} has been created.</p>

                            <div className="bg-primary-50 p-6 rounded-[32px] border border-primary-100 space-y-4">
                                <p className="text-xs text-primary-900 font-bold leading-relaxed">
                                    {paymentMethod === 'wallet'
                                        ? "Your transaction has been finalized on the blockchain. Thank you for using CRONOS Wallet."
                                        : "We are redirecting you to Midtrans to complete your payment. Please keep this tab open until the transaction is finished."}
                                </p>
                            </div>

                            <button onClick={onClose} className="w-full py-4 bg-slate-100 hover:bg-slate-200 rounded-2xl font-bold text-slate-800 transition-colors">
                                Return to Shop
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-4 mb-8">
                                {items.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center p-4 bg-primary-50/10 rounded-2xl border border-primary-50">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-white rounded-xl overflow-hidden shadow-sm">
                                                <img
                                                    src={item.images?.[0] || "https://images.unsplash.com/photo-1559742811-8242895276c0"}
                                                    alt={item.title}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 text-sm line-clamp-1">{item.title}</p>
                                                <p className="text-xs text-gray-500 font-medium">Qty: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <p className="font-bold text-primary-600 text-sm">Rp{(item.price * item.quantity).toLocaleString()}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-4 mb-8">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 italic">Select Payment Method</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={() => setPaymentMethod('midtrans')}
                                        className={`p-5 rounded-2xl border-2 transition-all text-left flex flex-col gap-2 ${paymentMethod === 'midtrans' ? 'border-primary-600 bg-primary-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                                    >
                                        <CreditCard className={`w-5 h-5 ${paymentMethod === 'midtrans' ? 'text-primary-600' : 'text-slate-400'}`} />
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${paymentMethod === 'midtrans' ? 'text-primary-900' : 'text-slate-500'}`}>Midtrans / Bank</span>
                                    </button>
                                    <button
                                        onClick={() => setPaymentMethod('wallet')}
                                        className={`p-5 rounded-2xl border-2 transition-all text-left flex flex-col gap-2 ${paymentMethod === 'wallet' ? 'border-primary-600 bg-primary-50/50' : 'border-slate-100 hover:border-slate-200'}`}
                                    >
                                        <Wallet className={`w-5 h-5 ${paymentMethod === 'wallet' ? 'text-primary-600' : 'text-slate-400'}`} />
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${paymentMethod === 'wallet' ? 'text-primary-900' : 'text-slate-500'}`}>CRONOS Wallet</span>
                                        {user && (
                                            <span className="text-[9px] font-bold text-slate-400">Balance: Rp{user.balance?.toLocaleString()}</span>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="bg-slate-900 rounded-[32px] p-8 text-white space-y-4 shadow-2xl shadow-slate-900/10">
                                <div className="flex justify-between items-center text-sm font-medium text-slate-400">
                                    <span>Subtotal</span>
                                    <span>Rp{total.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm font-medium text-slate-400">
                                    <span>Eco-Tax Mitigation</span>
                                    <span className="text-green-400 font-bold uppercase text-[10px] tracking-widest">FREE</span>
                                </div>
                                <div className="h-px bg-white/10" />
                                <div className="flex justify-between items-baseline">
                                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Grand Total</span>
                                    <span className="text-3xl font-black text-primary-400 italic">Rp {total.toLocaleString()}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {!orderSuccess && (
                    <div className="p-8 bg-gray-50/50 border-t border-gray-100">
                        <button
                            onClick={handleCheckout}
                            disabled={loading || items.length === 0 || (paymentMethod === 'wallet' && !hasSufficientBalance)}
                            className="w-full btn-primary py-5 rounded-2xl flex items-center justify-center gap-4 shadow-2xl shadow-primary-900/10 disabled:opacity-50 active:scale-95 transition-all transition-transform"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    {paymentMethod === 'wallet' ? <Wallet className="w-6 h-6" /> : <CreditCard className="w-6 h-6" />}
                                    <span className="font-black uppercase tracking-[0.1em] text-sm">
                                        {paymentMethod === 'wallet'
                                            ? (!hasSufficientBalance ? "Insufficient Balance" : "Confirm Wallet Payment")
                                            : "Proceed to Midtrans"}
                                    </span>
                                    <ArrowRight className="w-5 h-5 ml-auto" />
                                </>
                            )}
                        </button>
                        <p className="text-center text-[10px] text-gray-400 font-black uppercase tracking-[0.3em] mt-6 italic">
                            {paymentMethod === 'wallet' ? "Decentralized Transaction Sync Enabled" : "Secured by Midtrans Snap API"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CheckoutModal;
