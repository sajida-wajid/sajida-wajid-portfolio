import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

/**
 * Database connection — Neon PostgreSQL (free tier).
 *
 * Uses the DATABASE_URL environment variable only — never put a real
 * connection string in code. On Neon, copy the connection string from
 * your project dashboard; prefer the POOLED string (its host contains
 * "-pooler", e.g. ep-xxxx-pooler.region.aws.neon.tech) so many
 * serverless requests share connections safely. Keep "?sslmode=require"
 * at the end so the connection is always encrypted. See README.md.
 *
 * The Neon serverless driver talks to Postgres over HTTPS, which suits
 * Vercel's serverless functions (no long-lived connection pool to manage),
 * and every query in this project is parameterised (tagged templates),
 * so user input can never become SQL.
 */
let client: NeonQueryFunction<false, false> | null = null;

export function getSql(): NeonQueryFunction<false, false> | null {
  const url = (process.env.DATABASE_URL ?? "").trim();
  if (!url) return null;
  if (!client) client = neon(url);
  return client;
}

export { isAdminRequest as isAdmin } from "./admin-auth";
