import mongoose, { Schema, Document, Model } from "mongoose";

export type EmailFrequency = "WEEKLY" | "TWICE_MONTHLY" | "MONTHLY";

export interface IEmailRecipient extends Document {
  name: string;
  email: string;
  frequency: EmailFrequency;
  isActive: boolean;
  department?: string;
  lastSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EmailRecipientSchema = new Schema<IEmailRecipient>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    frequency: {
      type: String,
      enum: ["WEEKLY", "TWICE_MONTHLY", "MONTHLY"],
      default: "TWICE_MONTHLY",
      required: true,
    },
    isActive: { type: Boolean, default: true },
    department: { type: String, default: "" },
    lastSentAt: { type: Date },
  },
  { timestamps: true }
);

EmailRecipientSchema.index({ frequency: 1, isActive: 1 });
EmailRecipientSchema.index({ email: 1 });

const EmailRecipient: Model<IEmailRecipient> =
  mongoose.models.EmailRecipient ||
  mongoose.model<IEmailRecipient>("EmailRecipient", EmailRecipientSchema);

export default EmailRecipient;
