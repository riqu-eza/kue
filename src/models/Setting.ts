import mongoose, { Schema, Document } from 'mongoose';


export interface ISetting extends Document {
exchangeRate: number;
feePercent: number;
mpesaTill: string;
usdtWallet: string;
updatedAt: Date;
}


const SettingSchema = new Schema<ISetting>({
exchangeRate: Number,
feePercent: Number,
mpesaTill: String,
usdtWallet: String,
updatedAt: { type: Date, default: Date.now }
});


export default mongoose.models.Setting || mongoose.model<ISetting>('Setting', SettingSchema);