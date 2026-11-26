import mongoose, { Schema, Document } from 'mongoose';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'READY_FOR_PICKUP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export interface IOrder extends Document {
  buyerId: string;
  farmerId: string;
  fpoId?: string;
  produceId: string;
  demandId?: string;
  quantity: number;
  pricePerUnit: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: 'PENDING' | 'ESCROW_FUNDED' | 'RELEASED' | 'REFUNDED' | 'PAID';
  deliveryStatus: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED';
  deliveryLocation: {
    villageOrCity?: string;
    cityOrDistrict?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  crop?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    buyerId: { type: String, required: true, index: true },
    farmerId: { type: String, required: true, index: true },
    fpoId: { type: String, index: true },
    produceId: { type: String, required: true, index: true },
    demandId: { type: String },
    crop: { type: String },
    quantity: { type: Number, required: true, min: 1 },
    pricePerUnit: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: [
        'PENDING',
        'CONFIRMED',
        'PROCESSING',
        'READY_FOR_PICKUP',
        'IN_TRANSIT',
        'DELIVERED',
        'CANCELLED',
        'Pending',
        'Confirmed',
        'Quality Check',
        'In Transit',
        'Delivered',
        'Payout Released',
        'Cancelled',
      ],
      default: 'PENDING',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'ESCROW_FUNDED', 'RELEASED', 'REFUNDED', 'PAID', 'Funded', 'Released'],
      default: 'ESCROW_FUNDED',
    },
    deliveryStatus: {
      type: String,
      enum: ['PENDING', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'],
      default: 'PENDING',
    },
    deliveryLocation: {
      villageOrCity: String,
      cityOrDistrict: String,
      district: String,
      state: String,
      pincode: String,
    },
  },
  { timestamps: true }
);

OrderSchema.index({ buyerId: 1, status: 1 });
OrderSchema.index({ farmerId: 1, status: 1 });

export const Order = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);
