import { NextResponse, after } from "next/server";
import { getSql } from "@/lib/db";
import { notifyOwner } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROJECT_TYPES = [
  "Business website",
  "Web application / portal",
  "E-commerce / online store",
  "WordPress site",
  "UI/UX & graphic design",
  "Something else",
] as const;

const BUDGETS = ["", "Under $300", "$300 – $800", "$800 – $2,000", "$2,000+", "Not sure yet"] as const;

const MAX_BODY_BYTES = 16_384;
const SUCCESS_MESSAGE =
  "Thank you — your project inquiry is saved. Sajida will reply by email soon.";

/** Strip control chars / angle brackets so stored text can never carry markup. */
function clean(value: string): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function cleanMultiline(value: string): string {
  return value
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function bad(error: string, status = 400, headers?: Record<string, string>) {
  return NextResponse.json({ ok: false, error }, { status, headers });
}

/**
 * POST /api/inquiries — saves a contact-form project inquiry to the
 * database, then notifies the owner by email (Resend) and, if configured,
 * WhatsApp (CallMeBot). Notification failure never fails the submission.
 *
 * Protection layers: same-origin check, body-size cap, per-IP rate limit,
 * strict validation + sanitisation, spam traps (honeypot, too-fast
 * submit, link stuffing), and durable DB rate limits
 * (3 per email/hour, 30 total/hour) with duplicate blocking.
 * All SQL is parameterised.
 */
export async function POST(request: Request) {
  // Same-origin only: a browser form on another site must not post here.
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return bad("Invalid request.", 403);
    } catch {
      return bad("Invalid request.", 403);
    }
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return bad("Invalid request.", 415);
  }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) return bad("Message is too large.", 413);

  // Fast per-IP limit (durable per-email/total limits run in the DB below).
  const ipLimit = rateLimit(`inquiry:${clientIp(request)}`, 8, 60 * 60 * 1000);
  if (!ipLimit.allowed) {
    return bad(
      "Too many messages from this connection — please wait a little, or email sajidawajid867@gmail.com directly.",
      429,
      { "Retry-After": String(ipLimit.retryAfterSeconds) },
    );
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return bad("Message is too large.", 413);
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return bad("Invalid request.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return bad("Invalid request.");
  }

  const nameRaw = typeof body.name === "string" ? body.name : "";
  const emailRaw = typeof body.email === "string" ? body.email : "";
  const projectType = typeof body.projectType === "string" ? body.projectType : "";
  const budget = typeof body.budget === "string" ? body.budget : "";
  const messageRaw = typeof body.message === "string" ? body.message : "";
  const refCode = typeof body.refCode === "string" ? body.refCode : "";
  const elapsedMs = typeof body.elapsedMs === "number" ? body.elapsedMs : 0;

  if (nameRaw.trim().length < 2 || nameRaw.length > 80) {
    return bad("Please enter your name (at least 2 characters).");
  }
  const email = emailRaw.trim().toLowerCase();
  if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return bad("Please enter a valid email address.");
  }
  if (!(PROJECT_TYPES as readonly string[]).includes(projectType)) {
    return bad("Please choose a project type.");
  }
  if (!(BUDGETS as readonly string[]).includes(budget)) {
    return bad("Please choose a valid budget range.");
  }
  if (messageRaw.trim().length < 20 || messageRaw.length > 2000) {
    return bad("Tell me a little more about your project (at least 20 characters).");
  }

  // Spam traps fail silently with a success-looking response, so bots
  // learn nothing: honeypot filled, submitted faster than a person can
  // type a 20+ character message, or stuffed with links. Nothing is
  // saved and no notification is sent for trapped submissions.
  const linkCount = (messageRaw.match(/https?:\/\/|www\./gi) ?? []).length;
  if (refCode.trim() !== "" || elapsedMs < 1800 || linkCount > 3) {
    return NextResponse.json({ ok: true, message: "Thank you — your message has been received." });
  }

  const name = clean(nameRaw);
  const cleanEmail = clean(email).toLowerCase();
  const message = cleanMultiline(messageRaw);
  if (name.length < 2 || message.length < 20) {
    return bad("Please complete your name and a short project description.");
  }

  const inquiry = {
    name,
    email: cleanEmail,
    projectType,
    budget,
    message,
    receivedAt: new Date(),
  };
  const sql = getSql();

  if (!sql) {
    // No database configured yet: still try to reach the owner by
    // email/WhatsApp so no client message is lost during setup.
    const notified = await notifyOwner(inquiry);
    if (notified.email === "sent" || notified.whatsapp === "sent") {
      return NextResponse.json({ ok: true, message: SUCCESS_MESSAGE });
    }
    return bad(
      "The contact form is not connected yet. Please email sajidawajid867@gmail.com directly.",
      503,
    );
  }

  try {
    // Rate limit + duplicate check over the last hour (parameterised).
    const recent = (await sql`
      SELECT email, message FROM inquiries
      WHERE created_at >= now() - interval '1 hour'
      LIMIT 200
    `) as { email: string; message: string }[];

    if (recent.some((r) => r.email === cleanEmail && r.message === message)) {
      // Exact duplicate within the hour: accept quietly, don't store or
      // notify a second time.
      return NextResponse.json({ ok: true, message: SUCCESS_MESSAGE });
    }
    const mine = recent.filter((r) => r.email === cleanEmail).length;
    if (mine >= 3 || recent.length >= 30) {
      return bad(
        "You've already sent a few messages recently — please wait a little, or email sajidawajid867@gmail.com directly.",
        429,
      );
    }

    await sql`
      INSERT INTO inquiries (name, email, project_type, budget, message)
      VALUES (${name}, ${cleanEmail}, ${projectType}, ${budget}, ${message})
    `;
  } catch (err) {
    console.error("Failed to save inquiry:", err);
    return bad("Something went wrong while saving your message. Please email sajidawajid867@gmail.com directly.", 500);
  }

  // Saved. Notify the owner (email + optional WhatsApp) AFTER the
  // response is sent, so a slow email service never makes the visitor
  // wait. Best-effort: a missing Resend key or a failed send is logged
  // server-side only — the inquiry is already safe in the inbox.
  after(async () => {
    await notifyOwner(inquiry);
  });

  return NextResponse.json({ ok: true, message: SUCCESS_MESSAGE });
}
