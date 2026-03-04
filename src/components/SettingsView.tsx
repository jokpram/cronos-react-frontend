import React, { useState } from 'react';
import { User, Shield, Mail, Bell, Globe, Lock, Save, Settings } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useLanguageStore } from '../store/useLanguageStore';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from '../api/axios';

const SettingsView: React.FC = () => {
    const { user, updateUser } = useAuthStore();
    const { } = useLanguageStore();
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || ''
    });

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await axios.put('/auth/profile', formData);
            if (response.data?.success) {
                updateUser(response.data.data);
                toast.success('Settings synchronized with blockchain node.');
            } else {
                toast.error(response.data?.message || 'Failed to update profile');
            }
        } catch (error: any) {
            console.error('Update profile error:', error);
            toast.error(error.response?.data?.message || 'Error connecting to server');
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-4xl space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Profile Header */}
            <section className="bg-white p-12 rounded-[56px] border border-white shadow-2xl shadow-primary-900/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-[0.03] group-hover:scale-125 transition-transform duration-1000 rotate-12">
                    <User className="w-64 h-64" />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="w-32 h-32 bg-slate-900 rounded-[40px] flex items-center justify-center text-white text-5xl font-black shadow-2xl">
                        {user.name.charAt(0)}
                    </div>
                    <div className="text-center md:text-left">
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">{user.name}</h2>
                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                            {user.roles.map(role => (
                                <span key={role} className="bg-primary-50 text-primary-700 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-primary-100">
                                    {role.replace('ROLE_', '')}
                                </span>
                            ))}
                            <span className="bg-green-50 text-green-700 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100">
                                Verified Node
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Account Settings */}
                <div className="bg-white p-10 rounded-[48px] border border-white shadow-xl space-y-8">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
                            <Shield className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Identity Registry</h3>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-900 font-bold text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                placeholder="Enter your full name"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                            <input
                                type="text"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-900 font-bold text-sm outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                                placeholder="Enter your phone number"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                            <div className="flex items-center gap-3 bg-slate-50 p-5 rounded-2xl border border-slate-100 text-slate-400 font-bold text-sm">
                                <Mail className="w-4 h-4" />
                                {user.email}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Preferences */}
                <div className="bg-slate-900 p-10 rounded-[48px] text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:rotate-12 transition-transform duration-500">
                        <Settings className="w-32 h-32" />
                    </div>
                    <div className="flex items-center gap-4 mb-8 relative z-10">
                        <div className="bg-white/10 p-3 rounded-2xl text-primary-400">
                            <Lock className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-black tracking-tight">Node Preferences</h3>
                    </div>

                    <div className="space-y-6 relative z-10">
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                            <div className="flex items-center gap-3">
                                <Bell className="w-4 h-4 text-slate-400" />
                                <span className="text-sm font-bold">Push Notifications</span>
                            </div>
                            <div className="w-12 h-6 bg-primary-600 rounded-full flex items-center justify-end p-1">
                                <div className="w-4 h-4 bg-white rounded-full" />
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                            <div className="flex items-center gap-3">
                                <Globe className="w-4 h-4 text-slate-400" />
                                <span className="text-sm font-bold">Two-Factor Auth</span>
                            </div>
                            <div className="w-12 h-6 bg-slate-700 rounded-full flex items-center justify-start p-1">
                                <div className="w-4 h-4 bg-white/40 rounded-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end pt-6">
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-primary-600 text-white px-10 py-5 rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl shadow-primary-900/40 flex items-center gap-3 hover:bg-primary-700 transition-all disabled:opacity-50"
                >
                    {isSaving ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                    Save Configuration
                </motion.button>
            </div>
        </div>
    );
};

export default SettingsView;
