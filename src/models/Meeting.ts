import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMeeting extends Document {
  clientLeadId?: mongoose.Types.ObjectId | string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactTitle?: string;
  title: string;
  meetingType: "DISCOVERY_CALL" | "PRODUCT_DEMO" | "TECHNICAL_DEEP_DIVE" | "PROPOSAL_REVIEW";
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  hostName: string;
  hostRole: string;
  meetingLink: string;
  agenda?: string;
  prepBrief?: {
    painPoints?: string[];
    pitchAngle?: string;
    recommendedProduct?: string;
    talkingPoints?: string[];
  };
  status: "SCHEDULED" | "COMPLETED" | "RESCHEDULED" | "NO_SHOW" | "CANCELLED";
  meetingNotes?: string;
  outcome?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MeetingSchema = new Schema<IMeeting>(
  {
    clientLeadId: { type: Schema.Types.Mixed, ref: "ClientLead", required: false },
    companyName: { type: String, required: true },
    contactName: { type: String, required: true },
    contactEmail: { type: String, default: "" },
    contactTitle: { type: String, default: "" },
    title: { type: String, required: true },
    meetingType: {
      type: String,
      enum: ["DISCOVERY_CALL", "PRODUCT_DEMO", "TECHNICAL_DEEP_DIVE", "PROPOSAL_REVIEW"],
      default: "DISCOVERY_CALL",
    },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    durationMinutes: { type: Number, default: 30 },
    hostName: { type: String, default: "Senior Account Executive" },
    hostRole: { type: String, default: "Account Executive" },
    meetingLink: { type: String, default: "https://meet.google.com/new" },
    agenda: { type: String, default: "" },
    prepBrief: {
      painPoints: { type: [String], default: [] },
      pitchAngle: { type: String, default: "" },
      recommendedProduct: { type: String, default: "" },
      talkingPoints: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: ["SCHEDULED", "COMPLETED", "RESCHEDULED", "NO_SHOW", "CANCELLED"],
      default: "SCHEDULED",
    },
    meetingNotes: { type: String, default: "" },
    outcome: { type: String, default: "" },
  },
  { timestamps: true }
);

MeetingSchema.index({ date: 1, startTime: 1, companyName: 1 });

export const Meeting: Model<IMeeting> =
  mongoose.models.Meeting || mongoose.model<IMeeting>("Meeting", MeetingSchema);
