import mongoose, { Schema, Document } from 'mongoose';

export type DeliveryStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'DELAYED'
  | 'CANCELLED'
  | 'Pending'
  | 'Assigned'
  | 'Picked Up'
  | 'In Transit'
  | 'Delivered'
  | 'Delayed'
  | 'Cancelled';

export interface IDeliveryLocation {
  villageOrCity?: string;
  cityOrDistrict?: string;
  district?: string;
  state?: string;
  pincode?: string;
}

export interface IDelivery extends Document {
  orderId: string;
  pickupLocation: IDeliveryLocation;
  deliveryLocation: IDeliveryLocation;
  driverName?: string;
  driverContact?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  vehicleCapacity?: string;
  status: DeliveryStatus;
  currentLocation?: string;
  estimatedDelivery?: Date | string;
  actualDelivery?: Date | string;
  route?: {
    origin?: string;
    destination?: string;
    totalDistanceKm?: number;
    weatherRiskLevel?: string;
    temperatureC?: number;
    humidityPercent?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const DeliverySchema = new Schema<IDelivery>(
  {
    orderId: { type: String, required: true, index: true },
    pickupLocation: {
      villageOrCity: String,
      cityOrDistrict: String,
      district: String,
      state: String,
      pincode: String,
    },
    deliveryLocation: {
      villageOrCity: String,
      cityOrDistrict: String,
      district: String,
      state: String,
      pincode: String,
    },
    driverName: { type: String, trim: true },
    driverContact: { type: String, trim: true },
    vehicleNumber: { type: String, trim: true },
    vehicleType: { type: String, default: 'Insulated Container Truck' },
    vehicleCapacity: { type: String, default: '10 MT' },
    status: {
      type: String,
      enum: [
        'PENDING',
        'ASSIGNED',
        'PICKED_UP',
        'IN_TRANSIT',
        'DELIVERED',
        'DELAYED',
        'CANCELLED',
        'Pending',
        'Assigned',
        'Picked Up',
        'In Transit',
        'Delivered',
        'Delayed',
        'Cancelled',
      ],
      default: 'PENDING',
      index: true,
    },
    currentLocation: String,
    estimatedDelivery: Schema.Types.Mixed,
    actualDelivery: Schema.Types.Mixed,
    route: {
      origin: String,
      destination: String,
      totalDistanceKm: Number,
      weatherRiskLevel: String,
      temperatureC: Number,
      humidityPercent: Number,
    },
  },
  { timestamps: true }
);

DeliverySchema.index({ orderId: 1 });
DeliverySchema.index({ status: 1 });

export const Delivery = mongoose.models.Delivery || mongoose.model<IDelivery>('Delivery', DeliverySchema);
export default Delivery;
