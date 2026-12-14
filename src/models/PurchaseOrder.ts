import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPurchaseOrder extends Document {
  transactionId: string;
  date: Date;
  supplier: string;
  supplierCategory: string;
  category: string;
  unitTitle: string;
  project: string;
  quantity: number;
  rate: number;
  amount: number;
  itemId?: string;
  itemTitle?: string;
  itemKey?: string;
  notes?: string;
  currency?: string;
  createdById?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PurchaseOrderSchema = new Schema<IPurchaseOrder>(
  {
    // NOTE: transactionId is the PO number — it is NOT unique per row.
    // A single PO commonly has multiple line items that all share the
    // same Transaction ID, so no `unique` constraint here.
    transactionId: { type: String, required: true },
    date: { type: Date, default: Date.now },
    supplier: { type: String, required: true },
    supplierCategory: { type: String, default: "" },
    category: { type: String, required: true },
    unitTitle: { type: String, default: "NOS" },
    project: { type: String, required: true },
    quantity: { type: Number, required: true },
    rate: { type: Number, required: true },
    amount: { type: Number, required: true },
    itemId: { type: String },
    itemTitle: { type: String },
    itemKey: { type: String },
    notes: { type: String },
    currency: { type: String, default: "PKR" },
    createdById: { type: String },
  },
  { timestamps: true }
);

PurchaseOrderSchema.index({ transactionId: 1 });
PurchaseOrderSchema.index({ category: 1 });
PurchaseOrderSchema.index({ project: 1 });
PurchaseOrderSchema.index({ supplier: 1 });
PurchaseOrderSchema.index({ date: -1 });
PurchaseOrderSchema.index({ itemTitle: 1 });

const PurchaseOrder: Model<IPurchaseOrder> =
  mongoose.models.PurchaseOrder ||
  mongoose.model<IPurchaseOrder>("PurchaseOrder", PurchaseOrderSchema);

export default PurchaseOrder;
