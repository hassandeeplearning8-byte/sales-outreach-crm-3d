import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { ClientLead } from "@/models/ClientLead";
import { InternActivity } from "@/models/InternActivity";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin role required for batch lead distribution." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { mode, count, leadIds, targetIntern, targetStage = "RESEARCHED" } = body;

    if (mode !== "delete" && !targetIntern) {
      return NextResponse.json(
        { success: false, error: "Target intern is required." },
        { status: 400 }
      );
    }

    await connectDB();

    let modifiedCount = 0;

    if (mode === "count") {
      const numToAssign = Math.max(1, parseInt(String(count), 10) || 10);

      // Find top N unassigned leads
      const unassignedLeads = await ClientLead.find({
        $or: [{ assignedIntern: "Unassigned" }, { status: "UNASSIGNED" }],
      })
        .sort({ createdAt: -1 })
        .limit(numToAssign)
        .select("_id companyName");

      if (unassignedLeads.length === 0) {
        return NextResponse.json(
          { success: false, error: "No unassigned leads available in pool to distribute." },
          { status: 400 }
        );
      }

      const ids = unassignedLeads.map((l) => l._id);

      const res = await ClientLead.updateMany(
        { _id: { $in: ids } },
        {
          $set: {
            assignedIntern: targetIntern,
            status: targetStage,
            updatedAt: new Date(),
          },
        }
      );

      modifiedCount = res.modifiedCount;

      try {
        await InternActivity.create({
          internUsername: session.username || "admin",
          internName: "Admin Executive",
          action: "LEAD_CREATED",
          companyName: `${modifiedCount} Accounts`,
          details: `Admin batch allocated ${modifiedCount} leads to @${targetIntern}`,
        });
      } catch {
        // Non-fatal
      }
    } else if (mode === "ids") {
      if (!Array.isArray(leadIds) || leadIds.length === 0) {
        return NextResponse.json(
          { success: false, error: "No lead IDs provided for batch assignment." },
          { status: 400 }
        );
      }

      const objectIds = leadIds
        .map((id: string) => {
          try {
            return new mongoose.Types.ObjectId(id);
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      const updatePayload: Record<string, any> = {
        assignedIntern: targetIntern,
        updatedAt: new Date(),
      };
      if (targetStage) {
        updatePayload.status = targetStage;
      }

      const res = await ClientLead.updateMany(
        { _id: { $in: objectIds } },
        { $set: updatePayload }
      );

      modifiedCount = res.modifiedCount;

      try {
        await InternActivity.create({
          internUsername: session.username || "admin",
          internName: "Admin Executive",
          action: "LEAD_CREATED",
          companyName: `${modifiedCount} Accounts`,
          details: `Admin batch reassigned ${modifiedCount} selected leads to @${targetIntern}`,
        });
      } catch {
        // Non-fatal
      }
    } else if (mode === "delete") {
      if (!Array.isArray(leadIds) || leadIds.length === 0) {
        return NextResponse.json(
          { success: false, error: "No lead IDs provided for batch deletion." },
          { status: 400 }
        );
      }

      const objectIds = leadIds
        .map((id: string) => {
          try {
            return new mongoose.Types.ObjectId(id);
          } catch {
            return null;
          }
        })
        .filter(Boolean);

      const res = await ClientLead.deleteMany({ _id: { $in: objectIds } });
      modifiedCount = res.deletedCount;
    } else {
      return NextResponse.json(
        { success: false, error: "Invalid mode. Must be 'count', 'ids', or 'delete'." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      count: modifiedCount,
      targetIntern,
      targetStage,
    });
  } catch (error: any) {
    console.error("Batch assign API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process batch assignment." },
      { status: 500 }
    );
  }
}
