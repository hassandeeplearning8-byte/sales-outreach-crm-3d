import mongoose, { Schema, Document, Model } from "mongoose";

// Audit + undo record for an approved merge. When an admin approves a
// suggestion, every affected PO row's previous itemKey is saved here first,
// so the merge can be reverted exactly (one click) later.
export interface IMergeLog extends Document {
  suggestionId: string;
  fromTitle: string; // the variant whose rows were remapped (titleB)
  toTitle: string; // the canonical it merged into (titleA)
  canonicalKey: string; // the itemKey all affected rows were set to
  affected: { id: string; prevKey: string; prevTitle: string }[]; // per-row backup of the old itemKey + itemTitle
  reverted: boolean;
  createdAt: Date;
}

const MergeLogSchema = new Schema<IMergeLog>(
  {
    suggestionId: { type: String, required: true },
    fromTitle: { type: String, required: true },
    toTitle: { type: String, required: true },
    canonicalKey: { type: String, required: true },
    affected: [{ id: String, prevKey: String, prevTitle: String }],
    reverted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const MergeLog: Model<IMergeLog> =
  mongoose.models.MergeLog || mongoose.model<IMergeLog>("MergeLog", MergeLogSchema);

export default MergeLog;
