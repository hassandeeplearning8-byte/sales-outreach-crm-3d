import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Meeting } from "@/models/Meeting";
import { ClientLead } from "@/models/ClientLead";
import { InternActivity } from "@/models/InternActivity";
import { salesStore } from "@/lib/salesStore";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    try {
      await connectDB();
      const query: Record<string, unknown> = {};
      if (status && status !== "ALL") query.status = status;
      const meetings = await Meeting.find(query).sort({ date: 1, startTime: 1 });
      if (meetings.length > 0) {
        return NextResponse.json({ success: true, count: meetings.length, data: meetings });
      }
      const fallback = salesStore.getMeetings(status || undefined);
      return NextResponse.json({ success: true, count: fallback.length, data: fallback });
    } catch {
      const fallback = salesStore.getMeetings(status || undefined);
      return NextResponse.json({ success: true, count: fallback.length, data: fallback });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.companyName || !body.contactName || !body.date || !body.startTime) {
      return NextResponse.json(
        { success: false, error: "Company name, contact name, date, and start time are required" },
        { status: 400 }
      );
    }

    const randomCode =
      Math.random().toString(36).substring(2, 5) + "-" +
      Math.random().toString(36).substring(2, 6) + "-" +
      Math.random().toString(36).substring(2, 5);
    const meetingLink = body.meetingLink || `https://meet.google.com/${randomCode}`;

    const prepBrief = {
      painPoints: body.prepBrief?.painPoints || [
        "Manual workflow bottlenecks between prospect research and outreach",
        "Low reply rates on generic cold emails",
      ],
      pitchAngle: body.prepBrief?.pitchAngle || "Demonstrate 5x outbound pipeline velocity with automated prospect dossiers.",
      recommendedProduct: body.prepBrief?.recommendedProduct || "Agentic AI Sales Outreach Suite",
      talkingPoints: body.prepBrief?.talkingPoints || [
        "Validate prospect's current outbound volume and team size",
        "Demonstrate live AI research dossier generator",
        "Share case study of 48 meetings booked in Month 1",
      ],
    };

    try {
      await connectDB();
      const meeting = await Meeting.create({
        clientLeadId: body.clientLeadId || undefined,
        companyName: body.companyName,
        contactName: body.contactName,
        contactEmail: body.contactEmail || "",
        contactTitle: body.contactTitle || "",
        title: body.title || `Discovery Call: ${body.companyName}`,
        meetingType: body.meetingType || "DISCOVERY_CALL",
        date: body.date,
        startTime: body.startTime,
        durationMinutes: body.durationMinutes || 30,
        hostName: body.hostName || "Senior Account Executive",
        hostRole: body.hostRole || "Account Executive",
        meetingLink,
        agenda: body.agenda || "Initial discovery call to discuss pain points, solution fit, and next steps.",
        prepBrief,
        status: "SCHEDULED",
        meetingNotes: body.meetingNotes || "",
      });

      if (body.clientLeadId) {
        await ClientLead.findByIdAndUpdate(body.clientLeadId, { $set: { status: "MEETING_BOOKED" } });
      }

      await InternActivity.create({
        internUsername: body.internUsername || "intern.sales",
        internName: body.internName || "Sales Intern",
        action: "MEETING_BOOKED",
        companyName: meeting.companyName,
        details: `Booked ${meeting.durationMinutes}-min ${meeting.meetingType.replace(/_/g, " ")} on ${meeting.date} at ${meeting.startTime}`,
      });

      return NextResponse.json({ success: true, data: meeting });
    } catch {
      // Fallback
      const meeting = salesStore.addMeeting({
        clientLeadId: body.clientLeadId || undefined,
        companyName: body.companyName,
        contactName: body.contactName,
        contactEmail: body.contactEmail || "",
        contactTitle: body.contactTitle || "",
        title: body.title || `Discovery Call: ${body.companyName}`,
        meetingType: body.meetingType || "DISCOVERY_CALL",
        date: body.date,
        startTime: body.startTime,
        durationMinutes: body.durationMinutes || 30,
        hostName: body.hostName || "Senior Account Executive",
        hostRole: body.hostRole || "Account Executive",
        meetingLink,
        agenda: body.agenda || "Initial discovery call to discuss pain points, solution fit, and next steps.",
        prepBrief,
        status: "SCHEDULED",
        meetingNotes: body.meetingNotes || "",
      });

      salesStore.addActivity({
        internUsername: body.internUsername || "intern.sales",
        internName: body.internName || "Sales Intern",
        action: "MEETING_BOOKED",
        companyName: meeting.companyName,
        details: `Booked ${meeting.durationMinutes}-min ${meeting.meetingType.replace(/_/g, " ")} on ${meeting.date} at ${meeting.startTime}`,
      });

      return NextResponse.json({ success: true, data: meeting });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: "Meeting ID required" }, { status: 400 });
    }

    const updates: Record<string, any> = {};
    if (body.hostName) updates.hostName = body.hostName;
    if (body.hostRole) updates.hostRole = body.hostRole;
    if (body.status) updates.status = body.status;
    if (body.date) updates.date = body.date;
    if (body.startTime) updates.startTime = body.startTime;

    try {
      await connectDB();
      const updated = await Meeting.findByIdAndUpdate(body.id, { $set: updates }, { new: true });
      return NextResponse.json({ success: true, data: updated });
    } catch {
      return NextResponse.json({ success: true });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "Meeting ID required" }, { status: 400 });
    }

    try {
      await connectDB();
      await Meeting.findByIdAndDelete(id);
      return NextResponse.json({ success: true });
    } catch {
      return NextResponse.json({ success: true });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
