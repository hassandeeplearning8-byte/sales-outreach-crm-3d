import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPitchDeckSlide {
  title: string;
  subtitle: string;
  bullets: string[];
  statHighlight?: string;
  badge?: string;
}

export interface IBattlecard {
  objection: string;
  rebuttal: string;
  keyAngle: string;
}

export interface IProduct extends Document {
  name: string;
  tagline: string;
  category: string;
  description: string;
  keyFeatures: string[];
  valuePropositions: string[];
  targetIcp: string[];
  pricingTiers: {
    starter: string;
    growth: string;
    enterprise: string;
  };
  pitchDeckSlides: IPitchDeckSlide[];
  battlecards: IBattlecard[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PitchDeckSlideSchema = new Schema<IPitchDeckSlide>(
  {
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    bullets: { type: [String], default: [] },
    statHighlight: { type: String, default: "" },
    badge: { type: String, default: "" },
  },
  { _id: false }
);

const BattlecardSchema = new Schema<IBattlecard>(
  {
    objection: { type: String, required: true },
    rebuttal: { type: String, required: true },
    keyAngle: { type: String, default: "" },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    tagline: { type: String, required: true },
    category: { type: String, default: "Enterprise AI & Automation" },
    description: { type: String, default: "" },
    keyFeatures: { type: [String], default: [] },
    valuePropositions: { type: [String], default: [] },
    targetIcp: { type: [String], default: [] },
    pricingTiers: {
      starter: { type: String, default: "$999 / mo" },
      growth: { type: String, default: "$2,499 / mo" },
      enterprise: { type: String, default: "Custom Quote" },
    },
    pitchDeckSlides: { type: [PitchDeckSlideSchema], default: [] },
    battlecards: { type: [BattlecardSchema], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
