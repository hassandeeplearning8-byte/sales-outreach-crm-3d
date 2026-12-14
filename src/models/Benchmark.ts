import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBenchmark extends Document {
  category: string;
  lowPrice: number;
  highPrice: number;
  avgPrice: number;
  sampleSize: number;
  updatedAt: Date;
}

const BenchmarkSchema = new Schema<IBenchmark>(
  {
    category: { type: String, required: true, unique: true },
    lowPrice: { type: Number, required: true },
    highPrice: { type: Number, required: true },
    avgPrice: { type: Number, required: true },
    sampleSize: { type: Number, required: true },
  },
  { timestamps: true }
);

const Benchmark: Model<IBenchmark> =
  mongoose.models.Benchmark ||
  mongoose.model<IBenchmark>("Benchmark", BenchmarkSchema);

export default Benchmark;
