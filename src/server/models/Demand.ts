import mongoose, { Schema, Document } from 'mongoose';

export type DemandStatus = 'OPEN' | 'MATCHED' | 'PARTIALLY_MATCHED' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED';

export interface IDemand extends Document {
  buyerId: string;
  crop: string;
  variety?: string;
  quantity: number;
  unit: string;
  quality: string;
  targetPrice: number;
  deliveryLocation: {
    villageOrCity?: string;
    cityOrDistrict?: string;
    district?: string;
    state: string;
    pincode?: string;
  };
  deadline: string;
  status: DemandStatus;
  createdAt: Date;
  updatedAt: Date;
}

const DemandSchema = new Schema<IDemand>(
  {
    buyerId: { type: String, required: true, index: true },
    crop: { type: String, required: true, index: true },
    variety: { type: String, default: 'Standard' },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'Quintal' },
    quality: { type: String, default: 'Grade A' },
    targetPrice: { type: Number, required: true, min: 0 },
    deliveryLocation: {
      villageOrCity: String,
      cityOrDistrict: String,
      district: String,
      state: { type: String, required: true },
      pincode: String,
    },
    deadline: { type: String, required: true },
    status: {
      type: String,
      enum: ['OPEN', 'MATCHED', 'PARTIALLY_MATCHED', 'FULFILLED', 'CANCELLED', 'EXPIRED', 'Open', 'Fulfilled', 'Expired'],
      default: 'OPEN',
      index: true,
    },
  },
  { timestamps: true }
);

DemandSchema.index({ crop: 1, status: 1 });

export const Demand = mongoose.models.Demand || mongoose.model<IDemand>('Demand', DemandSchema);
