/**
 * Contact-form notifications (server-side only — never import in a client
 * component, these read secret environment variables).
 *
 * 1. EMAIL (primary, free): Resend free tier (3,000 emails/month).
 *    Env: RESEND_API_KEY        from https://resend.com → API Keys
 *         CONTACT_TO_EMAIL      where alerts go
 *                               (default sajidawajid867@gmail.com)
 *         CONTACT_FROM_EMAIL    sender (default onboarding@resend.dev,
 *                               which works immediately; after you verify
 *                               your own domain in Resend, use e.g.
 *                               hello@yourdomain.com)
 *    The visitor's address is set as Reply-To, so hitting "Reply" in your
 *    inbox answers the client directly.
 *
 * 2. WHATSAPP ALERT (optional, free): CallMeBot.
 *    Env: CALLMEBOT_PHONE       your number, international format
 *         CALLMEBOT_APIKEY      the key CallMeBot sends you (see README)
 *
 * Both are best-effort: they never throw and never block a successful
 * form submission. The inquiry is always saved to the database first;
 * a missing key or a failed send is only logged on the server.
 */

export type InquiryNotification = {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  receivedAt: Date;
};

const DEFAULT_TO = "sajidawajid867@gmail.com";
const DEFAULT_FROM = "onboarding@resend.dev";
const TIMEOUT_MS = 8_000;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Header values must never contain CR/LF (header-injection guard). */
function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 160);
}

function formatTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Karachi",
    }).format(date) + " (Pakistan time)";
  } catch {
    return date.toISOString();
  }
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

export type NotifyResult = "sent" | "skipped" | "failed";

/** Email the owner about a new inquiry via Resend. Never throws. */
export async function sendInquiryEmail(inquiry: InquiryNotification): Promise<NotifyResult> {
  const apiKey = (process.env.RESEND_API_KEY ?? "").trim();
  if (!apiKey) {
    console.warn("[notify] RESEND_API_KEY is not set — inquiry saved to DB, no email sent.");
    return "skipped";
  }
  const to = headerSafe(process.env.CONTACT_TO_EMAIL ?? "") || DEFAULT_TO;
  const fromRaw = headerSafe(process.env.CONTACT_FROM_EMAIL ?? "") || DEFAULT_FROM;
  const from = fromRaw.includes("<")
    ? fromRaw
    : `Sajida Wajid Portfolio <${fromRaw}>`;
  const when = formatTime(inquiry.receivedAt);
  const subject = headerSafe(
    `New portfolio inquiry — ${inquiry.name} (${inquiry.projectType})`,
  );

  const text = [
    "Assalam-o-Alaikum Sajida,",
    "",
    "A visitor just sent your portfolio contact form:",
    "",
    `Name:     ${inquiry.name}`,
    `Email:    ${inquiry.email}`,
    `Subject:  ${inquiry.projectType}`,
    `Budget:   ${inquiry.budget || "Not specified"}`,
    `Received: ${when}`,
    "",
    "Message:",
    inquiry.message,
    "",
    "Reply to this email to answer the client directly.",
    "The inquiry is also saved in your /admin inbox.",
  ].join("\n");

  const row = (label: string, value: string) =>
    `<tr><td style="padding:6px 14px 6px 0;color:#8a8a9a;font-weight:700;white-space:nowrap;vertical-align:top">${label}</td>` +
    `<td style="padding:6px 0;color:#16161c">${escapeHtml(value)}</td></tr>`;
  const html =
    `<div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;padding:24px">` +
    `<h2 style="margin:0 0 4px;color:#16161c">New portfolio inquiry</h2>` +
    `<p style="margin:0 0 18px;color:#55556a">A visitor just sent your contact form — here is who contacted you:</p>` +
    `<table style="border-collapse:collapse;font-size:15px">` +
    row("Name", inquiry.name) +
    row("Email", inquiry.email) +
    row("Subject", inquiry.projectType) +
    row("Budget", inquiry.budget || "Not specified") +
    row("Received", when) +
    `</table>` +
    `<div style="margin-top:18px;padding:16px 18px;background:#fff0f5;border:1px solid #ffd3e2;border-radius:12px;white-space:pre-wrap;color:#16161c;font-size:15px;line-height:1.6">${escapeHtml(inquiry.message)}</div>` +
    `<p style="margin-top:18px;color:#55556a;font-size:14px">Reply to this email to answer the client directly. The inquiry is also saved in your /admin inbox.</p>` +
    `</div>`;

  try {
    const res = await fetchWithTimeout("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: inquiry.email,
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 300);
      console.error(`[notify] Resend email failed (${res.status}): ${detail}`);
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error("[notify] Resend email failed:", err instanceof Error ? err.message : err);
    return "failed";
  }
}

/**
 * Optional WhatsApp alert to the owner via the free CallMeBot API.
 * Requires one-time activation (see README). Never throws.
 */
export async function sendInquiryWhatsAppAlert(
  inquiry: InquiryNotification,
): Promise<NotifyResult> {
  const phone = (process.env.CALLMEBOT_PHONE ?? "").replace(/[^\d+]/g, "");
  const apiKey = (process.env.CALLMEBOT_APIKEY ?? "").trim();
  if (!phone || !apiKey) return "skipped";

  const text = [
    "New portfolio inquiry!",
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Subject: ${inquiry.projectType}`,
    inquiry.budget ? `Budget: ${inquiry.budget}` : "",
    `Time: ${formatTime(inquiry.receivedAt)}`,
    "",
    inquiry.message.slice(0, 600),
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 950);

  const url =
    `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}` +
    `&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apiKey)}`;
  try {
    const res = await fetchWithTimeout(url, { method: "GET" });
    if (!res.ok) {
      console.error(`[notify] CallMeBot WhatsApp alert failed (${res.status}).`);
      return "failed";
    }
    return "sent";
  } catch (err) {
    console.error(
      "[notify] CallMeBot WhatsApp alert failed:",
      err instanceof Error ? err.message : err,
    );
    return "failed";
  }
}

/**
 * Fire both notifications in parallel. Always resolves — a notification
 * problem must never turn a saved inquiry into a visitor-facing error.
 */
export async function notifyOwner(inquiry: InquiryNotification): Promise<{
  email: NotifyResult;
  whatsapp: NotifyResult;
}> {
  const [email, whatsapp] = await Promise.all([
    sendInquiryEmail(inquiry).catch(() => "failed" as const),
    sendInquiryWhatsAppAlert(inquiry).catch(() => "failed" as const),
  ]);
  return { email, whatsapp };
}
