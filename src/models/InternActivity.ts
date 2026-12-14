import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInternActivity extends Document {
  internUsername: string;
  internName: string;
  action: "LEAD_CREATED" | "AI_ENRICHED" | "OUTREACH_SENT" | "MEETING_BOOKED" | "MEETING_COMPLETED";
  companyName: string;
  details: string;
  createdAt: Date;
}

const InternActivitySchema = new Schema<IInternActivity>(
  {
    internUsername: { type: String, default: "sales.intern" },
    internName: { type: String, default: "Sales Intern" },
    action: {
      type: String,
      enum: ["LEAD_CREATED", "AI_ENRICHED", "OUTREACH_SENT", "MEETING_BOOKED", "MEETING_COMPLETED"],
      required: true,
    },
    companyName: { type: String, required: true },
    details: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

InternActivitySchema.index({ createdAt: -1 });

export const InternActivity: Model<IInternActivity> =
  mongoose.models.InternActivity || mongoose.model<IInternActivity>("InternActivity", InternActivitySchema);
