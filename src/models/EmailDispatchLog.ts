import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEmailDispatchLog extends Document {
  triggeredBy: "CRON" | "MANUAL_TEST" | "ADMIN";
  frequencyTriggered?: string;
  status: "SUCCESS" | "FAILED" | "PARTIAL";
  recipientCount: number;
  recipients: Array<{
    email: string;
    name: string;
    status: "SENT" | "FAILED";
    error?: string;
  }>;
  summary: string;
  errorMessage?: string;
  createdAt: Date;
}

const EmailDispatchLogSchema = new Schema<IEmailDispatchLog>(
  {
    triggeredBy: {
      type: String,
      enum: ["CRON", "MANUAL_TEST", "ADMIN"],
      default: "CRON",
    },
    frequencyTriggered: { type: String, default: "ALL" },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED", "PARTIAL"],
      required: true,
    },
    recipientCount: { type: Number, default: 0 },
    recipients: [
      {
        email: { type: String, required: true },
        name: { type: String, default: "" },
        status: { type: String, enum: ["SENT", "FAILED"], required: true },
        error: { type: String },
      },
    ],
    summary: { type: String, default: "" },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

EmailDispatchLogSchema.index({ createdAt: -1 });

const EmailDispatchLog: Model<IEmailDispatchLog> =
  mongoose.models.EmailDispatchLog ||
  mongoose.model<IEmailDispatchLog>("EmailDispatchLog", EmailDispatchLogSchema);

export default EmailDispatchLog;
