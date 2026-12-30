import { NextResponse } from "next/server";
import {
  adminSessionCookie,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { clientIp, rateLimitHit, rateLimitPeek } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/admin/login — body { password }.
 * On success sets an httpOnly session cookie (the password itself is
 * never stored in the browser). Failed attempts are rate limited:
 * 5 tries per 15 minutes per connection.
 * DELETE /api/admin/login — logs out (clears the cookie).
 */
export async function POST(request: Request) {
  const key = `admin-login:${clientIp(request)}`;
  const limit = rateLimitPeek(key, 5);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts — please wait 15 minutes and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const body = (await request.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password.slice(0, 256) : "";
  if (!verifyAdminPassword(password)) {
    rateLimitHit(key, 15 * 60 * 1000);
    return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }

  return NextResponse.json(
    { ok: true },
    { headers: { "Set-Cookie": adminSessionCookie(), "Cache-Control": "no-store" } },
  );
}

export async function DELETE() {
  return NextResponse.json(
    { ok: true },
    { headers: { "Set-Cookie": adminSessionCookie(true), "Cache-Control": "no-store" } },
  );
}
