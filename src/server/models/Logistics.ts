import mongoose, { Schema, Document } from 'mongoose';

export type LogisticsStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'DELAYED'
  | 'CANCELLED';

export interface ILogistics extends Document {
  orderId: string;
  pickupLocation: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  deliveryLocation: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  vehicle: {
    number?: string;
    type?: string;
    capacity?: string;
  };
  driver: {
    name?: string;
    contact?: string;
  };
  driverContact?: string;
  status: LogisticsStatus;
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

const LogisticsSchema = new Schema<ILogistics>(
  {
    orderId: { type: String, required: true, index: true },
    pickupLocation: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    deliveryLocation: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    vehicle: {
      number: String,
      type: String,
      capacity: String,
    },
    driver: {
      name: String,
      contact: String,
    },
    driverContact: String,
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
        'Picked Up',
        'In Transit',
        'Delivered',
      ],
      default: 'PENDING',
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

LogisticsSchema.index({ orderId: 1 });

export const Logistics = mongoose.models.Logistics || mongoose.model<ILogistics>('Logistics', LogisticsSchema);
