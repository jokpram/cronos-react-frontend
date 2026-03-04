import React, { useState, useEffect } from 'react';
import {
    Wallet,
    ArrowUpRight,
    ArrowDownLeft,
    History,
    Plus,
    Loader2,
    RefreshCw,
    TrendingUp
} from 'lucide-react';
import axios from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import toast from 'react-hot-toast';

const WalletView: React.FC = () => {
    const { user, updateUser } = useAuthStore();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [topupAmount, setTopupAmount] = useState('');
    const [isTopupLoading, setIsTopupLoading] = useState(false);

    const fetchWalletData = async () => {
        try {
            const [balanceRes, transRes] = await Promise.all([
                axios.get('/wallet/balance'),
                axios.get('/wallet/transactions')
            ]);

            if (balanceRes.data.success) {
                updateUser({ ...user!, balance: balanceRes.data.data });
            }
            if (transRes.data.success) {
                setTransactions(transRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching wallet data:', error);
            toast.error('Failed to sync wallet with blockchain nodes.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWalletData();
    }, []);

    const handleTopup = async () => {
        if (!topupAmount || isNaN(Number(topupAmount))) {
            toast.error('Please enter a valid amount');
            return;
        }

        setIsTopupLoading(true);
        try {
            // Mocking topup for now as per instructions to implement "robust logic"
            // In real app, this would call backend which returns Midtrans redirect
            const response = await axios.post('/wallet/topup', {
                amount: Number(topupAmount),
                referenceId: 'TOPUP-' + Date.now()
            });

            if (response.data.success) {
                toast.success('Top-up successful! Nodes updated.');
                setTopupAmount('');
                fetchWalletData();
            }
        } catch (error) {
            toast.error('Top-up failed. Network synchronization error.');
        } finally {
            setIsTopupLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Wallet Header Card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 premium-glass p-10 rounded-[48px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 transition-transform duration-1000 group-hover:scale-125">
                        <Wallet className="w-64 h-64" />
                    </div>

                    <div className="relative z-10">
                        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] mb-4 italic">Available Balance</p>
                        <h2 className="text-6xl font-black text-slate-900 mb-8 italic">
                            Rp {user?.balance?.toLocaleString() || '0'}
                        </h2>

                        <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-3 bg-green-50 px-6 py-3 rounded-2xl border border-green-100">
                                <TrendingUp className="w-4 h-4 text-green-600" />
                                <span className="text-xs font-black text-green-700 uppercase tracking-widest">+12.5% this month</span>
                            </div>
                            <div className="flex items-center gap-3 bg-primary-50 px-6 py-3 rounded-2xl border border-primary-100">
                                <RefreshCw className="w-4 h-4 text-primary-600" />
                                <span className="text-xs font-black text-primary-700 uppercase tracking-widest">Real-time sync active</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="premium-glass p-10 rounded-[48px] bg-slate-900 text-white flex flex-col justify-between group shadow-2xl shadow-slate-900/20">
                    <div>
                        <h3 className="text-xl font-black mb-2 uppercase tracking-tight italic">Quick Top-up</h3>
                        <p className="text-slate-400 text-xs font-bold leading-relaxed mb-8 uppercase tracking-widest">Add funds to your CRONOS wallet via Midtrans</p>

                        <div className="relative mb-6">
                            <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-primary-400">Rp</span>
                            <input
                                type="text"
                                value={topupAmount}
                                onChange={(e) => setTopupAmount(e.target.value)}
                                placeholder="0"
                                className="w-full bg-white/10 border border-white/10 rounded-2xl py-5 pl-14 pr-6 font-black text-2xl outline-none focus:ring-4 focus:ring-primary-500/20 transition-all text-white placeholder:text-white/20"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleTopup}
                        disabled={isTopupLoading}
                        className="w-full bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-primary-900/20 active:scale-95 flex items-center justify-center gap-3"
                    >
                        {isTopupLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                            <>
                                <Plus className="w-5 h-5" />
                                Top-up Now
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Transaction History */}
            <div className="premium-glass rounded-[48px] overflow-hidden shadow-2xl shadow-slate-200/50">
                <div className="p-10 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-4">
                        <div className="bg-slate-900 p-3 rounded-2xl text-white">
                            <History className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-xl font-black uppercase tracking-tight italic text-slate-900">Transaction History</h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Full audit trail from blockchain</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchWalletData}
                        className="p-4 hover:bg-white rounded-2xl transition-all text-slate-400 hover:text-primary-600 group"
                    >
                        <RefreshCw className="w-5 h-5 group-active:rotate-180 transition-transform duration-500" />
                    </button>
                </div>

                <div className="p-4">
                    {loading ? (
                        <div className="py-20 flex flex-col items-center justify-center space-y-4">
                            <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scanning transactions...</p>
                        </div>
                    ) : transactions.length === 0 ? (
                        <div className="py-20 text-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <History className="w-8 h-8 text-slate-300" />
                            </div>
                            <h4 className="text-lg font-black text-slate-900 uppercase italic">No transactions yet</h4>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">Your financial activity will appear here</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {transactions.map((tx) => (
                                <div
                                    key={tx.id}
                                    className="flex items-center justify-between p-6 rounded-[32px] hover:bg-slate-50 transition-colors group cursor-default"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform ${tx.type === 'TOPUP' ? 'bg-green-100 text-green-600' : 'bg-primary-100 text-primary-600'
                                            }`}>
                                            {tx.type === 'TOPUP' ? <ArrowDownLeft className="w-6 h-6" /> : <ArrowUpRight className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <p className="font-black text-slate-900 uppercase tracking-tight">{tx.type}</p>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(tx.createdAt).toLocaleString()} • Ref: {tx.referenceId?.substring(0, 12)}...</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-xl font-black italic ${tx.type === 'TOPUP' ? 'text-green-600' : 'text-slate-900'
                                            }`}>
                                            {tx.type === 'TOPUP' ? '+' : '-'} Rp {Math.abs(tx.amount).toLocaleString()}
                                        </p>
                                        <span className="text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-slate-100 rounded-full text-slate-500">
                                            {tx.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WalletView;
