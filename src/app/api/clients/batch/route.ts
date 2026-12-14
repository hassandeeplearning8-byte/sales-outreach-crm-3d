import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClientLead } from "@/models/ClientLead";
import { InternActivity } from "@/models/InternActivity";
import { getSession } from "@/lib/auth";
import { salesStore, ClientLeadItem } from "@/lib/salesStore";

const VALID_STATUSES = [
  "RESEARCHED",
  "OUTREACH_SENT",
  "MEETING_BOOKED",
  "DEMO_HELD",
  "QUALIFIED",
  "CLOSED_WON",
  "CLOSED_LOST",
] as const;

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin role required for batch upload." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { leads, defaultIntern = "Unassigned" } = body;

    if (!Array.isArray(leads) || leads.length === 0) {
      return NextResponse.json(
        { success: false, error: "No leads data provided in request body." },
        { status: 400 }
      );
    }

    const preparedLeads = [];
    const errors: string[] = [];

    for (let i = 0; i < leads.length; i++) {
      const raw = leads[i];
      const companyName = String(raw.companyName || raw.company || raw["Company Name"] || raw["Company"] || "").trim();
      const contactName = String(raw.contactName || raw.contact || raw["Contact Name"] || raw["Contact"] || "").trim();

      if (!companyName || !contactName) {
        errors.push(`Row ${i + 1}: Missing required Company Name or Contact Name.`);
        continue;
      }

      // Domain extraction / fallback
      let domain = String(raw.domain || raw.website || raw["Domain"] || raw["Website"] || "").trim();
      if (!domain) {
        const email = String(raw.contactEmail || raw.email || raw["Email"] || "").trim();
        if (email.includes("@")) {
          domain = email.split("@")[1].toLowerCase();
        } else {
          domain = companyName.toLowerCase().replace(/[^a-z0-9]/g, "") + ".com";
        }
      }

      // Status sanitization
      let status = String(raw.status || raw.stage || raw["Status"] || raw["Stage"] || "RESEARCHED")
        .trim()
        .toUpperCase()
        .replace(/\s+/g, "_");

      if (!VALID_STATUSES.includes(status as any)) {
        status = "RESEARCHED";
      }

      const assignedIntern = String(
        raw.assignedIntern || raw.intern || raw["Assigned Intern"] || raw["Intern"] || defaultIntern
      ).trim();

      const industry = String(raw.industry || raw.sector || raw["Industry"] || raw["Sector"] || "Technology & Services").trim();
      const contactTitle = String(raw.contactTitle || raw.title || raw["Title"] || raw["Job Title"] || "Decision Maker").trim();
      const contactEmail = String(raw.contactEmail || raw.email || raw["Email"] || "").trim();
      const contactPhone = String(raw.contactPhone || raw.phone || raw["Phone"] || "").trim();
      const notes = String(raw.notes || raw.comments || raw["Notes"] || raw["Comments"] || "").trim();

      const rawDealVal = raw.dealValue || raw.deal_value || raw["Deal Value"] || raw["Deal Size"] || raw["Pipeline Value"] || 0;
      const dealValue = Number(String(rawDealVal).replace(/[^0-9.]/g, "")) || 0;

      preparedLeads.push({
        companyName,
        domain,
        contactName,
        contactTitle,
        contactEmail,
        contactPhone,
        industry,
        dealValue,
        companySize: String(raw.companySize || raw["Company Size"] || "50-200").trim(),
        location: String(raw.location || raw["Location"] || raw.country || "Global").trim(),
        status,
        assignedIntern: assignedIntern || "Unassigned",
        notes,
        painPoints: Array.isArray(raw.painPoints)
          ? raw.painPoints
          : [
              `Manual outbound prospecting constraints for ${industry} clients`,
              `Looking to scale qualified meetings pipeline with automated agentic workflow`,
            ],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    if (preparedLeads.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No valid lead rows could be processed. Please check file columns.",
          details: errors,
        },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      // Insert leads in MongoDB Atlas
      const inserted = await ClientLead.insertMany(preparedLeads);

      // Record activity in Atlas
      try {
        await InternActivity.create({
          internUsername: session.username || "admin",
          internName: "Admin Executive",
          action: "LEAD_CREATED",
          companyName: preparedLeads[0].companyName + (preparedLeads.length > 1 ? ` & ${preparedLeads.length - 1} other accounts` : ""),
          details: `Batch imported ${preparedLeads.length} prospects via CSV / Excel`,
        });
      } catch {
        // Non-fatal if activity log encounters issue
      }

      return NextResponse.json({
        success: true,
        count: inserted.length,
        skipped: errors.length,
        errors: errors.slice(0, 5),
        data: inserted,
      });
    } catch {
      // Fallback to in-memory salesStore when MongoDB is unavailable
      const storeItems = preparedLeads.map((l) => ({
        companyName: l.companyName,
        domain: l.domain,
        industry: l.industry,
        companySize: l.companySize,
        location: l.location,
        contactName: l.contactName,
        contactTitle: l.contactTitle,
        contactEmail: l.contactEmail,
        contactPhone: l.contactPhone,
        aiSummary: l.notes || `${l.companyName} (${l.industry}) imported via CSV/Excel.`,
        painPoints: l.painPoints,
        recommendedAngle: `Tailored AI outreach for ${l.companyName} (${l.industry}).`,
        suggestedConnectionNote: `Hi ${l.contactName.split(" ")[0]}, would love to connect regarding ${l.companyName}.`,
        suggestedInMail: `Hi ${l.contactName.split(" ")[0]}, reaching out regarding ${l.companyName}'s ${l.industry} workflows.`,
        suggestedEmail: `Hi ${l.contactName.split(" ")[0]}, open to a quick 15-minute call about ${l.companyName}?`,
        status: l.status as ClientLeadItem["status"],
        assignedIntern: l.assignedIntern,
        dealValue: l.dealValue,
        notes: l.notes,
      }));
      const inserted = salesStore.addClientsBatch(storeItems);
      salesStore.addActivity({
        internUsername: session.username || "admin",
        internName: "Admin Executive",
        action: "LEAD_CREATED",
        companyName: preparedLeads[0].companyName + (preparedLeads.length > 1 ? ` & ${preparedLeads.length - 1} other accounts` : ""),
        details: `Batch imported ${preparedLeads.length} prospects via CSV / Excel`,
      });
      return NextResponse.json({
        success: true,
        count: inserted.length,
        skipped: errors.length,
        errors: errors.slice(0, 5),
        data: inserted,
      });
    }
  } catch (err: any) {
    console.error("Batch leads upload error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to process batch upload" },
      { status: 500 }
    );
  }
}
