import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBenchmarkAlert extends Document {
  poId: string;
  transactionId: string;
  supplier: string;
  project: string;
  alertType: "HIGH" | "LOW";
  category: string;
  rate: number;
  benchmarkRef: number;
  notes?: string;
  reviewed: boolean;
  reviewedAt?: Date;
  reviewedById?: string;
  createdAt: Date;
}

const BenchmarkAlertSchema = new Schema<IBenchmarkAlert>(
  {
    poId: { type: String, required: true },
    transactionId: { type: String, required: true },
    supplier: { type: String, required: true },
    project: { type: String, required: true },
    alertType: { type: String, enum: ["HIGH", "LOW"], required: true },
    category: { type: String, required: true },
    rate: { type: Number, required: true },
    benchmarkRef: { type: Number, required: true },
    notes: { type: String },
    reviewed: { type: Boolean, default: false },
    reviewedAt: { type: Date },
    reviewedById: { type: String },
  },
  { timestamps: true }
);

const BenchmarkAlert: Model<IBenchmarkAlert> =
  mongoose.models.BenchmarkAlert ||
  mongoose.model<IBenchmarkAlert>("BenchmarkAlert", BenchmarkAlertSchema);

export default BenchmarkAlert;
