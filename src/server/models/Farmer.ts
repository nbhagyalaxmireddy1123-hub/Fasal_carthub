import mongoose, { Schema, Document } from 'mongoose';

export interface IFarmer extends Document {
  userId: string;
  fpoId?: string;
  farmLocation: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  farmSize?: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

const FarmerSchema = new Schema<IFarmer>(
  {
    userId: { type: String, required: true, index: true },
    fpoId: { type: String, index: true },
    farmLocation: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    farmSize: { type: String, default: '5 Acres' },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'VERIFIED',
    },
  },
  { timestamps: true }
);

export const Farmer = mongoose.models.Farmer || mongoose.model<IFarmer>('Farmer', FarmerSchema);
