import React, { useState } from 'react';
import { Star, X, CheckCircle, Award, Heart, MessageSquare, ThumbsUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { MarketplaceReview } from '../../types';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  cropContext?: string;
  onReviewSubmitted?: (review: MarketplaceReview) => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  cropContext,
  onReviewSubmitted,
}) => {
  const { user, role } = useAuth();
  const { t } = useLanguage();

  const [rating, setRating] = useState<number>(5);
  const [easeOfUseRating, setEaseOfUseRating] = useState<number>(5);
  const [fairPriceRating, setFairPriceRating] = useState<number>(5);
  const [logisticsRating, setLogisticsRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [cropInvolved, setCropInvolved] = useState(cropContext || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const reviewPayload = {
      userId: user?.id || 'guest_user',
      userName: user?.name || (role === 'farmer' ? 'Ramesh Patil (Farmer)' : role === 'fpo' ? 'Sahyadri Agro (FPO)' : 'Vikram Sharma (Buyer)'),
      userRole: role,
      userLocation: user?.location ? `${user.location.district}, ${user.location.state}` : 'Nashik, Maharashtra',
      rating,
      title: title || 'Exceptional direct agricultural marketplace experience',
      comment: comment || 'FasalCart eliminated all broker commissions and ensured timely, transparent payment directly into my bank account.',
      easeOfUseRating,
      fairPriceRating,
      logisticsRating,
      cropInvolved: cropInvolved || 'Agricultural Produce',
    };

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewPayload),
      });
      const data = await res.json();
      if (data.review && onReviewSubmitted) {
        onReviewSubmitted(data.review);
      }
    } catch (err) {
      console.warn('Fallback save review', err);
    }

    setIsSubmitting(false);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="bg-emerald-800 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <Award className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-base">Review FasalCart Marketplace</h3>
              <p className="text-xs text-emerald-200">Share your experience to empower the farming community</p>
            </div>
          </div>
          <button onClick={onClose} className="text-emerald-200 hover:text-white p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-14 h-14 text-emerald-600 mx-auto animate-bounce" />
            <h4 className="font-bold text-lg text-stone-900">Thank You For Your Review!</h4>
            <p className="text-xs text-stone-600">
              Your feedback helps make agricultural supply chains more transparent, fair, and prosperous.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            {/* Overall Star Rating */}
            <div>
              <label className="block font-bold text-stone-700 mb-1">
                Overall Marketplace Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-110 transition-transform focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= rating ? 'text-amber-400 fill-amber-400' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="font-bold text-sm text-stone-800 ml-2">
                  {rating === 5 ? '⭐⭐⭐⭐⭐ Exceptional (5.0)' : `${rating}.0 / 5.0`}
                </span>
              </div>
            </div>

            {/* Granular Multi-Factor Ratings */}
            <div className="grid grid-cols-3 gap-2.5 bg-stone-50 p-3 rounded-xl border border-stone-200">
              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  Ease of Use
                </label>
                <select
                  value={easeOfUseRating}
                  onChange={(e) => setEaseOfUseRating(Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-lg p-1.5 text-xs font-medium"
                >
                  <option value={5}>5 - Super Easy</option>
                  <option value={4}>4 - Good</option>
                  <option value={3}>3 - Average</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  Fair Pricing
                </label>
                <select
                  value={fairPriceRating}
                  onChange={(e) => setFairPriceRating(Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-lg p-1.5 text-xs font-medium"
                >
                  <option value={5}>5 - Mandi+ Realization</option>
                  <option value={4}>4 - Fair</option>
                  <option value={3}>3 - Moderate</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  Logistics & Weather
                </label>
                <select
                  value={logisticsRating}
                  onChange={(e) => setLogisticsRating(Number(e.target.value))}
                  className="w-full bg-white border border-stone-300 rounded-lg p-1.5 text-xs font-medium"
                >
                  <option value={5}>5 - On-time & Safe</option>
                  <option value={4}>4 - Reliable</option>
                  <option value={3}>3 - Acceptable</option>
                </select>
              </div>
            </div>

            {/* Crop Involved */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Crop or Commodity Traded
              </label>
              <input
                type="text"
                value={cropInvolved}
                onChange={(e) => setCropInvolved(e.target.value)}
                placeholder="e.g. Nashik Red Onion, Sharbati Wheat, Devgad Alphonso"
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* Title */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Headline / Summary
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Got ₹200 more per quintal with zero middleman deductions!"
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            {/* Comment */}
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Detailed Feedback
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe how FasalCart helped with buyer matches, digital escrow payment, or delivery route weather tracking..."
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              ></textarea>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-stone-600 hover:bg-stone-100 rounded-lg font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg shadow-sm transition-all"
              >
                {isSubmitting ? 'Submitting Review...' : 'Submit Verified Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
