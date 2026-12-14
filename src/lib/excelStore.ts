import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";
import type { ClientLeadItem, MeetingItem } from "./salesStore";

export interface OutreachLogItem {
  _id: string;
  leadId?: string;
  companyName: string;
  contactName: string;
  to: string;
  subject: string;
  body: string;
  channel: "SMTP" | "GMAIL_COMPOSE" | "LOGGED";
  status: "SENT" | "QUEUED_GMAIL" | "FAILED";
  sentBy: string;
  error?: string;
  sentAt: string;
}

export const EXCEL_DIR = path.join(process.cwd(), "data");
export const EXCEL_FILE_NAME = "crm_outreach_data.xlsx";
export const EXCEL_FILE_PATH = path.join(EXCEL_DIR, EXCEL_FILE_NAME);

function ensureExcelDir() {
  if (!fs.existsSync(EXCEL_DIR)) {
    fs.mkdirSync(EXCEL_DIR, { recursive: true });
  }
}

export type ExcelLeadInput = Omit<Partial<ClientLeadItem>, "_id" | "updatedAt"> & {
  _id?: unknown;
  updatedAt?: unknown;
};

export type ExcelMeetingInput = Omit<Partial<MeetingItem>, "_id"> & {
  _id?: unknown;
};

function mapLeadsToRows(leads: ExcelLeadInput[]) {
  return leads.map((l) => ({
    ID: String(l._id || ""),
    "Company Name": l.companyName || "",
    Domain: l.domain || "",
    Industry: l.industry || "",
    "Company Size": l.companySize || "",
    Location: l.location || "",
    "Contact Name": l.contactName || "",
    "Contact Title": l.contactTitle || "",
    "Contact Email": l.contactEmail || "",
    "Contact Phone": l.contactPhone || "",
    Stage: l.status || "RESEARCHED",
    "Assigned Intern": l.assignedIntern || "Unassigned",
    "Deal Value": l.dealValue ?? 0,
    "Recommended Angle": l.recommendedAngle || "",
    Notes: l.notes || "",
    "Updated At": l.updatedAt ? String(l.updatedAt) : "",
  }));
}

function mapOutreachToRows(logs: OutreachLogItem[]) {
  return logs.map((o) => ({
    ID: o._id,
    "Sent At": o.sentAt,
    "Lead ID": o.leadId || "",
    "Company Name": o.companyName,
    "Contact Name": o.contactName,
    "Recipient Email": o.to,
    Subject: o.subject,
    "Message Body": o.body,
    Channel: o.channel,
    Status: o.status,
    "Sent By": o.sentBy,
    Error: o.error || "",
  }));
}

function mapMeetingsToRows(meetings: ExcelMeetingInput[]) {
  return meetings.map((m) => ({
    ID: String(m._id || ""),
    "Company Name": m.companyName || "",
    "Contact Name": m.contactName || "",
    "Contact Email": m.contactEmail || "",
    Title: m.title || "",
    Type: m.meetingType || "",
    Date: m.date || "",
    "Start Time": m.startTime || "",
    "Duration (min)": m.durationMinutes ?? 30,
    Host: m.hostName || "",
    Status: m.status || "",
    "Meeting Link": m.meetingLink || "",
  }));
}

function appendSheetWithWidths(
  wb: XLSX.WorkBook,
  name: string,
  rows: Record<string, unknown>[],
  fallbackHeaders: string[],
  widths: number[]
) {
  const sheet =
    rows.length > 0
      ? XLSX.utils.json_to_sheet(rows)
      : XLSX.utils.aoa_to_sheet([fallbackHeaders]);
  sheet["!cols"] = widths.map((wch) => ({ wch }));
  XLSX.utils.book_append_sheet(wb, sheet, name);
}

/**
 * Builds an Excel (.xlsx) workbook buffer containing Leads, Email Outreach, and Meetings sheets.
 */
export function buildCrmWorkbookBuffer(
  leads: ExcelLeadInput[],
  outreachLogs: OutreachLogItem[],
  meetings: ExcelMeetingInput[]
): Buffer {
  const wb = XLSX.utils.book_new();

  appendSheetWithWidths(
    wb,
    "Leads",
    mapLeadsToRows(leads),
    [
      "ID",
      "Company Name",
      "Domain",
      "Industry",
      "Company Size",
      "Location",
      "Contact Name",
      "Contact Title",
      "Contact Email",
      "Contact Phone",
      "Stage",
      "Assigned Intern",
      "Deal Value",
      "Recommended Angle",
      "Notes",
      "Updated At",
    ],
    [16, 26, 20, 22, 14, 18, 22, 24, 28, 16, 16, 18, 12, 36, 32, 24]
  );

  appendSheetWithWidths(
    wb,
    "Email Outreach",
    mapOutreachToRows(outreachLogs),
    [
      "ID",
      "Sent At",
      "Lead ID",
      "Company Name",
      "Contact Name",
      "Recipient Email",
      "Subject",
      "Message Body",
      "Channel",
      "Status",
      "Sent By",
      "Error",
    ],
    [20, 24, 16, 24, 20, 28, 34, 52, 16, 14, 16, 28]
  );

  appendSheetWithWidths(
    wb,
    "Meetings",
    mapMeetingsToRows(meetings),
    [
      "ID",
      "Company Name",
      "Contact Name",
      "Contact Email",
      "Title",
      "Type",
      "Date",
      "Start Time",
      "Duration (min)",
      "Host",
      "Status",
      "Meeting Link",
    ],
    [16, 24, 20, 26, 32, 18, 14, 12, 14, 20, 14, 32]
  );

  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

/**
 * Writes the CRM & Outreach workbook to data/crm_outreach_data.xlsx on disk.
 */
export function syncWorkbookToDisk(
  leads: ExcelLeadInput[],
  outreachLogs: OutreachLogItem[],
  meetings: ExcelMeetingInput[]
) {
  ensureExcelDir();
  const buffer = buildCrmWorkbookBuffer(leads, outreachLogs, meetings);
  fs.writeFileSync(EXCEL_FILE_PATH, buffer);
  return {
    filePath: EXCEL_FILE_PATH,
    relativePath: path.join("data", EXCEL_FILE_NAME),
    fileName: EXCEL_FILE_NAME,
    leadsCount: leads.length,
    outreachCount: outreachLogs.length,
    meetingsCount: meetings.length,
    buffer,
  };
}

/**
 * Reads previously saved outreach logs from data/crm_outreach_data.xlsx if present.
 */
export function loadOutreachLogsFromDisk(): OutreachLogItem[] {
  try {
    if (!fs.existsSync(EXCEL_FILE_PATH)) return [];
    const buf = fs.readFileSync(EXCEL_FILE_PATH);
    const wb = XLSX.read(buf, { type: "buffer" });
    const sheet = wb.Sheets["Email Outreach"];
    if (!sheet) return [];

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
    return rows
      .filter((r) => r["Recipient Email"] && r["Subject"])
      .map((r, idx) => {
        const rawChannel = String(r["Channel"] || "SMTP").toUpperCase();
        const channel: OutreachLogItem["channel"] =
          rawChannel === "GMAIL_COMPOSE" || rawChannel === "LOGGED" ? rawChannel : "SMTP";
        const rawStatus = String(r["Status"] || "SENT").toUpperCase();
        const status: OutreachLogItem["status"] =
          rawStatus === "QUEUED_GMAIL" || rawStatus === "FAILED" ? rawStatus : "SENT";

        return {
          _id: String(r["ID"] || `out_disk_${idx + 1}`),
          leadId: String(r["Lead ID"] || "") || undefined,
          companyName: String(r["Company Name"] || "Prospect"),
          contactName: String(r["Contact Name"] || ""),
          to: String(r["Recipient Email"] || ""),
          subject: String(r["Subject"] || ""),
          body: String(r["Message Body"] || ""),
          channel,
          status,
          sentBy: String(r["Sent By"] || "admin"),
          error: String(r["Error"] || "") || undefined,
          sentAt: String(r["Sent At"] || new Date().toISOString()),
        };
      });
  } catch (err) {
    console.error("Failed to read outreach logs from Excel:", err);
    return [];
  }
}
