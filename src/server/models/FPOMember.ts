import mongoose, { Schema, Document } from 'mongoose';

export interface IFPOMember extends Document {
  fpoId: string;
  userId?: string;
  name: string;
  village: string;
  district?: string;
  state?: string;
  phone: string;
  landAcres: number;
  khasraNo: string;
  crops: string;
  aggregatedQtyQtl: number;
  lastDepositDate: string;
  siloChamber: string;
  payoutStatus: 'Paid' | 'Processing' | 'Pending Sale';
  payoutAmount?: number;
  bankAccount?: {
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    upiId?: string;
  };
  kycVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FPOMemberSchema = new Schema<IFPOMember>(
  {
    fpoId: { type: String, required: true, index: true, default: 'fpo_1' },
    userId: { type: String, index: true },
    name: { type: String, required: true },
    village: { type: String, required: true },
    district: { type: String, default: 'Nashik' },
    state: { type: String, default: 'Maharashtra' },
    phone: { type: String, required: true },
    landAcres: { type: Number, default: 5.0 },
    khasraNo: { type: String, default: 'KH-101/A' },
    crops: { type: String, default: 'Onion, Wheat' },
    aggregatedQtyQtl: { type: Number, default: 0 },
    lastDepositDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
    siloChamber: { type: String, default: 'Silo Chamber 1' },
    payoutStatus: {
      type: String,
      enum: ['Paid', 'Processing', 'Pending Sale'],
      default: 'Pending Sale',
    },
    payoutAmount: { type: Number, default: 0 },
    bankAccount: {
      accountNumber: { type: String, default: '918822001192' },
      ifscCode: { type: String, default: 'HDFC0001824' },
      bankName: { type: String, default: 'HDFC Bank Ltd' },
      upiId: { type: String, default: 'kisan@upi' },
    },
    kycVerified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const FPOMember =
  mongoose.models.FPOMember || mongoose.model<IFPOMember>('FPOMember', FPOMemberSchema);
