import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'FARMER' | 'FPO' | 'BUYER' | 'ADMIN';

export interface IUser extends Document {
  name: string;
  email?: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  location?: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  profileImage?: string;
  isActive: boolean;
  verified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['FARMER', 'FPO', 'BUYER', 'ADMIN', 'farmer', 'fpo', 'buyer', 'admin'],
      default: 'FARMER',
    },
    location: {
      villageOrCity: String,
      district: String,
      state: String,
      pincode: String,
    },
    profileImage: String,
    isActive: { type: Boolean, default: true },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

UserSchema.index({ phone: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });

export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
