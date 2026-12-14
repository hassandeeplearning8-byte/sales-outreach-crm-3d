import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Meeting } from "@/models/Meeting";
import { salesStore } from "@/lib/salesStore";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    try {
      await connectDB();
      const meeting = await Meeting.findById(id);
      if (!meeting) {
        const fallback = salesStore.getMeetingById(id);
        if (fallback) return NextResponse.json({ success: true, data: fallback });
        return NextResponse.json({ success: false, error: "Meeting not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, data: meeting });
    } catch {
      const fallback = salesStore.getMeetingById(id);
      if (fallback) return NextResponse.json({ success: true, data: fallback });
      return NextResponse.json({ success: false, error: "Meeting not found" }, { status: 404 });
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
      const updated = await Meeting.findByIdAndUpdate(id, { $set: body }, { new: true });
      return NextResponse.json({ success: true, data: updated });
    } catch {
      const updated = salesStore.updateMeeting(id, body);
      if (!updated) {
        return NextResponse.json({ success: false, error: "Meeting not found" }, { status: 404 });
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
      await Meeting.findByIdAndDelete(id);
      salesStore.deleteMeeting(id);
      return NextResponse.json({ success: true, message: "Meeting deleted" });
    } catch {
      salesStore.deleteMeeting(id);
      return NextResponse.json({ success: true, message: "Meeting deleted" });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
