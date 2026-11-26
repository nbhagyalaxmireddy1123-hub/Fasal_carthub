import mongoose, { Schema, Document } from 'mongoose';

export interface IFPOInventory extends Document {
  fpoId: string;
  name: string;
  type: 'Cold Silo' | 'Grain Aerated Silo' | 'Ventilated Shed' | 'Grading Station';
  crop: string;
  variety: string;
  currentOccupancyMT: number;
  totalCapacityMT: number;
  temperatureC: number;
  humidityPercent: number;
  qualityGrade: string;
  moisturePercent: number;
  status: 'Optimal' | 'Ready for Dispatch' | 'Inspection Due';
  batchNumber?: string;
  lastInspectionDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FPOInventorySchema = new Schema<IFPOInventory>(
  {
    fpoId: { type: String, required: true, index: true, default: 'fpo_1' },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['Cold Silo', 'Grain Aerated Silo', 'Ventilated Shed', 'Grading Station'],
      default: 'Grain Aerated Silo',
    },
    crop: { type: String, required: true },
    variety: { type: String, default: 'Standard' },
    currentOccupancyMT: { type: Number, required: true, default: 0 },
    totalCapacityMT: { type: Number, required: true, default: 500 },
    temperatureC: { type: Number, default: 22.0 },
    humidityPercent: { type: Number, default: 55 },
    qualityGrade: { type: String, default: 'Grade A (Export/Premium)' },
    moisturePercent: { type: Number, default: 10.0 },
    status: {
      type: String,
      enum: ['Optimal', 'Ready for Dispatch', 'Inspection Due'],
      default: 'Optimal',
    },
    batchNumber: { type: String },
    lastInspectionDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const FPOInventory =
  mongoose.models.FPOInventory ||
  mongoose.model<IFPOInventory>('FPOInventory', FPOInventorySchema);
