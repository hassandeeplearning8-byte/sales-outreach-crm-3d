import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSmtpTransporter } from "@/lib/email/mailer";
import { loadCrmSnapshot, recordOutreachAndSync } from "@/lib/crmDataLoader";
import { EXCEL_FILE_NAME, EXCEL_FILE_PATH } from "@/lib/excelStore";

interface OutreachRecipientInput {
  leadId?: string;
  companyName?: string;
  contactName?: string;
  to: string;
  subject: string;
  body: string;
}

export async function GET() {
  try {
    const snapshot = await loadCrmSnapshot();
    const smtpUser = process.env.SMTP_USER || "";
    const smtpPass = process.env.SMTP_PASS || "";
    const smtpConfigured = Boolean(smtpUser && smtpPass);

    return NextResponse.json({
      success: true,
      logs: snapshot.outreachLogs,
      smtpConfigured,
      smtpUser: smtpConfigured ? smtpUser : null,
      excelFileExists: fs.existsSync(EXCEL_FILE_PATH),
      excelRelativePath: path.join("data", EXCEL_FILE_NAME),
      counts: {
        leads: snapshot.leads.length,
        outreach: snapshot.outreachLogs.length,
        meetings: snapshot.meetings.length,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const mode: "smtp" | "gmail_compose" | "log" =
      payload.mode === "gmail_compose" || payload.mode === "log" ? payload.mode : "smtp";

    const rawItems: OutreachRecipientInput[] = Array.isArray(payload.recipients)
      ? payload.recipients
      : [
          {
            leadId: payload.leadId,
            companyName: payload.companyName,
            contactName: payload.contactName,
            to: payload.to,
            subject: payload.subject,
            body: payload.body,
          },
        ];

    const items = rawItems
      .map((item) => ({
        leadId: item.leadId ? String(item.leadId) : undefined,
        companyName: item.companyName ? String(item.companyName).trim() : undefined,
        contactName: item.contactName ? String(item.contactName).trim() : undefined,
        to: String(item.to || "").trim(),
        subject: String(item.subject || "").trim(),
        body: String(item.body || "").trim(),
      }))
      .filter((item) => item.to && item.subject && item.body);

    if (items.length === 0) {
      return NextResponse.json(
        { success: false, error: "At least one recipient with email, subject, and body is required." },
        { status: 400 }
      );
    }

    const session = await getSession().catch(() => null);
    const actor = session?.username || "admin";

    let transporter: ReturnType<typeof getSmtpTransporter> | null = null;
    if (mode === "smtp") {
      transporter = getSmtpTransporter();
    }

    const fromEmail = process.env.SMTP_USER || "noreply@salesoutreach.ai";
    const results: Array<{ to: string; status: string; error?: string }> = [];
    let lastExcelPath = path.join("data", EXCEL_FILE_NAME);

    for (const item of items) {
      if (mode === "smtp" && transporter) {
        try {
          await transporter.sendMail({
            from: `"Sales Outreach Portal" <${fromEmail}>`,
            to: item.to,
            subject: item.subject,
            text: item.body,
          });
          const { excelInfo } = await recordOutreachAndSync({
            ...item,
            channel: "SMTP",
            status: "SENT",
            actor,
          });
          lastExcelPath = excelInfo.relativePath;
          results.push({ to: item.to, status: "SENT" });
        } catch (err: unknown) {
          const errMsg = err instanceof Error ? err.message : String(err);
          const { excelInfo } = await recordOutreachAndSync({
            ...item,
            channel: "SMTP",
            status: "FAILED",
            actor,
            error: errMsg,
          });
          lastExcelPath = excelInfo.relativePath;
          results.push({ to: item.to, status: "FAILED", error: errMsg });
        }
      } else {
        const channel = mode === "gmail_compose" ? "GMAIL_COMPOSE" : "LOGGED";
        const status = mode === "gmail_compose" ? "QUEUED_GMAIL" : "SENT";
        const { excelInfo } = await recordOutreachAndSync({
          ...item,
          channel,
          status,
          actor,
        });
        lastExcelPath = excelInfo.relativePath;
        results.push({ to: item.to, status });
      }
    }

    const failedCount = results.filter((r) => r.status === "FAILED").length;
    const sentCount = results.length - failedCount;

    return NextResponse.json({
      success: sentCount > 0,
      sentCount,
      failedCount,
      results,
      excelPath: lastExcelPath,
      message:
        failedCount > 0 && sentCount === 0
          ? results[0]?.error || "Failed to send outreach emails."
          : `Processed ${sentCount} outreach email(s) and saved to ${lastExcelPath}`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const status = message.includes("SMTP credentials not fully configured") ? 400 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
