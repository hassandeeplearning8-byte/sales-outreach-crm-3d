import { NextRequest, NextResponse } from "next/server";
import { enrichClientFromLinkedIn } from "@/lib/salesAiEnricher";
import { Product } from "@/models/Product";
import { connectDB } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.companyName && !body.domain) {
      return NextResponse.json(
        { success: false, error: "Company name or domain is required" },
        { status: 400 }
      );
    }

    const products = await Product.find({ active: true }).select("name");
    const productNames = products.map((p) => p.name);

    const enrichment = await enrichClientFromLinkedIn({
      companyName: body.companyName || "Target Company",
      domain: body.domain || "company.com",
      contactName: body.contactName || "Decision Maker",
      contactTitle: body.contactTitle || "Head of Department",
      industry: body.industry,
      rawLinkedinNotes: body.rawLinkedinNotes || "",
      availableProducts: productNames,
    });

    return NextResponse.json({ success: true, data: enrichment });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
