import mongoose, { Schema, Document } from 'mongoose';

export type QualityAlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'Low' | 'Medium' | 'High' | 'Critical';
export type QualityAlertStatus = 'ACTIVE' | 'INVESTIGATING' | 'RESOLVED' | 'Active' | 'Investigating' | 'Resolved';

export interface IQualityAlert extends Document {
  id?: string;
  sourceType: 'PRODUCE' | 'SILO_INVENTORY' | 'ORDER_LOGISTICS' | 'Produce' | 'Silo' | 'Logistics';
  referenceId: string;
  cropName: string;
  variety?: string;
  alertType: string;
  severity: QualityAlertSeverity;
  location: string;
  reportedBy: string;
  message: string;
  actionRequired: string;
  parameters?: {
    temperatureC?: number;
    humidityPercent?: number;
    moisturePercent?: number;
    gradeDetected?: string;
    expectedGrade?: string;
  };
  status: QualityAlertStatus;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt?: Date;
}

const QualityAlertSchema = new Schema<IQualityAlert>(
  {
    sourceType: {
      type: String,
      enum: ['PRODUCE', 'SILO_INVENTORY', 'ORDER_LOGISTICS', 'Produce', 'Silo', 'Logistics'],
      default: 'PRODUCE',
      index: true,
    },
    referenceId: { type: String, required: true, index: true },
    cropName: { type: String, required: true },
    variety: { type: String },
    alertType: { type: String, required: true },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'Low', 'Medium', 'High', 'Critical'],
      default: 'MEDIUM',
      index: true,
    },
    location: { type: String, required: true },
    reportedBy: { type: String, default: 'Automated IoT Assayer & QA System' },
    message: { type: String, required: true },
    actionRequired: { type: String, required: true },
    parameters: {
      temperatureC: Number,
      humidityPercent: Number,
      moisturePercent: Number,
      gradeDetected: String,
      expectedGrade: String,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'INVESTIGATING', 'RESOLVED', 'Active', 'Investigating', 'Resolved'],
      default: 'ACTIVE',
      index: true,
    },
    resolutionNotes: { type: String },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

QualityAlertSchema.index({ status: 1, severity: 1, createdAt: -1 });

export const QualityAlert =
  mongoose.models.QualityAlert || mongoose.model<IQualityAlert>('QualityAlert', QualityAlertSchema);

export default QualityAlert;
