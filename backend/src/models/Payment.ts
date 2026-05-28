import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  customerId: mongoose.Types.ObjectId;
  month: number; // 0-11
  year: number;
  amountPaid: number;
  paymentDate: Date;
  notes?: string;
}

const PaymentSchema: Schema = new Schema({
  customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
  month: { type: Number, required: true, min: 0, max: 11 },
  year: { type: Number, required: true },
  amountPaid: { type: Number, required: true, min: 0 },
  paymentDate: { type: Date, default: Date.now },
  notes: { type: String, trim: true }
});

export default mongoose.model<IPayment>('Payment', PaymentSchema);
