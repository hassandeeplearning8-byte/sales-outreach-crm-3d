import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ClientLead } from "@/models/ClientLead";
import { Meeting } from "@/models/Meeting";
import { InternActivity } from "@/models/InternActivity";
import User from "@/models/User";
import { salesStore } from "@/lib/salesStore";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    const todayStr = new Date().toISOString().split("T")[0];
    const { searchParams } = new URL(req.url);
    const internParam = searchParams.get("intern");

    try {
      await connectDB();

      // Lead filters: Interns strictly see their own pipeline metrics
      const leadFilter: Record<string, any> = {};
      if (session && session.role === "VIEWER") {
        leadFilter.assignedIntern = { $regex: new RegExp(`^${session.username}$`, "i") };
      } else if (internParam && internParam !== "all") {
        leadFilter.assignedIntern = internParam;
      }

      const [
        totalLeads,
        researchedCount,
        outreachCount,
        meetingsBookedCount,
        closedWonCount,
        todayMeetings,
        recentActivities,
        internUsers,
      ] = await Promise.all([
        ClientLead.countDocuments(leadFilter),
        ClientLead.countDocuments({ ...leadFilter, status: "RESEARCHED" }),
        ClientLead.countDocuments({
          ...leadFilter,
          status: { $in: ["OUTREACH_SENT", "MEETING_BOOKED", "DEMO_HELD", "CLOSED_WON"] },
        }),
        Meeting.countDocuments(),
        ClientLead.countDocuments({ ...leadFilter, status: "CLOSED_WON" }),
        Meeting.find({ date: { $gte: todayStr }, status: "SCHEDULED" })
          .sort({ date: 1, startTime: 1 })
          .limit(5),
        InternActivity.find().sort({ createdAt: -1 }).limit(8),
        User.find({ role: "VIEWER" }).select("-password"),
      ]);

      const conversionRate = totalLeads > 0 ? Math.round((meetingsBookedCount / totalLeads) * 100) : 0;
      const [pipelineAgg] = await ClientLead.aggregate([
        { $match: leadFilter },
        { $group: { _id: null, total: { $sum: "$dealValue" } } },
      ]);
      const pipelineVal = Number(pipelineAgg?.total || 0);

      // Build Intern Leaderboard / Quotas breakdown
      const internLeaderboard = await Promise.all(
        internUsers.map(async (u) => {
          const [uResearched, uOutreach, uMeetings] = await Promise.all([
            ClientLead.countDocuments({ assignedIntern: u.username, status: "RESEARCHED" }),
            ClientLead.countDocuments({
              assignedIntern: u.username,
              status: { $in: ["OUTREACH_SENT", "MEETING_BOOKED", "DEMO_HELD", "CLOSED_WON"] },
            }),
            Meeting.countDocuments(),
          ]);

          return {
            username: u.username,
            email: u.email,
            researched: uResearched,
            targetResearched: 20,
            outreach: uOutreach,
            targetOutreach: 30,
            meetings: uMeetings,
            targetMeetings: 3,
            progressPct: Math.min(100, Math.round(((uResearched + uOutreach) / 50) * 100)),
          };
        })
      );

      return NextResponse.json({
        success: true,
        data: {
          metrics: {
            totalLeads,
            researchedCount,
            outreachCount,
            meetingsBookedCount,
            closedWonCount,
            conversionRate,
            followUpsDue: outreachCount,
            pipelineValue: `$${pipelineVal.toLocaleString()}`,
            dailyGoalResearched: 20,
            dailyGoalOutreach: 30,
            dailyGoalMeetings: 3,
          },
          internLeaderboard,
          todayMeetings,
          recentActivities,
        },
      });
    } catch {
      // Disconnected state: calculate strictly from dynamic store
      const clients = salesStore.getClients();
      const meetings = salesStore.getMeetings();
      const activities = salesStore.getActivities();

      const filteredClients = internParam && internParam !== "all"
        ? clients.filter((c) => c.assignedIntern === internParam)
        : clients;

      const totalLeads = filteredClients.length;
      const researchedCount = filteredClients.filter((c) => c.status === "RESEARCHED").length;
      const outreachCount = filteredClients.filter((c) =>
        ["OUTREACH_SENT", "MEETING_BOOKED", "DEMO_HELD", "CLOSED_WON"].includes(c.status)
      ).length;
      const meetingsBookedCount = meetings.length;
      const closedWonCount = filteredClients.filter((c) => c.status === "CLOSED_WON").length;
      const conversionRate = totalLeads > 0 ? Math.round((meetingsBookedCount / totalLeads) * 100) : 0;
      const pipelineVal = filteredClients.reduce((acc: number, c: any) => acc + (Number(c.dealValue) || 0), 0);

      const todayMeetings = meetings.filter((m) => m.date >= todayStr && m.status === "SCHEDULED").slice(0, 5);

      return NextResponse.json({
        success: true,
        data: {
          metrics: {
            totalLeads,
            researchedCount,
            outreachCount,
            meetingsBookedCount,
            closedWonCount,
            conversionRate,
            followUpsDue: outreachCount,
            pipelineValue: `$${pipelineVal.toLocaleString()}`,
            dailyGoalResearched: 20,
            dailyGoalOutreach: 30,
            dailyGoalMeetings: 3,
          },
          internLeaderboard: [],
          todayMeetings,
          recentActivities: activities.slice(0, 8),
        },
      });
    }
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
