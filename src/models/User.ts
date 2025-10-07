import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone: string;
  walletAddress?: string;
  kyc: {
    status: "pending" | "verified" | "rejected";
    idFront?: string;
    idBack?: string;
    selfie?: string;
  };
  role: "user" | "admin";
  limits: {
    daily: number;
    monthly: number;
  };
  createdAt: Date;
  verified: boolean;
  verificationCode?: string;
  verificationExpires?: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: false },
  walletAddress: { type: String, required: false },
  kyc: {
    status: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    idFront: String,
    idBack: String,
    selfie: String,
  },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  limits: {
    daily: { type: Number, default: 100000 },
    monthly: { type: Number, default: 1000000 },
  },
  createdAt: { type: Date, default: Date.now },
  verified: { type: Boolean, default: false },
  verificationCode: { type: String },
  verificationExpires: { type: Date },
});

export default mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);
