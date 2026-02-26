import React, { useState } from 'react';
import {
    X,
    CreditCard,
    ShoppingBag,
    ArrowRight,
    Loader2,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import axios from '../api/axios';

interface CheckoutModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose }) => {
    const { items, clearCart } = useCartStore();
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [orderSuccess, setOrderSuccess] = useState<any>(null);

    const total = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const handleCheckout = async () => {
        if (!user) {
            setError("Please login to proceed with checkout.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const orderRequest = {
                productId: items[0].id, // For simplicity in this mock, we use the first item
                quantity: items[0].quantity,
                shippingAddress: "Indramayu, Jawa Barat" // Mocked address
            };

            const response = await axios.post('/orders/checkout', orderRequest);
            if (response.data.success) {
                setOrderSuccess(response.data.data);
                clearCart();

                // In real integration, we would trigger Midtrans Snap here
                if (response.data.data.midtransUrl) {
                    setTimeout(() => {
                        window.open(response.data.data.midtransUrl, '_blank');
                    }, 2000);
                }
            } else {
                setError(response.data.message || "Failed to process order.");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "An error occurred during checkout.");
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

                <div className="p-8 max-h-[60vh] overflow-y-auto">
                    {orderSuccess ? (
                        <div className="text-center py-10 space-y-6">
                            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <CheckCircle2 className="w-12 h-12" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">Order Placed!</h3>
                            <p className="text-gray-500 font-medium">Your order #{orderSuccess.id.substring(0, 8).toUpperCase()} has been created. Redirecting to payment...</p>
                            <button onClick={onClose} className="btn-outline w-full py-3">Close</button>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-4 mb-8">
                                {items.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center p-4 bg-primary-50/30 rounded-2xl border border-primary-50">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-white rounded-xl overflow-hidden shadow-sm">
                                                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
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

                            {error && (
                                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-center gap-3 mb-6">
                                    <AlertCircle className="text-red-500 w-5 h-5 flex-shrink-0" />
                                    <p className="text-xs text-red-700 font-bold">{error}</p>
                                </div>
                            )}

                            <div className="bg-gray-900 rounded-3xl p-6 text-white space-y-4">
                                <div className="flex justify-between items-center text-sm font-medium text-gray-400">
                                    <span>Subtotal</span>
                                    <span>Rp{total.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm font-medium text-gray-400">
                                    <span>Shipping (Verified)</span>
                                    <span className="text-green-400 italic">FREE</span>
                                </div>
                                <div className="h-px bg-white/10" />
                                <div className="flex justify-between items-center">
                                    <span className="font-bold">Total Amount</span>
                                    <span className="text-2xl font-black text-primary-400">Rp{total.toLocaleString()}</span>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {!orderSuccess && (
                    <div className="p-8 bg-gray-50/50 border-t border-gray-100">
                        <button
                            onClick={handleCheckout}
                            disabled={loading || items.length === 0}
                            className="w-full btn-primary py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-primary-200 disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="w-6 h-6 animate-spin" />
                            ) : (
                                <>
                                    <CreditCard className="w-6 h-6" />
                                    <span className="font-bold">Pay with Midtrans</span>
                                    <ArrowRight className="w-5 h-5 ml-auto" />
                                </>
                            )}
                        </button>
                        <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-4">
                            Secured by Midtrans Snap API • Standard SSL
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CheckoutModal;
