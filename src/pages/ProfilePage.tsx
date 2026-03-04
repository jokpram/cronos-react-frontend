import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { User, Camera } from 'lucide-react';
import axios from '../api/axios';
import { toast } from 'react-hot-toast';

const ProfilePage = () => {
    const { user, updateUser } = useAuthStore();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        profilePicture: user?.profilePicture || ''
    });

    // Refresh user state on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get('/auth/me');
                if (res.data?.data) {
                    updateUser(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch profile");
            }
        };
        fetchProfile();
    }, [updateUser]);

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                phone: user.phone || '',
                bio: user.bio || '',
                profilePicture: user.profilePicture || ''
            });
        }
    }, [user]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, profilePicture: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        try {
            const res = await axios.put('/auth/profile', formData);
            toast.success('Profile updated successfully');
            if (res.data?.data) {
                updateUser(res.data.data); // refresh global state
            }
            setIsEditing(false);
        } catch (error) {
            toast.error('Failed to update profile');
        }
    };

    if (!user) return <div className="p-8 text-center text-slate-400">Loading profile...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20 pt-10 px-4">

            <div className="bg-white rounded-[40px] shadow-sm overflow-hidden border border-slate-100 relative">
                <div className="h-48 bg-gradient-to-r from-primary-600 to-blue-600 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/10 mix-blend-overlay"></div>
                </div>

                <div className="px-8 pb-8 relative -mt-20">
                    <div className="flex justify-between items-end mb-6">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-[2rem] border-8 border-white bg-slate-100 overflow-hidden shadow-xl flex items-center justify-center relative">
                                {formData.profilePicture ? (
                                    <img src={formData.profilePicture} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-12 h-12 text-slate-400" />
                                )}
                                {isEditing && (
                                    <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex py-2 items-center flex-col justify-center text-white cursor-pointer transition-opacity z-10 backdrop-blur-sm">
                                        <Camera className="w-8 h-8 mb-1" />
                                        <span className="text-[10px] uppercase font-black tracking-widest text-center leading-tight">Change Image</span>
                                        <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                                    </label>
                                )}
                            </div>
                        </div>

                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="bg-slate-900 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-transform shadow-xl"
                            >
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => {
                                        setIsEditing(false);
                                        setFormData({
                                            name: user.name || '',
                                            phone: user.phone || '',
                                            bio: user.bio || '',
                                            profilePicture: user.profilePicture || ''
                                        });
                                    }}
                                    className="bg-slate-100 text-slate-600 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSave}
                                    className="bg-primary-600 text-white px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition-colors shadow-xl shadow-primary-900/20"
                                >
                                    Save Changes
                                </button>
                            </div>
                        )}
                    </div>


                    {isEditing ? (
                        <div className="space-y-6 max-w-2xl bg-slate-50 p-8 rounded-[32px] border border-slate-100">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Display Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 font-medium text-slate-900"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Mobile Phone</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 font-medium text-slate-900"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Biography (Bio)</label>
                                <textarea
                                    value={formData.bio}
                                    onChange={e => setFormData({ ...formData, bio: e.target.value })}
                                    className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 font-medium text-slate-900 min-h-[120px]"
                                    placeholder="Write a little about yourself, your farm, or your business..."
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-2xl">
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-4xl font-black text-slate-900 tracking-tighter">{user.name}</h1>
                                <span className="bg-primary-50 text-primary-700 text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
                                    {user.roles && user.roles[0] ? user.roles[0].replace('ROLE_', '') : 'USER'}
                                </span>
                            </div>
                            <p className="text-slate-400 font-bold mb-6">{user.email} • {user.phone || 'No phone'}</p>

                            <p className="text-slate-600 leading-relaxed font-medium mb-8">
                                {user.bio || 'This user has not set a biography yet.'}
                            </p>

                            <div className="flex gap-6 border-t border-slate-100 pt-8">
                                <div className="text-center group cursor-pointer">
                                    <p className="text-3xl font-black text-slate-900 group-hover:text-primary-600 transition-colors">{user.followersCount || 0}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Followers</p>
                                </div>
                                <div className="w-px bg-slate-100"></div>
                                <div className="text-center group cursor-pointer">
                                    <p className="text-3xl font-black text-slate-900 group-hover:text-primary-600 transition-colors">{user.followingCount || 0}</p>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Following</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
};

export default ProfilePage;
