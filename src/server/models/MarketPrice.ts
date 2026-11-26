import mongoose, { Schema, Document } from 'mongoose';

export interface IMarketPrice extends Document {
  commodity: string;
  variety?: string;
  state: string;
  district: string;
  mandiName: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  unit: string;
  priceDate: string;
  mspReference?: number;
  trend24h?: 'up' | 'down' | 'stable';
  arrivalVolumeTonnes?: number;
  createdAt: Date;
}

const MarketPriceSchema = new Schema<IMarketPrice>(
  {
    commodity: { type: String, required: true, index: true },
    variety: { type: String, default: 'Standard' },
    state: { type: String, required: true, index: true },
    district: { type: String, required: true },
    mandiName: { type: String, required: true },
    minPrice: { type: Number, required: true },
    maxPrice: { type: Number, required: true },
    modalPrice: { type: Number, required: true },
    unit: { type: String, default: 'Quintal' },
    priceDate: { type: String, required: true },
    mspReference: Number,
    trend24h: { type: String, enum: ['up', 'down', 'stable'], default: 'stable' },
    arrivalVolumeTonnes: { type: Number, default: 120 },
  },
  { timestamps: true }
);

MarketPriceSchema.index({ commodity: 1, state: 1 });

export const MarketPrice = mongoose.models.MarketPrice || mongoose.model<IMarketPrice>('MarketPrice', MarketPriceSchema);
