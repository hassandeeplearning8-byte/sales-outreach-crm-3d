import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClientLead } from "@/models/ClientLead";
import { InternActivity } from "@/models/InternActivity";
import { salesStore } from "@/lib/salesStore";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    try {
      await connectDB();
      const lead = await ClientLead.findById(id);
      if (!lead) {
        const fallback = salesStore.getClientById(id);
        if (fallback) return NextResponse.json({ success: true, data: fallback });
        return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: lead });
    } catch {
      const fallback = salesStore.getClientById(id);
      if (fallback) return NextResponse.json({ success: true, data: fallback });
      return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();

    try {
      await connectDB();
      const previousLead = await ClientLead.findById(id);
      const updated = await ClientLead.findByIdAndUpdate(id, { $set: body }, { new: true });

      if (body.status && body.status !== previousLead?.status && body.status === "OUTREACH_SENT") {
        await InternActivity.create({
          internUsername: updated?.assignedIntern || "intern.sales",
          internName: updated?.assignedIntern || "Sales Intern",
          action: "OUTREACH_SENT",
          companyName: updated?.companyName || "Client",
          details: `Logged outreach sent to ${updated?.contactName} on LinkedIn/Email`,
        });
      }

      return NextResponse.json({ success: true, data: updated });
    } catch {
      const updated = salesStore.updateClient(id, body);
      if (!updated) {
        return NextResponse.json({ success: false, error: "Lead not found" }, { status: 404 });
      }

      if (body.status === "OUTREACH_SENT") {
        salesStore.addActivity({
          internUsername: updated.assignedIntern || "intern.sales",
          internName: updated.assignedIntern || "Sales Intern",
          action: "OUTREACH_SENT",
          companyName: updated.companyName,
          details: `Logged outreach sent to ${updated.contactName} on LinkedIn/Email`,
        });
      }

      return NextResponse.json({ success: true, data: updated });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    try {
      await connectDB();
      await ClientLead.findByIdAndDelete(id);
      salesStore.deleteClient(id);
      return NextResponse.json({ success: true, message: "Lead deleted" });
    } catch {
      salesStore.deleteClient(id);
      return NextResponse.json({ success: true, message: "Lead deleted" });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
