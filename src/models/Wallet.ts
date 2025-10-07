import mongoose, { Schema, Document } from 'mongoose';


export interface IWallet extends Document {
network: 'TRC20' | 'ERC20' | 'BEP20';
address: string;
balance: number;
type: 'hot' | 'cold';
lastSynced: Date;
}


const WalletSchema = new Schema<IWallet>({
network: { type: String, required: true },
address: { type: String, required: true },
balance: { type: Number, default: 0 },
type: { type: String, enum: ['hot', 'cold'], default: 'hot' },
lastSynced: { type: Date, default: Date.now }
});


export default mongoose.models.Wallet || mongoose.model<IWallet>('Wallet', WalletSchema);