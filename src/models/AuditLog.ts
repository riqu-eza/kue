import mongoose, { Schema, Document } from 'mongoose';


export interface IAuditLog extends Document {
actor: string; // admin email or system id
action: string;
details: string;
ip: string;
createdAt: Date;
}


const AuditLogSchema = new Schema<IAuditLog>({
actor: { type: String, required: true },
action: { type: String, required: true },
details: String,
ip: String,
createdAt: { type: Date, default: Date.now }
});


export default mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);