import { NextRequest, NextResponse } from "next/server";
import { getSmtpTransporter } from "@/lib/email/mailer";
import { getSession } from "@/lib/auth";
import { recordOutreachAndSync } from "@/lib/crmDataLoader";

export async function POST(req: NextRequest) {
  let to = "";
  let subject = "";
  let body = "";
  let leadId: string | undefined;
  let companyName: string | undefined;
  let contactName: string | undefined;

  try {
    const payload = await req.json();
    to = String(payload.to || "").trim();
    subject = String(payload.subject || "").trim();
    body = String(payload.body || "").trim();
    leadId = payload.leadId ? String(payload.leadId) : undefined;
    companyName = payload.companyName ? String(payload.companyName) : undefined;
    contactName = payload.contactName ? String(payload.contactName) : undefined;

    if (!to) {
      return NextResponse.json(
        { success: false, error: "Recipient email address is required." },
        { status: 400 }
      );
    }

    if (!subject || !body) {
      return NextResponse.json(
        { success: false, error: "Subject and message body are required." },
        { status: 400 }
      );
    }

    const session = await getSession().catch(() => null);
    const actor = session?.username || "admin";

    const transporter = getSmtpTransporter();
    const fromEmail = process.env.SMTP_USER || "noreply@salesoutreach.ai";

    await transporter.sendMail({
      from: `"Sales Outreach Portal" <${fromEmail}>`,
      to,
      subject,
      text: body,
    });

    const { log, excelInfo } = await recordOutreachAndSync({
      leadId,
      companyName,
      contactName,
      to,
      subject,
      body,
      channel: "SMTP",
      status: "SENT",
      actor,
    });

    return NextResponse.json({
      success: true,
      message: `Email sent to ${to} and saved to ${excelInfo.relativePath}`,
      log,
      excelPath: excelInfo.relativePath,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const status = message.includes("SMTP credentials not fully configured") ? 400 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
