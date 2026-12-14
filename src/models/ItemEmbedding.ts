import mongoose, { Schema, Document, Model } from "mongoose";

// Cache of Gemini embeddings keyed by the exact item title, so a re-scan
// doesn't re-call (and re-pay) the embedding API for titles we've already seen.
export interface IItemEmbedding extends Document {
  title: string;
  vector: number[];
  embedModel: string;
  createdAt: Date;
}

const ItemEmbeddingSchema = new Schema<IItemEmbedding>(
  {
    title: { type: String, required: true, unique: true },
    vector: { type: [Number], required: true },
    embedModel: { type: String, required: true },
  },
  { timestamps: true }
);

const ItemEmbedding: Model<IItemEmbedding> =
  mongoose.models.ItemEmbedding ||
  mongoose.model<IItemEmbedding>("ItemEmbedding", ItemEmbeddingSchema);

export default ItemEmbedding;
