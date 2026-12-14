import mongoose, { Schema, Document, Model } from "mongoose";

export interface IQuotation {
  supplierName: string;
  rate: number;
  quantity: number;
  totalAmount: number;
  isWinner: boolean;
  notes?: string;
}

export interface IQuotationComparison extends Document {
  itemName: string;
  category: string;
  notes?: string;
  quotations: IQuotation[];
  historicalAvgRate?: number;
  createdById?: string;
  savedAt: Date;
  createdAt: Date;
}

const QuotationSchema = new Schema<IQuotation>({
  supplierName: { type: String, required: true },
  rate: { type: Number, required: true },
  quantity: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  isWinner: { type: Boolean, default: false },
  notes: { type: String },
});

const QuotationComparisonSchema = new Schema<IQuotationComparison>(
  {
    itemName: { type: String, required: true },
    category: { type: String, required: true },
    notes: { type: String },
    quotations: [QuotationSchema],
    historicalAvgRate: { type: Number },
    createdById: { type: String },
    savedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const QuotationComparison: Model<IQuotationComparison> =
  mongoose.models.QuotationComparison ||
  mongoose.model<IQuotationComparison>(
    "QuotationComparison",
    QuotationComparisonSchema
  );

export default QuotationComparison;
