import mongoose, { Schema, Document, Model } from "mongoose";

// One suggested "these two item titles look like the same product" pair.
// Nothing in the purchase orders changes until an ADMIN approves a suggestion.
//   titleA = the canonical candidate (the one with more purchase orders)
//   titleB = the variant that would merge into it
export interface IDuplicateSuggestion extends Document {
  titleA: string;
  titleB: string;
  similarity: number; // 0..1 (shown as a %)
  countA: number; // how many POs use titleA
  countB: number; // how many POs use titleB
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

const DuplicateSuggestionSchema = new Schema<IDuplicateSuggestion>(
  {
    titleA: { type: String, required: true },
    titleB: { type: String, required: true },
    similarity: { type: Number, required: true },
    countA: { type: Number, default: 0 },
    countB: { type: Number, default: 0 },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  },
  { timestamps: true }
);

// One suggestion per unordered title pair.
DuplicateSuggestionSchema.index({ titleA: 1, titleB: 1 }, { unique: true });
DuplicateSuggestionSchema.index({ status: 1, similarity: -1 });

const DuplicateSuggestion: Model<IDuplicateSuggestion> =
  mongoose.models.DuplicateSuggestion ||
  mongoose.model<IDuplicateSuggestion>("DuplicateSuggestion", DuplicateSuggestionSchema);

export default DuplicateSuggestion;
