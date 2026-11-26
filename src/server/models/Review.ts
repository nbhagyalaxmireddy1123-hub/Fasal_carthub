import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  orderId: string;
  reviewerId: string;
  authorName?: string;
  authorRole?: string;
  cropName?: string;
  rating: number;
  comment?: string;
  verifiedTrade: boolean;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    orderId: { type: String, required: true, index: true },
    reviewerId: { type: String, required: true },
    authorName: { type: String, default: 'Kisan Verified Trader' },
    authorRole: { type: String, default: 'buyer' },
    cropName: { type: String, default: 'Agricultural Produce' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    verifiedTrade: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Review = mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);
