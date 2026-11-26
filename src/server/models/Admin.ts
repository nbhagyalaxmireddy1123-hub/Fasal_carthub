import mongoose, { Schema, Document } from 'mongoose';

export type AdminRole = 'SUPER_ADMIN' | 'OPERATIONS' | 'QUALITY_INSPECTOR' | 'FINANCE' | 'SUPPORT';

export interface IAdmin extends Document {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  adminRole: AdminRole;
  department: string;
  permissions: string[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    adminRole: {
      type: String,
      enum: ['SUPER_ADMIN', 'OPERATIONS', 'QUALITY_INSPECTOR', 'FINANCE', 'SUPPORT', 'super_admin', 'admin'],
      default: 'SUPER_ADMIN',
    },
    department: { type: String, default: 'Platform Operations & Mandi Liaison' },
    permissions: {
      type: [String],
      default: [
        'MANAGE_USERS',
        'VERIFY_FPOS',
        'VERIFY_FARMERS',
        'VIEW_ALL_ORDERS',
        'RESOLVE_DISPUTES',
        'MANAGE_PRICING',
        'VIEW_ANALYTICS',
      ],
    },
    isActive: { type: Boolean, default: true },
    lastLogin: Date,
  },
  { timestamps: true }
);

AdminSchema.index({ email: 1 });
AdminSchema.index({ userId: 1 });

export const Admin = mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);
export default Admin;
