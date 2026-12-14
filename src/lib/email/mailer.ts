import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";
import { renderProcurementInsightsEmail } from "./template";
import { fetchProcurementInsightsData } from "./procurementData";

export interface SendEmailOptions {
  to: string;
  name?: string;
  frequency?: "WEEKLY" | "TWICE_MONTHLY" | "MONTHLY";
  subject?: string;
  appUrl?: string;
}

export function getSmtpTransporter() {
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  const isGmail = /@(gmail|googlemail)\.com$/i.test(user);
  const host = process.env.SMTP_HOST || (isGmail ? "smtp.gmail.com" : "smtp.titan.email");
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  if (!user || !pass) {
    throw new Error(
      "SMTP credentials not fully configured. Please set SMTP_USER and SMTP_PASS in your environment (.env.local)."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; message: string }> {
  try {
    const transporter = getSmtpTransporter();
    await transporter.verify();
    return { ok: true, message: "SMTP server connected successfully." };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, message };
  }
}

export async function sendProcurementEmail(options: SendEmailOptions) {
  const transporter = getSmtpTransporter();
  const recipientName = options.name || options.to.split("@")[0];
  const frequency = options.frequency || "TWICE_MONTHLY";

  // Gather aggregated procurement data from MongoDB
  const data = await fetchProcurementInsightsData(recipientName, frequency);

  // Use newly added email logo (email logo.png / email-logo.png)
  const newLogoPath = path.join(process.cwd(), "public", "email logo.png");
  const emailLogoPath = path.join(process.cwd(), "public", "email", "email-logo.png");
  const optLogoPath = path.join(process.cwd(), "public", "email", "logo-opt.png");
  const logoPath = fs.existsSync(newLogoPath)
    ? newLogoPath
    : fs.existsSync(emailLogoPath)
    ? emailLogoPath
    : optLogoPath;

  const attachments: Array<{ filename: string; path: string; cid: string }> = [];

  if (fs.existsSync(logoPath)) {
    attachments.push({
      filename: "logo.png",
      path: logoPath,
      cid: "gasco_logo",
    });
  }

  // Public URL resolution for public/ assets (e.g. /email/bg.jpg)
  const configuredUrl =
    options.appUrl ||
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "https://procurement.gascoai.com";

  let publicAppUrl = "";
  if (configuredUrl) {
    publicAppUrl = configuredUrl.startsWith("http")
      ? configuredUrl
      : `https://${configuredUrl}`;
  }
  publicAppUrl = publicAppUrl.replace(/\/+$/, "");

  // Accessed via public folder URL (on deployed Vercel, uses first-party /email/bg.jpg;
  // on localhost testing, falls back to public CDN so external webmail can reach it)
  const bgSrc =
    publicAppUrl && !publicAppUrl.includes("localhost")
      ? `${publicAppUrl}/email/bg.jpg`
    : publicAppUrl.includes("localhost")
      ? "https://iili.io/nvuzlJn.jpg"
      : publicAppUrl
      ? `${publicAppUrl}/email/bg.jpg`
      : "/email/bg.jpg";

  const logoSrc = attachments.some((a) => a.cid === "gasco_logo")
    ? "cid:gasco_logo"
    : publicAppUrl
    ? `${publicAppUrl}/email/email-logo.png`
    : "/email/email-logo.png";

  // Render responsive HTML template
  const html = renderProcurementInsightsEmail({
    ...data,
    logoSrc,
    bgSrc,
  });

  const from =
    process.env.SMTP_FROM ||
    `"GASCO Procurement" <${process.env.SMTP_USER || "support@gascoai.com"}>`;

  const subject =
    options.subject ||
    `GASCO Engineering – Procurement Insights (${data.dateRangeText})`;

  const info = await transporter.sendMail({
    from,
    to: options.to,
    subject,
    html,
    attachments,
  });

  return info;
}
