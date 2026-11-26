import mongoose, { Schema, Document } from 'mongoose';

export interface IBuyer extends Document {
  userId: string;
  businessName: string;
  businessType: string;
  location: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  contact: string;
  createdAt: Date;
  updatedAt: Date;
}

const BuyerSchema = new Schema<IBuyer>(
  {
    userId: { type: String, required: true, index: true },
    businessName: { type: String, required: true },
    businessType: { type: String, default: 'Institutional Buyer' },
    location: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    contact: { type: String, required: true },
  },
  { timestamps: true }
);

export const Buyer = mongoose.models.Buyer || mongoose.model<IBuyer>('Buyer', BuyerSchema);
