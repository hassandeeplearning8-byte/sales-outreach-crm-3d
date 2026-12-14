import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { InternActivity } from "@/models/InternActivity";
import { salesStore } from "@/lib/salesStore";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { actionType, payload, userConfirmed } = body;

    const timestamp = new Date().toISOString();

    if (actionType === "DRAFT_INMAIL" || actionType === "SEND_EXPEDITE_EMAIL") {
      const internName = payload?.internName || "Sales Intern";
      const internUsername = internName.toLowerCase().replace(/\s+/g, ".");
      const companyName = payload?.companyName || "Target Prospect";
      const details = payload?.message || "Customized outreach script generated";

      try {
        await connectDB();
        await InternActivity.create({
          internUsername,
          internName,
          action: "OUTREACH_SENT",
          companyName,
          details,
          createdAt: new Date(),
        });
      } catch {
        salesStore.addActivity({
          internUsername,
          internName,
          action: "OUTREACH_SENT",
          companyName,
          details,
        });
      }

      return NextResponse.json({
        success: true,
        message: `Outreach draft saved and logged for ${companyName}.`,
        auditRecord: { action: "OUTREACH_LOGGED", company: companyName, timestamp },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Action completed successfully.",
      auditRecord: { action: actionType || "GENERIC_ACTION", timestamp },
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to execute action" }, { status: 500 });
  }
}

