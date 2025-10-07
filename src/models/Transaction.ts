import mongoose, { Schema, Document } from 'mongoose';


export interface ITransaction extends Document {
userId: mongoose.Types.ObjectId | string;
type: 'KSH_TO_USDT' | 'USDT_TO_KSH';
amountKSH: number;
amountUSDT: number;
rate: number;
feePercent: number;
feeAmount: number;
status: 'pending' | 'ksh_received' | 'usdt_sent' | 'completed' | 'failed';
mpesaRef?: string;
txHash?: string;
network?: 'TRC20' | 'ERC20' | 'BEP20';
walletAddress?: string;
createdAt: Date;
}


const TransactionSchema = new Schema<ITransaction>({
userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
type: { type: String, enum: ['KSH_TO_USDT', 'USDT_TO_KSH'], required: true },
amountKSH: Number,
amountUSDT: Number,
rate: Number,
feePercent: Number,
feeAmount: Number,
status: {
type: String,
enum: ['pending', 'ksh_received', 'usdt_sent', 'completed', 'failed'],
default: 'pending'
},
mpesaRef: String,
txHash: String,
network: { type: String, enum: ['TRC20', 'ERC20', 'BEP20'] },
walletAddress: String,
createdAt: { type: Date, default: Date.now }
});


export default mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);