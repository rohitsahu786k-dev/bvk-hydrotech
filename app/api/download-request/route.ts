import { NextResponse } from "next/server";
import { mailConfigured, sendMail } from "@/lib/mail";
import { SITE_EMAIL, wordpressOrigin } from "@/lib/site";

/**
 * "Get it on your email" for brochures and datasheets.
 *
 * The visitor gives an email address and consent; the document link is mailed
 * to that address and the request is mailed to the BVK team as a lead. It is
 * also saved in the WordPress leads list, like every other lead. Until
 * SMTP_* is set in the environment, nothing can be mailed: the request is
 * logged and the visitor is shown the document link on screen instead, so no
 * one is left without the file.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The leads plugin requires these fields; this form only asks for an email. */
const NOT_ASKED = "Not provided";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://bvkhydrotech.com").replace(/\/$/, "");
}

/** Only brochures the site already serves: /media/*.pdf or a PDF on the WordPress origin. */
function absoluteFileUrl(file: string): string | null {
  if (file.length > 500) return null;
  if (file.startsWith("/media/")) {
    if (file.includes("..") || file.includes("?") || file.includes("#") || !/\.pdf$/i.test(file)) return null;
    return `${siteUrl()}${file}`;
  }
  try {
    const url = new URL(file);
    if (url.origin === wordpressOrigin() && /\.pdf$/i.test(url.pathname)) return url.toString();
  } catch {
    /* not a URL */
  }
  return null;
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Saves the request in the WordPress "BVK Download Leads" list. A failure is
 * logged and never blocks the visitor from getting the document.
 */
async function storeLead(lead: Record<string, unknown>) {
  const wpUrl = process.env.NEXT_PUBLIC_WORDPRESS_URL;
  const apiKey = process.env.BVK_LEADS_API_KEY;
  if (!wpUrl || !apiKey) {
    console.error("[download-request] Lead storage is not configured.");
    return;
  }
  try {
    const upstream = await fetch(`${wpUrl.replace(/\/$/, "")}/index.php?bvk_lead_capture=1`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Bvk-Key": apiKey },
      body: JSON.stringify(lead),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => "");
      throw new Error(`Backend responded ${upstream.status}: ${detail.slice(0, 200)}`);
    }
    console.info("[download-request] lead stored in WordPress");
  } catch (error) {
    console.error("[download-request] Failed to store lead in WordPress:", error);
  }
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }

  const text = (key: string, max: number) => String(body[key] ?? "").trim().slice(0, max);

  // Honeypot: a field people never see and bots fill.
  if (text("website", 200)) return NextResponse.json({ ok: true, delivered: true });

  const email = text("email", 254);
  const title = text("title", 200) || "BVK Hydrotech document";
  const page = text("page", 300);
  const file = absoluteFileUrl(text("file", 500));

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ ok: false, error: "Please tick the consent box to continue." }, { status: 400 });
  }
  if (!file) {
    return NextResponse.json({ ok: false, error: "That document is not available." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  const lead = { receivedAt: new Date().toISOString(), email, title, file, page, consent: true };
  console.info("[download-request]", JSON.stringify(lead));

  await storeLead({
    type: "download",
    name: NOT_ASKED,
    company: NOT_ASKED,
    email,
    phone: NOT_ASKED,
    documentTitle: title,
    documentUrl: file,
    pageUrl: page,
    message: "",
    consent: true,
    utmSource: text("utmSource", 200),
    utmMedium: text("utmMedium", 200),
    utmCampaign: text("utmCampaign", 200),
  });

  if (!mailConfigured()) {
    return NextResponse.json({ ok: true, delivered: false, fallbackUrl: file });
  }

  const team = process.env.CONTACT_EMAIL_TO || SITE_EMAIL;
  const [toVisitor, toTeam] = await Promise.allSettled([
    sendMail({
      to: email,
      replyTo: team,
      subject: `Your document from BVK Hydrotech: ${title}`,
      text: `Thank you for your interest in BVK Hydrotech.\n\nYour document, ${title}:\n${file}\n\nIf you have a requirement, reply to this email or write to ${team}.\n\nBVK Hydrotech India Pvt. Ltd.`,
      html: `<p>Thank you for your interest in BVK Hydrotech.</p><p>Your document, <strong>${escapeHtml(title)}</strong>:<br><a href="${escapeHtml(file)}">${escapeHtml(file)}</a></p><p>If you have a requirement, reply to this email or write to <a href="mailto:${escapeHtml(team)}">${escapeHtml(team)}</a>.</p><p>BVK Hydrotech India Pvt. Ltd.</p>`,
    }),
    sendMail({
      to: team,
      replyTo: email,
      subject: `Document request: ${title}`,
      text: `A visitor requested a document by email.\n\nEmail: ${email}\nDocument: ${title}\nFile: ${file}\nPage: ${page || "-"}\nTime: ${lead.receivedAt}\nConsent given: yes`,
    }),
  ]);

  if (toTeam.status === "rejected") console.error("[download-request] team mail failed:", toTeam.reason);
  if (toVisitor.status === "rejected") {
    console.error("[download-request] visitor mail failed:", toVisitor.reason);
    return NextResponse.json({ ok: true, delivered: false, fallbackUrl: file });
  }

  return NextResponse.json({ ok: true, delivered: true });
}
