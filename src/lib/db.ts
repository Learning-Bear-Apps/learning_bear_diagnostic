import { neon } from "@neondatabase/serverless";

// Neon over HTTP: no connection pool to manage, suits short-lived Vercel functions.
// DATABASE_URL points at the `learning_bear_leads` database (schema: db/schema.sql).
let client: ReturnType<typeof neon> | null = null;

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  client ??= neon(url);
  return client;
}
