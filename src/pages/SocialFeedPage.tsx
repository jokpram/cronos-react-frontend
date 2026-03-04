import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import { Camera, Image as ImageIcon, Send, Heart, MessageCircle, Share2, MoreHorizontal, User, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

const timeAgo = (dateStr: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " mins ago";
    return "Just now";
};

const SocialFeedPage = () => {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const [postContent, setPostContent] = useState('');
    const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<'PHOTO' | 'VIDEO' | 'NONE'>('NONE');
    const [isPosting, setIsPosting] = useState(false);

    const { data: postsRes, isLoading: postsLoading } = useQuery({
        queryKey: ['social-posts'],
        queryFn: () => axios.get('/social/posts')
    });

    const { data: storiesRes } = useQuery({
        queryKey: ['social-stories'],
        queryFn: () => axios.get('/social/stories')
    });

    const posts = postsRes?.data?.data || [];
    const stories = storiesRes?.data?.data || [];

    const handleMediaCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const isVideo = file.type.startsWith('video');
        setMediaType(isVideo ? 'VIDEO' : 'PHOTO');

        const reader = new FileReader();
        reader.onloadend = () => {
            setSelectedMedia(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleCreatePost = async () => {
        if (!postContent.trim() && !selectedMedia) return;
        setIsPosting(true);
        try {
            await axios.post('/social/posts', {
                content: postContent,
                mediaUrl: selectedMedia,
                mediaType: mediaType
            });
            toast.success('Post created successfully!');
            setPostContent('');
            setSelectedMedia(null);
            setMediaType('NONE');
            queryClient.invalidateQueries({ queryKey: ['social-posts'] });
        } catch (error) {
            toast.error('Failed to create post');
        } finally {
            setIsPosting(false);
        }
    };

    const handleCreateStory = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        toast.loading('Uploading story...', { id: 'storyUpload' });
        const isVideo = file.type.startsWith('video');

        const reader = new FileReader();
        reader.onloadend = async () => {
            try {
                await axios.post('/social/stories', {
                    mediaUrl: reader.result,
                    mediaType: isVideo ? 'VIDEO' : 'PHOTO'
                });
                toast.success('Story published!', { id: 'storyUpload' });
                queryClient.invalidateQueries({ queryKey: ['social-stories'] });
            } catch (error) {
                toast.error('Failed to publish story', { id: 'storyUpload' });
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 pb-24 pt-6 px-4">

            {/* Header */}
            <header className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Cronos Hub</h1>
                    <p className="text-slate-400 font-medium">Connect. Share. Grow.</p>
                </div>
            </header>

            {/* Stories Tray */}
            <section className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm overflow-x-auto">
                <div className="flex gap-4 min-w-max">
                    {/* Add Story Button */}
                    <div className="flex flex-col items-center gap-2 group cursor-pointer relative w-20">
                        <div className="w-16 h-16 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center relative overflow-hidden group-hover:bg-primary-50 group-hover:border-primary-300 transition-colors">
                            {user?.profilePicture ? (
                                <img src={user.profilePicture} alt="You" className="w-full h-full object-cover opacity-50" />
                            ) : (
                                <User className="w-6 h-6 text-slate-400" />
                            )}
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center text-white shadow-lg">
                                    <span className="text-lg font-bold leading-none -mt-0.5">+</span>
                                </div>
                            </div>
                            <input
                                type="file"
                                accept="image/*,video/*"
                                capture="environment"
                                onChange={handleCreateStory}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Add Story</span>
                    </div>

                    {/* Stories List */}
                    {stories.map((story: any) => (
                        <div key={story.id} className="flex flex-col items-center gap-2 cursor-pointer w-20">
                            <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-tr from-amber-500 via-pink-500 to-primary-500">
                                <div className="w-full h-full bg-white rounded-full p-0.5">
                                    <img src={story.author.profilePicture || `https://ui-avatars.com/api/?name=${story.author.name}&background=random`} alt={story.author.name} className="w-full h-full rounded-full object-cover" />
                                </div>
                            </div>
                            <span className="text-[10px] font-black text-slate-600 truncate w-full text-center">{story.author.name.split(' ')[0]}</span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Create Post Input */}
            <section className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm">
                <div className="flex gap-4 mb-4">
                    <img src={user?.profilePicture || `https://ui-avatars.com/api/?name=${user?.name}&background=random`} alt="You" className="w-12 h-12 rounded-full object-cover border border-slate-100 shadow-sm" />
                    <textarea
                        value={postContent}
                        onChange={(e) => setPostContent(e.target.value)}
                        placeholder="Share an update with the Cronos network..."
                        className="flex-1 bg-slate-50 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-slate-900 resize-none h-24 placeholder:text-slate-400 font-medium"
                    />
                </div>

                {selectedMedia && (
                    <div className="relative mb-4 rounded-2xl overflow-hidden bg-black/5">
                        <button onClick={() => setSelectedMedia(null)} className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white backdrop-blur-md transition-colors z-10">
                            <X className="w-4 h-4" />
                        </button>
                        {mediaType === 'VIDEO' ? (
                            <video src={selectedMedia} controls className="w-full max-h-96 object-contain" />
                        ) : (
                            <img src={selectedMedia} alt="Selected" className="w-full max-h-96 object-contain" />
                        )}
                    </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="flex gap-2">
                        <label className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors text-slate-600 hover:text-primary-600">
                            <ImageIcon className="w-5 h-5" />
                            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Photo</span>
                            <input type="file" accept="image/*" onChange={handleMediaCapture} className="hidden" />
                        </label>
                        <label className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors text-slate-600 hover:text-blue-600">
                            <Camera className="w-5 h-5" />
                            <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">Capture</span>
                            <input type="file" accept="image/*,video/*" capture="environment" onChange={handleMediaCapture} className="hidden" />
                        </label>
                    </div>
                    <button
                        onClick={handleCreatePost}
                        disabled={isPosting || (!postContent.trim() && !selectedMedia)}
                        className="bg-slate-900 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                    >
                        <Send className="w-4 h-4" />
                        Post
                    </button>
                </div>
            </section>

            {/* Posts Feed */}
            <div className="space-y-6">
                {postsLoading && <div className="text-center text-slate-400 py-10 font-bold animate-pulse">Loading feed...</div>}

                {posts.map((post: any) => (
                    <article key={post.id} className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex gap-4">
                                    <img src={post.author.profilePicture || `https://ui-avatars.com/api/?name=${post.author.name}&background=random`} alt={post.author.name} className="w-12 h-12 rounded-full object-cover shadow-sm border border-slate-100" />
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-black text-slate-900">{post.author.name}</h3>
                                            <span className="bg-slate-100 text-slate-500 text-[8px] font-black px-2 py-1 rounded-md uppercase tracking-wider">{post.author.role}</span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase mt-1">
                                            {timeAgo(post.createdAt)}
                                        </p>
                                    </div>
                                </div>
                                <button className="p-2 text-slate-400 hover:text-slate-900 rounded-full hover:bg-slate-50 transition-colors">
                                    <MoreHorizontal className="w-5 h-5" />
                                </button>
                            </div>

                            {post.content && (
                                <p className="text-slate-700 leading-relaxed font-medium whitespace-pre-wrap mb-4 px-2">
                                    {post.content}
                                </p>
                            )}
                        </div>

                        {post.mediaUrl && (
                            <div className="bg-slate-50">
                                {post.mediaType === 'VIDEO' ? (
                                    <video src={post.mediaUrl} controls className="w-full max-h-[500px] object-cover" />
                                ) : (
                                    <img src={post.mediaUrl} alt="Post media" className="w-full max-h-[500px] object-cover" />
                                )}
                            </div>
                        )}

                        <div className="p-4 border-t border-slate-50 flex justify-between">
                            <div className="flex gap-2">
                                <button className="flex items-center gap-2 px-4 py-2 hover:bg-rose-50 rounded-xl transition-colors group">
                                    <Heart className="w-5 h-5 text-slate-400 group-hover:text-rose-500" />
                                    <span className="text-[10px] font-black text-slate-500 group-hover:text-rose-600">Like</span>
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 hover:bg-blue-50 rounded-xl transition-colors group">
                                    <MessageCircle className="w-5 h-5 text-slate-400 group-hover:text-blue-500" />
                                    <span className="text-[10px] font-black text-slate-500 group-hover:text-blue-600">Comment</span>
                                </button>
                            </div>
                            <button className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 rounded-xl transition-colors group">
                                <Share2 className="w-5 h-5 text-slate-400 group-hover:text-slate-900" />
                            </button>
                        </div>
                    </article>
                ))}
            </div>

        </div>
    );
};

export default SocialFeedPage;
