import mongoose, { Schema, Document } from 'mongoose';

export type ProduceStatus = 'AVAILABLE' | 'PARTIALLY_SOLD' | 'SOLD' | 'EXPIRED' | 'INACTIVE';

export interface IProduce extends Document {
  farmerId: string;
  farmerName?: string;
  sellerId?: string;
  sellerName?: string;
  sellerRole?: string;
  fpoId?: string;
  crop: string;
  cropName?: string;
  cropCategory?: string;
  variety?: string;
  quantity: number;
  availableQuantity: number;
  quantityAvailable?: number;
  minOrderQuantity?: number;
  minimumOrderQuantity?: number;
  unit: string;
  quality: string;
  qualityGrade?: string;
  moistureContentPercent?: number;
  harvestDate: string;
  askingPrice: number;
  pricePerUnit?: number;
  marketReferencePrice?: number;
  isOrganicCertified?: boolean;
  organicCertified?: boolean;
  location: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
    mandiNearby?: string;
  };
  status: ProduceStatus;
  description?: string;
  images: string[];
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProduceSchema = new Schema<IProduce>(
  {
    farmerId: { type: String, required: true, index: true },
    farmerName: { type: String, default: 'Ramesh Patil' },
    sellerId: { type: String },
    sellerName: { type: String },
    sellerRole: { type: String, default: 'farmer' },
    fpoId: { type: String, index: true },
    crop: { type: String, required: true, index: true },
    cropName: { type: String },
    cropCategory: { type: String, default: 'Vegetables' },
    variety: { type: String, default: 'Standard' },
    quantity: { type: Number, required: true, min: 0 },
    availableQuantity: { type: Number, required: true, min: 0 },
    quantityAvailable: { type: Number, min: 0 },
    minOrderQuantity: { type: Number, default: 10 },
    minimumOrderQuantity: { type: Number, default: 10 },
    unit: { type: String, default: 'Quintal' },
    quality: { type: String, default: 'Grade A' },
    qualityGrade: { type: String, default: 'Grade A' },
    moistureContentPercent: { type: Number, default: 12 },
    harvestDate: { type: String, required: true },
    askingPrice: { type: Number, required: true, min: 0 },
    pricePerUnit: { type: Number },
    marketReferencePrice: { type: Number },
    isOrganicCertified: { type: Boolean, default: false },
    organicCertified: { type: Boolean, default: false },
    location: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
      mandiNearby: String,
    },
    status: {
      type: String,
      enum: ['AVAILABLE', 'PARTIALLY_SOLD', 'SOLD', 'EXPIRED', 'INACTIVE', 'Available', 'Sold Out'],
      default: 'AVAILABLE',
      index: true,
    },
    description: String,
    images: { type: [String], default: [] },
    imageUrl: String,
  },
  { timestamps: true }
);

ProduceSchema.index({ crop: 1, status: 1 });
ProduceSchema.index({ 'location.state': 1, 'location.district': 1 });

export const Produce = mongoose.models.Produce || mongoose.model<IProduce>('Produce', ProduceSchema);
