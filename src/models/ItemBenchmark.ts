import mongoose, { Schema, Document, Model } from "mongoose";

export interface IItemBenchmark extends Document {
  itemTitle: string;
  category: string;
  lowPrice: number;
  highPrice: number;
  avgPrice: number;
  sampleSize: number;
  updatedAt: Date;
}

const ItemBenchmarkSchema = new Schema<IItemBenchmark>(
  {
    itemTitle: { type: String, required: true },
    category: { type: String, required: true },
    lowPrice: { type: Number, required: true },
    highPrice: { type: Number, required: true },
    avgPrice: { type: Number, required: true },
    sampleSize: { type: Number, required: true },
  },
  { timestamps: true }
);

ItemBenchmarkSchema.index({ itemTitle: 1, category: 1 }, { unique: true });

const ItemBenchmark: Model<IItemBenchmark> =
  mongoose.models.ItemBenchmark ||
  mongoose.model<IItemBenchmark>("ItemBenchmark", ItemBenchmarkSchema);

export default ItemBenchmark;
