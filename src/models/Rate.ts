import mongoose, { Schema, Document } from 'mongoose';


export interface IRate extends Document {
source: string; // e.g., 'Binance'
pair: string; // e.g., 'USDT/KES'
rate: number;
margin: number; // Business markup
effectiveRate: number; // rate + margin
updatedAt: Date;
}


const RateSchema = new Schema<IRate>({
source: { type: String, default: 'Binance' },
pair: { type: String, default: 'USDT/KES' },
rate: { type: Number, required: true },
margin: { type: Number, default: 0 },
effectiveRate: { type: Number, required: true },
updatedAt: { type: Date, default: Date.now }
});


export default mongoose.models.Rate || mongoose.model<IRate>('Rate', RateSchema);