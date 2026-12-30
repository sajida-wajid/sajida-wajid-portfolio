/**
 * Creates the database tables (runs database/schema.sql).
 *
 * Usage:
 *   1. Put DATABASE_URL in a file named .env.local (see .env.example), or
 *      set it in your terminal.
 *   2. Run:  npm run db:setup
 *
 * You can also skip this script and paste database/schema.sql into the
 * Neon SQL Editor instead — same result.
 */
import { readFileSync, existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

// Tiny .env.local reader (no extra dependency needed)
if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*DATABASE_URL\s*=\s*(.+?)\s*$/);
    if (m) process.env.DATABASE_URL = m[1].replace(/^["']|["']$/g, "");
  }
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env.local and fill it in first.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const schema = readFileSync("database/schema.sql", "utf8");

// The Neon HTTP driver runs one statement at a time. Split on semicolons
// that end a line, keeping the trigger function body ($$ ... $$) together.
const statements = [];
let current = "";
let inDollar = false;
for (const line of schema.split("\n")) {
  if (line.trim().startsWith("--")) continue;
  if ((line.match(/\$\$/g) ?? []).length % 2 === 1) inDollar = !inDollar;
  current += line + "\n";
  if (!inDollar && line.trimEnd().endsWith(";")) {
    statements.push(current.trim());
    current = "";
  }
}
if (current.trim()) statements.push(current.trim());

for (const statement of statements) {
  await sql.query(statement);
  console.log("OK:", statement.split("\n")[0].slice(0, 70));
}
console.log("\nDatabase is ready. The inquiries table exists.");
