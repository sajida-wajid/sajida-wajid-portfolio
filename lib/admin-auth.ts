/**
 * Owner (/admin) authentication — server-side only.
 *
 * - The password lives only in the ADMIN_PASSWORD environment variable.
 * - Comparisons are timing-safe (both sides hashed to a fixed length
 *   first, so neither length nor content leaks through timing).
 * - A successful login sets an httpOnly, SameSite=Strict session cookie
 *   (Secure in production) holding an HMAC-signed expiry — the password
 *   itself is never stored in the browser.
 * - The legacy `x-admin-password` header is still accepted for API use.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "sw_admin_session";
export const ADMIN_SESSION_HOURS = 12;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

/** Timing-safe check of a candidate password against ADMIN_PASSWORD. */
export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected || !candidate) return false;
  return safeEqual(candidate, expected);
}

function sign(payload: string): string {
  const secret = process.env.ADMIN_PASSWORD ?? "";
  return createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
}

/** Session token: "<expiry-ms>.<hmac>" — no password material inside. */
export function createAdminSession(): string {
  const expiry = String(Date.now() + ADMIN_SESSION_HOURS * 60 * 60 * 1000);
  return `${expiry}.${sign(`sw-admin-v1.${expiry}`)}`;
}

export function verifyAdminSession(token: string | undefined | null): boolean {
  if (!token || !(process.env.ADMIN_PASSWORD ?? "")) return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const expiry = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!/^\d{10,16}$/.test(expiry)) return false;
  if (Number(expiry) < Date.now()) return false;
  return safeEqual(signature, sign(`sw-admin-v1.${expiry}`));
}

function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0 && part.slice(0, eq).trim() === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}

/** True when the request carries a valid admin session or password header. */
export function isAdminRequest(request: Request): boolean {
  if (verifyAdminSession(cookieValue(request, ADMIN_COOKIE))) return true;
  const header = request.headers.get("x-admin-password");
  return header ? verifyAdminPassword(header) : false;
}

/** Set-Cookie value for a fresh session (or an expired one when clearing). */
export function adminSessionCookie(clear = false): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const value = clear ? "" : createAdminSession();
  const maxAge = clear ? 0 : ADMIN_SESSION_HOURS * 60 * 60;
  return (
    `${ADMIN_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict` +
    `${secure}; Max-Age=${maxAge}`
  );
}
