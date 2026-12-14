import { connectDB } from "@/lib/db";
import { ClientLead } from "@/models/ClientLead";
import { Meeting } from "@/models/Meeting";
import { InternActivity } from "@/models/InternActivity";
import { salesStore } from "@/lib/salesStore";
import {
  syncWorkbookToDisk,
  type ExcelLeadInput,
  type ExcelMeetingInput,
  type OutreachLogItem,
} from "@/lib/excelStore";

export async function loadCrmSnapshot(): Promise<{
  leads: ExcelLeadInput[];
  meetings: ExcelMeetingInput[];
  outreachLogs: OutreachLogItem[];
  source: "mongodb" | "memory";
}> {
  const outreachLogs = salesStore.getOutreachLogs();
  try {
    await connectDB();
    const [leads, meetings] = await Promise.all([
      ClientLead.find({}).sort({ updatedAt: -1 }).lean(),
      Meeting.find({}).sort({ date: 1, startTime: 1 }).lean(),
    ]);
    return {
      leads: leads as unknown as ExcelLeadInput[],
      meetings: meetings as unknown as ExcelMeetingInput[],
      outreachLogs,
      source: "mongodb",
    };
  } catch {
    return {
      leads: salesStore.getClients(),
      meetings: salesStore.getMeetings(),
      outreachLogs,
      source: "memory",
    };
  }
}

export async function recordOutreachAndSync(params: {
  leadId?: string;
  companyName?: string;
  contactName?: string;
  to: string;
  subject: string;
  body: string;
  channel: OutreachLogItem["channel"];
  status: OutreachLogItem["status"];
  actor: string;
  error?: string;
}) {
  const { leadId, companyName, contactName, to, subject, body, channel, status, actor, error } = params;

  let resolvedCompany = companyName || "Prospect";
  let resolvedContact = contactName || "";

  if (leadId && status !== "FAILED") {
    try {
      await connectDB();
      const existing = await ClientLead.findById(leadId);
      if (existing) {
        resolvedCompany = companyName || existing.companyName;
        resolvedContact = contactName || existing.contactName;
        if (existing.status === "RESEARCHED") {
          existing.status = "OUTREACH_SENT";
          await existing.save();
        }
      }
      await InternActivity.create({
        internUsername: actor,
        internName: actor,
        action: "OUTREACH_SENT",
        companyName: resolvedCompany,
        details: `Sent outreach email (${channel}) to ${to} — "${subject}"`,
      });
    } catch {
      const existing = salesStore.getClientById(leadId);
      if (existing) {
        resolvedCompany = companyName || existing.companyName;
        resolvedContact = contactName || existing.contactName;
        if (existing.status === "RESEARCHED") {
          salesStore.updateClient(leadId, { status: "OUTREACH_SENT" });
        }
      }
      salesStore.addActivity({
        internUsername: actor,
        internName: actor,
        action: "OUTREACH_SENT",
        companyName: resolvedCompany,
        details: `Sent outreach email (${channel}) to ${to} — "${subject}"`,
      });
    }
  } else if (status !== "FAILED") {
    try {
      await connectDB();
      await InternActivity.create({
        internUsername: actor,
        internName: actor,
        action: "OUTREACH_SENT",
        companyName: resolvedCompany,
        details: `Sent outreach email (${channel}) to ${to} — "${subject}"`,
      });
    } catch {
      salesStore.addActivity({
        internUsername: actor,
        internName: actor,
        action: "OUTREACH_SENT",
        companyName: resolvedCompany,
        details: `Sent outreach email (${channel}) to ${to} — "${subject}"`,
      });
    }
  }

  const log = salesStore.addOutreachLog({
    leadId,
    companyName: resolvedCompany,
    contactName: resolvedContact,
    to,
    subject,
    body,
    channel,
    status,
    sentBy: actor,
    error,
  });

  // Ensure MongoDB-sourced leads/meetings are also reflected in the Excel file when MongoDB is active
  const snapshot = await loadCrmSnapshot();
  const excelInfo = syncWorkbookToDisk(snapshot.leads, snapshot.outreachLogs, snapshot.meetings);

  return { log, excelInfo };
}
