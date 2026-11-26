import mongoose, { Schema, Document } from 'mongoose';

export interface IFPO extends Document {
  userId: string;
  name: string;
  registrationNumber: string;
  location: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  contact: string;
  memberFarmerCount?: number;
  warehouseCapacityMT?: number;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

const FPOSchema = new Schema<IFPO>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    registrationNumber: { type: String, required: true },
    location: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    contact: { type: String, required: true },
    memberFarmerCount: { type: Number, default: 0 },
    warehouseCapacityMT: { type: Number, default: 0 },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'VERIFIED',
    },
  },
  { timestamps: true }
);

export const FPO = mongoose.models.FPO || mongoose.model<IFPO>('FPO', FPOSchema);
