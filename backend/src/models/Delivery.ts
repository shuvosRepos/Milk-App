import mongoose, { Schema, Document } from 'mongoose';

export interface IDelivery extends Document {
  customerId: mongoose.Types.ObjectId;
  date: string; // Format: YYYY-MM-DD
  quantity: number; // in Litres
  status: 'delivered' | 'skipped';
  notes?: string;
  createdAt: Date;
}

const DeliverySchema: Schema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  date: { type: String, required: true }, // Format: 'YYYY-MM-DD'
  quantity: { type: Number, required: true, default: 0, min: 0 },
  status: { type: String, enum: ['delivered', 'skipped'], default: 'delivered', required: true },
  notes: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now }
});

// Ensure a single delivery record per customer per day
DeliverySchema.index({ customerId: 1, date: 1 }, { unique: true });

export default mongoose.model<IDelivery>('Delivery', DeliverySchema);
