import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClientLead } from "@/models/ClientLead";
import { InternActivity } from "@/models/InternActivity";
import { enrichClientFromLinkedIn } from "@/lib/salesAiEnricher";
import { salesStore } from "@/lib/salesStore";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const internParam = searchParams.get("intern");

    try {
      await connectDB();
      const query: Record<string, unknown> = {};

      // Intern (VIEWER) role can strictly only see leads assigned to them!
      if (session && session.role === "VIEWER") {
        query.assignedIntern = { $regex: new RegExp(`^${session.username}$`, "i") };
      } else if (internParam && internParam !== "all") {
        if (internParam === "unassigned") {
          query.assignedIntern = "Unassigned";
        } else {
          query.assignedIntern = internParam;
        }
      }

      if (status && status !== "ALL") query.status = status;
      if (search) {
        query.$or = [
          { companyName: { $regex: search, $options: "i" } },
          { domain: { $regex: search, $options: "i" } },
          { contactName: { $regex: search, $options: "i" } },
          { industry: { $regex: search, $options: "i" } },
        ];
      }
      const leads = await ClientLead.find(query).sort({ updatedAt: -1 }).limit(500);
      return NextResponse.json({ success: true, count: leads.length, data: leads });
    } catch {
      // Fallback
      let leads = salesStore.getClients(search, status);
      if (session && session.role === "VIEWER") {
        leads = leads.filter(
          (l) => l.assignedIntern?.toLowerCase() === session.username.toLowerCase()
        );
      }
      return NextResponse.json({ success: true, count: leads.length, data: leads });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.companyName || !body.contactName) {
      return NextResponse.json(
        { success: false, error: "Company Name and Contact Name are required" },
        { status: 400 }
      );
    }

    let aiData = {
      aiSummary: body.aiSummary || "",
      painPoints: body.painPoints || [],
      recommendedAngle: body.recommendedAngle || "",
      suggestedConnectionNote: body.suggestedConnectionNote || "",
      suggestedInMail: body.suggestedInMail || "",
      suggestedEmail: body.suggestedEmail || "",
    };

    if (body.autoEnrich || !body.aiSummary) {
      const enrichment = await enrichClientFromLinkedIn({
        companyName: body.companyName,
        domain: body.domain || "company.com",
        contactName: body.contactName,
        contactTitle: body.contactTitle,
        industry: body.industry,
        rawLinkedinNotes: body.rawLinkedinNotes,
      });
      aiData = {
        aiSummary: enrichment.aiSummary,
        painPoints: enrichment.painPoints,
        recommendedAngle: enrichment.recommendedAngle,
        suggestedConnectionNote: enrichment.suggestedConnectionNote,
        suggestedInMail: enrichment.suggestedInMail,
        suggestedEmail: enrichment.suggestedEmail,
      };
    }

    try {
      await connectDB();
      const lead = await ClientLead.create({
        companyName: body.companyName,
        domain: body.domain || "company.com",
        linkedinCompanyUrl: body.linkedinCompanyUrl || "",
        industry: body.industry || "General B2B",
        companySize: body.companySize || "50-200",
        location: body.location || "Global",
        contactName: body.contactName,
        contactTitle: body.contactTitle || "Decision Maker",
        contactLinkedin: body.contactLinkedin || "",
        contactEmail: body.contactEmail || "",
        contactPhone: body.contactPhone || "",
        rawLinkedinNotes: body.rawLinkedinNotes || "",
        aiSummary: aiData.aiSummary,
        painPoints: aiData.painPoints,
        recommendedProductId: body.recommendedProductId || "",
        recommendedAngle: aiData.recommendedAngle,
        suggestedConnectionNote: aiData.suggestedConnectionNote,
        suggestedInMail: aiData.suggestedInMail,
        suggestedEmail: aiData.suggestedEmail,
        status: body.status || "RESEARCHED",
        assignedIntern: body.assignedIntern || "Sales Intern",
        dealValue: Number(body.dealValue) || 0,
        notes: body.notes || "",
      });

      await InternActivity.create({
        internUsername: body.assignedIntern || "intern.sales",
        internName: body.assignedIntern || "Sales Intern",
        action: "LEAD_CREATED",
        companyName: lead.companyName,
        details: `Added new prospect ${lead.contactName} (${lead.contactTitle}) via LinkedIn research`,
      });

      return NextResponse.json({ success: true, data: lead });
    } catch {
      // Fallback
      const lead = salesStore.addClient({
        companyName: body.companyName,
        domain: body.domain || "company.com",
        linkedinCompanyUrl: body.linkedinCompanyUrl || "",
        industry: body.industry || "General B2B",
        companySize: body.companySize || "50-200",
        location: body.location || "Global",
        contactName: body.contactName,
        contactTitle: body.contactTitle || "Decision Maker",
        contactLinkedin: body.contactLinkedin || "",
        contactEmail: body.contactEmail || "",
        contactPhone: body.contactPhone || "",
        rawLinkedinNotes: body.rawLinkedinNotes || "",
        aiSummary: aiData.aiSummary,
        painPoints: aiData.painPoints,
        recommendedProductId: body.recommendedProductId || "",
        recommendedAngle: aiData.recommendedAngle,
        suggestedConnectionNote: aiData.suggestedConnectionNote,
        suggestedInMail: aiData.suggestedInMail,
        suggestedEmail: aiData.suggestedEmail,
        status: body.status || "RESEARCHED",
        assignedIntern: body.assignedIntern || "Sales Intern",
        dealValue: Number(body.dealValue) || 0,
        notes: body.notes || "",
      });

      salesStore.addActivity({
        internUsername: body.assignedIntern || "intern.sales",
        internName: body.assignedIntern || "Sales Intern",
        action: "LEAD_CREATED",
        companyName: lead.companyName,
        details: `Added new prospect ${lead.contactName} (${lead.contactTitle}) via LinkedIn research`,
      });

      return NextResponse.json({ success: true, data: lead });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
