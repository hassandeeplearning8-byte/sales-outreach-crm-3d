import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { salesStore } from "@/lib/salesStore";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    try {
      await connectDB();
      const products = await Product.find({ active: true }).sort({ createdAt: 1 });
      if (products.length > 0) {
        return NextResponse.json({ success: true, count: products.length, data: products });
      }
      const fallback = salesStore.getProducts();
      return NextResponse.json({ success: true, count: fallback.length, data: fallback });
    } catch {
      const fallback = salesStore.getProducts();
      return NextResponse.json({ success: true, count: fallback.length, data: fallback });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const body = await req.json();

    // 1. Add Battlecard to an existing product
    if (body.action === "ADD_BATTLECARD") {
      if (!body.objection || !body.rebuttal) {
        return NextResponse.json(
          { success: false, error: "Objection and rebuttal script are required." },
          { status: 400 }
        );
      }

      const newCard = {
        objection: body.objection.trim(),
        rebuttal: body.rebuttal.trim(),
        keyAngle: (body.keyAngle || "Value Reframe").trim(),
      };

      try {
        await connectDB();
        let targetProduct;
        if (body.productId) {
          targetProduct = await Product.findById(body.productId);
        }
        if (!targetProduct && body.productName) {
          targetProduct = await Product.findOne({ name: body.productName });
        }
        if (!targetProduct) {
          targetProduct = await Product.findOne();
        }

        if (targetProduct) {
          targetProduct.battlecards.push(newCard);
          await targetProduct.save();
          return NextResponse.json({ success: true, data: targetProduct });
        }
      } catch {
        // Fallback store
        const products = salesStore.getProducts();
        const target = body.productId
          ? salesStore.getProductById(body.productId)
          : products[0];
        if (target && target._id) {
          salesStore.addBattlecard(target._id, newCard);
          return NextResponse.json({ success: true, data: target });
        }
      }

      return NextResponse.json({ success: false, error: "No product found to attach battlecard." }, { status: 404 });
    }

    // 2. Create New Product
    if (!body.name || !body.tagline) {
      return NextResponse.json(
        { success: false, error: "Product name and tagline are required." },
        { status: 400 }
      );
    }

    const keyFeatures = Array.isArray(body.keyFeatures)
      ? body.keyFeatures
      : typeof body.keyFeatures === "string"
      ? body.keyFeatures.split("\n").map((s: string) => s.trim()).filter(Boolean)
      : [];

    const valuePropositions = Array.isArray(body.valuePropositions)
      ? body.valuePropositions
      : typeof body.valuePropositions === "string"
      ? body.valuePropositions.split("\n").map((s: string) => s.trim()).filter(Boolean)
      : [];

    const targetIcp = Array.isArray(body.targetIcp)
      ? body.targetIcp
      : typeof body.targetIcp === "string"
      ? body.targetIcp.split("\n").map((s: string) => s.trim()).filter(Boolean)
      : [];

    const pricingTiers = {
      starter: body.pricingTiers?.starter || "$499 / mo",
      growth: body.pricingTiers?.growth || "$1,299 / mo",
      enterprise: body.pricingTiers?.enterprise || "Custom Quote",
    };

    const newProductData = {
      name: body.name.trim(),
      tagline: body.tagline.trim(),
      category: body.category || "Enterprise AI & Automation",
      description: body.description || body.tagline,
      keyFeatures: keyFeatures.length > 0 ? keyFeatures : ["Automated Outbound Intelligence", "CRM & Pipeline Integration"],
      valuePropositions: valuePropositions.length > 0 ? valuePropositions : ["Accelerates sales velocity by 5x", "Reduces manual prospect research time by 80%"],
      targetIcp: targetIcp.length > 0 ? targetIcp : ["Mid-market B2B Tech Companies", "Outbound Sales Development Teams"],
      pricingTiers,
      pitchDeckSlides: [
        {
          title: body.name.trim(),
          subtitle: body.tagline.trim(),
          bullets: keyFeatures.slice(0, 4),
          badge: "Overview",
        },
      ],
      battlecards: [],
      active: true,
    };

    try {
      await connectDB();
      const product = await Product.create(newProductData);
      return NextResponse.json({ success: true, data: product });
    } catch {
      const fallbackProduct = salesStore.addProduct(newProductData);
      return NextResponse.json({ success: true, data: fallbackProduct });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Product ID required" }, { status: 400 });
    }

    try {
      await connectDB();
      await Product.findByIdAndUpdate(id, { active: false });
      return NextResponse.json({ success: true });
    } catch {
      salesStore.deleteProduct(id);
      return NextResponse.json({ success: true });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
