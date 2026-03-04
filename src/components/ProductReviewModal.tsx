import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, X, MessageSquare, User, Loader2 } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from '../api/axios';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';

interface ReviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: any;
}

const ProductReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, product }) => {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    const { data: reviewsResponse, isLoading } = useQuery({
        queryKey: ['product-reviews', product?.id],
        queryFn: () => axios.get(`/products/${product?.id}/reviews`).then(res => res.data),
        enabled: isOpen && !!product?.id
    });

    const reviews = reviewsResponse?.data || [];
    const canReview = user?.roles.includes('ROLE_KONSUMEN');

    const submitReviewMutation = useMutation({
        mutationFn: (newReview: { rating: number, comment: string }) =>
            axios.post(`/products/${product.id}/reviews`, newReview),
        onSuccess: () => {
            toast.success('Review submitted successfully!');
            setRating(5);
            setComment('');
            queryClient.invalidateQueries({ queryKey: ['product-reviews', product.id] });
            queryClient.invalidateQueries({ queryKey: ['products'] }); // refresh avg rating on card
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to submit review');
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!comment.trim()) {
            toast.error('Please enter a comment');
            return;
        }
        submitReviewMutation.mutate({ rating, comment });
    };

    if (!isOpen || !product) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xl">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                >
                    {/* Header */}
                    <div className="p-8 border-b border-slate-100 flex items-center justify-between relative overflow-hidden shrink-0">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-50 to-transparent pointer-events-none" />
                        <div className="relative z-10">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                                <MessageSquare className="w-8 h-8 text-primary-500" />
                                Product Reviews
                            </h3>
                            <p className="text-sm font-bold text-slate-500 mt-2 uppercase tracking-widest">{product.title}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-900 transition-colors relative z-10"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-8 overflow-y-auto flex-1 bg-slate-50 space-y-8">
                        {/* Overall Rating Section */}
                        <div className="flex flex-col items-center justify-center bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
                            <div className="text-[64px] font-black text-slate-900 tracking-tighter leading-none mb-4">
                                {product.averageRating?.toFixed(1) || '0.0'}
                            </div>
                            <div className="flex gap-1 mb-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        className={`w-6 h-6 ${star <= Math.round(product.averageRating || 0) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`}
                                    />
                                ))}
                            </div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                based on {product.reviewCount || 0} reviews
                            </p>
                        </div>

                        {/* Review List */}
                        <div className="space-y-4">
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Customer Reviews</h4>
                            {isLoading ? (
                                <div className="flex justify-center p-8">
                                    <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                                </div>
                            ) : reviews.length === 0 ? (
                                <div className="text-center p-12 bg-white rounded-[32px] border border-slate-100 border-dashed">
                                    <p className="text-slate-400 font-bold">No reviews yet. Be the first!</p>
                                </div>
                            ) : (
                                reviews.map((review: any) => (
                                    <div key={review.id} className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                                                    <User className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900">{review.reviewer?.name || 'Anonymous'}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        className={`w-4 h-4 ${star <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-slate-600 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl text-sm">
                                            {review.comment}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Write Review Form */}
                    {canReview && (
                        <div className="p-8 bg-white border-t border-slate-100 shrink-0">
                            <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">Write a Review</h4>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-2">Your Rating:</span>
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            className="focus:outline-none focus:scale-110 transition-transform"
                                        >
                                            <Star
                                                className={`w-8 h-8 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200 hover:text-amber-200 transition-colors'}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Share your thoughts about this product..."
                                    className="w-full bg-slate-50 border-none rounded-3xl p-6 focus:bg-white focus:ring-8 focus:ring-primary-500/10 outline-none font-bold text-slate-900 h-32 resize-none"
                                />
                                <button
                                    type="submit"
                                    disabled={submitReviewMutation.isPending}
                                    className="w-full bg-primary-600 text-white font-black py-5 rounded-2xl uppercase tracking-widest hover:bg-primary-700 transition-colors flex justify-center items-center shadow-lg shadow-primary-600/30 disabled:opacity-50"
                                >
                                    {submitReviewMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Review'}
                                </button>
                            </form>
                        </div>
                    )}
                    {!canReview && (
                        <div className="p-6 bg-slate-50 border-t border-slate-100 text-center shrink-0">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Only consumers can leave reviews.</p>
                        </div>
                    )}
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ProductReviewModal;
