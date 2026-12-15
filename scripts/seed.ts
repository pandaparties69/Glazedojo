// Loads the sample glazes into Supabase. Usage: npm run seed (reads .env.local)
import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { seedGlazes } from "../lib/seed";
import { toRow } from "../lib/store";

for (const f of [".env.local", ".env"]) if (existsSync(f)) for (const line of readFileSync(f, "utf8").split("\n")) {
  const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first."); process.exit(1); }

const db = createClient(url, key, { auth: { persistSession: false } });
const { error } = await db.from("glazes").upsert(seedGlazes().map(toRow));
if (error) { console.error(error.message); process.exit(1); }
console.log("Seeded sample glazes.");
