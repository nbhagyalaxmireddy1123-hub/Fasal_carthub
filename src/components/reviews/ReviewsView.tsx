import React, { useState } from 'react';
import { Star, Award, ShieldCheck, Heart, MessageSquare, Plus, CheckCircle2, User, Filter } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { MarketplaceReview } from '../../types';

interface ReviewsViewProps {
  reviews: MarketplaceReview[];
  openReviewModal: () => void;
}

export const ReviewsView: React.FC<ReviewsViewProps> = ({ reviews, openReviewModal }) => {
  const { t } = useLanguage();
  const [filterRole, setFilterRole] = useState<'All' | 'farmer' | 'fpo' | 'buyer'>('All');

  const filteredReviews = reviews.filter((r) => (filterRole === 'All' ? true : r.userRole === filterRole));

  const averageRating = (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Banner */}
      <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 font-bold px-3 py-1 rounded-full text-xs border border-emerald-400/30">
            <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>{t('verifiedCommunityFeedback', 'Verified Agricultural Community Feedback')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black font-display text-white">
            {t('marketplaceReviewsTitle', 'FasalCart Marketplace Reviews & Impact')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            {t('marketplaceReviewsSubtitle', 'Real feedback from verified Indian farmers, FPOs, and wholesale buyers trading without middlemen.')}
          </p>
        </div>

        <button
          onClick={openReviewModal}
          className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-xs transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('writeReview', 'Write a Review')}</span>
        </button>
      </div>

      {/* Score Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
        <div className="text-center sm:text-left space-y-1">
          <div className="text-4xl sm:text-5xl font-black text-slate-900 font-display">
            {averageRating} <span className="text-xl text-slate-400 font-normal">/ 5.0</span>
          </div>
          <div className="flex items-center justify-center sm:justify-start gap-1 text-amber-400">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} className="w-4 h-4 fill-amber-400" />
            ))}
          </div>
          <p className="text-[11px] text-slate-500">{t('basedOnTradeReviews', 'Based on {count} verified trade reviews').replace('{count}', String(reviews.length))}</p>
        </div>

        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-slate-500">{t('easeOfUse', 'Ease of Use')}:</span>
          <div className="text-xl font-bold text-emerald-800">4.9 / 5.0</div>
          <p className="text-[11px] text-slate-500">{t('easeOfUseDesc', '3-Step produce listing & simple mobile UI')}</p>
        </div>

        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-slate-500">{t('priceFairness', 'Price Fairness')}:</span>
          <div className="text-xl font-bold text-emerald-800">5.0 / 5.0</div>
          <p className="text-[11px] text-slate-500">{t('priceFairnessDesc', '+15% to +25% net realization gain')}</p>
        </div>

        <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 space-y-1">
          <span className="text-slate-500">{t('logisticsWeather', 'Logistics & Weather')}:</span>
          <div className="text-xl font-bold text-emerald-800">4.8 / 5.0</div>
          <p className="text-[11px] text-slate-500">{t('logisticsWeatherDesc', 'Farm-gate pickup & route risk alerts')}</p>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-3">
        {(['All', 'farmer', 'fpo', 'buyer'] as const).map((r) => (
          <button
            key={r}
            onClick={() => setFilterRole(r)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all capitalize cursor-pointer ${
              filterRole === r
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {r === 'All' ? t('allStakeholderReviews', 'All Stakeholder Reviews') : r === 'farmer' ? t('roleFarmer', 'Farmers (Kisan)') : r === 'fpo' ? t('roleFPO', 'FPOs') : t('roleBuyer', 'Buyers')}
          </button>
        ))}
      </div>

      {/* Reviews Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  {rev.userRole}
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-900">"{rev.title}"</h3>
              <p className="text-slate-600 text-[11px] leading-relaxed italic">"{rev.comment}"</p>

              {rev.cropInvolved && (
                <div className="bg-slate-50 px-2.5 py-1 rounded-lg text-[10px] text-slate-500 font-medium inline-block border border-slate-200">
                  {t('cropLabel', 'Crop')}: <strong>{rev.cropInvolved}</strong>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <div>
                <div className="font-bold text-slate-900">{rev.userName}</div>
                <div>{rev.userLocation}</div>
              </div>
              <span className="text-[10px]">{rev.createdAt}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
