import mongoose, { Schema, Document } from 'mongoose';

export type VerificationRole = 'farmer' | 'fpo' | 'buyer' | 'FARMER' | 'FPO' | 'BUYER';
export type VerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'Pending' | 'Approved' | 'Rejected';

export interface IVerificationRequest extends Document {
  id?: string;
  userId: string;
  userName: string;
  userRole: VerificationRole;
  entityName?: string;
  documentType: string;
  documentNumber: string;
  documentUrl?: string;
  location?: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  details?: Record<string, any>;
  status: VerificationStatus;
  notes?: string;
  submittedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VerificationRequestSchema = new Schema<IVerificationRequest>(
  {
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true },
    userRole: { type: String, required: true, index: true },
    entityName: { type: String },
    documentType: { type: String, required: true },
    documentNumber: { type: String, required: true },
    documentUrl: { type: String },
    location: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    details: { type: Schema.Types.Mixed },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'Pending', 'Approved', 'Rejected'],
      default: 'PENDING',
      index: true,
    },
    notes: { type: String },
    submittedAt: { type: Date, default: Date.now },
    reviewedAt: { type: Date },
    reviewedBy: { type: String },
  },
  { timestamps: true }
);

VerificationRequestSchema.index({ status: 1, submittedAt: -1 });

export const VerificationRequest =
  mongoose.models.VerificationRequest ||
  mongoose.model<IVerificationRequest>('VerificationRequest', VerificationRequestSchema);

export default VerificationRequest;
