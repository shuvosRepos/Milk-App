import mongoose, { Schema, Document } from 'mongoose';

export interface ICustomer extends Document {
  name: string;
  phone?: string;
  address?: string;
  defaultQuantity: number;
  pricePerLitre: number;
  isActive: boolean;
  createdAt: Date;
}

const CustomerSchema: Schema = new Schema({
  name: { type: String, required: true, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  defaultQuantity: { type: Number, required: true, default: 1.0, min: 0 },
  pricePerLitre: { type: Number, required: true, default: 60.0, min: 0 },
  isActive: { type: Boolean, required: true, default: true },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<ICustomer>('Customer', CustomerSchema);
