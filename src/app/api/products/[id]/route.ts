import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { salesStore } from "@/lib/salesStore";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    try {
      await connectDB();
      const product = await Product.findById(id);
      if (product) {
        return NextResponse.json({ success: true, data: product });
      }
      const fallback = salesStore.getProducts().find((p) => p._id === id);
      if (fallback) {
        return NextResponse.json({ success: true, data: fallback });
      }
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    } catch {
      const fallback = salesStore.getProducts().find((p) => p._id === id);
      if (fallback) {
        return NextResponse.json({ success: true, data: fallback });
      }
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
