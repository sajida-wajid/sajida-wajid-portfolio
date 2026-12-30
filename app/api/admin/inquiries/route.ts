import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Owner-only inbox API. Authenticated by the httpOnly session cookie set
 * by POST /api/admin/login (the legacy `x-admin-password` header is also
 * accepted). Responses are never cached and never indexed.
 */

const NO_STORE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };

function denied() {
  return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401, headers: NO_STORE });
}
function noDb() {
  return NextResponse.json(
    { ok: false, error: "DATABASE_URL is not set. Add it in your hosting env vars (see README)." },
    { status: 503, headers: NO_STORE },
  );
}
function serverError() {
  return NextResponse.json(
    { ok: false, error: "Could not reach the database. Please try again in a moment." },
    { status: 500, headers: NO_STORE },
  );
}

/** GET — list inquiries, newest first. */
export async function GET(request: Request) {
  if (!isAdminRequest(request)) return denied();
  const sql = getSql();
  if (!sql) return noDb();
  try {
    const rows = (await sql`
      SELECT id, name, email, project_type, budget, message, status, created_at
      FROM inquiries ORDER BY created_at DESC, id DESC LIMIT 200
    `) as Record<string, unknown>[];
    const inquiries = rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      projectType: String(r.project_type),
      budget: String(r.budget ?? ""),
      message: String(r.message),
      status: r.status === "read" ? "read" : "new",
      created_at: new Date(String(r.created_at)).toISOString(),
    }));
    return NextResponse.json(
      {
        ok: true,
        unread: inquiries.filter((i) => i.status === "new").length,
        inquiries,
      },
      { headers: NO_STORE },
    );
  } catch (err) {
    console.error("Failed to list inquiries:", err);
    return serverError();
  }
}

/** PATCH — mark one inquiry read/new. Body: { id, status } */
export async function PATCH(request: Request) {
  if (!isAdminRequest(request)) return denied();
  const sql = getSql();
  if (!sql) return noDb();
  const body = (await request.json().catch(() => ({}))) as { id?: unknown; status?: unknown };
  const id = Number(body.id);
  const status = body.status === "read" ? "read" : body.status === "new" ? "new" : null;
  if (!Number.isInteger(id) || id <= 0 || !status) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400, headers: NO_STORE });
  }
  try {
    await sql`UPDATE inquiries SET status = ${status} WHERE id = ${id}`;
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("Failed to update inquiry:", err);
    return serverError();
  }
}

/** DELETE — remove one inquiry. Body: { id } */
export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) return denied();
  const sql = getSql();
  if (!sql) return noDb();
  const body = (await request.json().catch(() => ({}))) as { id?: unknown };
  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400, headers: NO_STORE });
  }
  try {
    await sql`DELETE FROM inquiries WHERE id = ${id}`;
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("Failed to delete inquiry:", err);
    return serverError();
  }
}
