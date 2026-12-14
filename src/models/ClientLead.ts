import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClientLead extends Document {
  companyName: string;
  domain: string;
  linkedinCompanyUrl?: string;
  industry?: string;
  companySize?: string;
  location?: string;
  contactName: string;
  contactTitle?: string;
  contactLinkedin?: string;
  contactEmail?: string;
  contactPhone?: string;
  rawLinkedinNotes?: string;
  aiSummary?: string;
  painPoints: string[];
  recommendedProductId?: string;
  recommendedAngle?: string;
  suggestedConnectionNote?: string;
  suggestedInMail?: string;
  suggestedEmail?: string;
  status: "UNASSIGNED" | "RESEARCHED" | "OUTREACH_SENT" | "MEETING_BOOKED" | "DEMO_HELD" | "QUALIFIED" | "CLOSED_WON" | "CLOSED_LOST";
  assignedIntern: string;
  dealValue?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ClientLeadSchema = new Schema<IClientLead>(
  {
    companyName: { type: String, required: true, trim: true },
    domain: { type: String, required: true, trim: true },
    linkedinCompanyUrl: { type: String, default: "" },
    industry: { type: String, default: "Technology & Services" },
    companySize: { type: String, default: "50-200" },
    location: { type: String, default: "Global" },
    contactName: { type: String, required: true, trim: true },
    contactTitle: { type: String, default: "Decision Maker" },
    contactLinkedin: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    contactPhone: { type: String, default: "" },
    rawLinkedinNotes: { type: String, default: "" },
    aiSummary: { type: String, default: "" },
    painPoints: { type: [String], default: [] },
    recommendedProductId: { type: String, default: "" },
    recommendedAngle: { type: String, default: "" },
    suggestedConnectionNote: { type: String, default: "" },
    suggestedInMail: { type: String, default: "" },
    suggestedEmail: { type: String, default: "" },
    status: {
      type: String,
      enum: ["UNASSIGNED", "RESEARCHED", "OUTREACH_SENT", "MEETING_BOOKED", "DEMO_HELD", "QUALIFIED", "CLOSED_WON", "CLOSED_LOST"],
      default: "UNASSIGNED",
    },
    assignedIntern: { type: String, default: "Sales Intern" },
    dealValue: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

ClientLeadSchema.index({ companyName: "text", domain: "text", contactName: "text" });

export const ClientLead: Model<IClientLead> =
  mongoose.models.ClientLead || mongoose.model<IClientLead>("ClientLead", ClientLeadSchema);
