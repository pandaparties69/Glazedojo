// Writes supabase/seed.sql with the sample glazes, for the Supabase SQL editor or `supabase db reset`.
// Usage: npx tsx scripts/seed-sql.ts
import { writeFileSync } from "node:fs";
import { seedGlazes } from "../lib/seed";
import { toRow } from "../lib/store";

const json = JSON.stringify(seedGlazes().map(toRow)).replace(/'/g, "''");
writeFileSync("supabase/seed.sql", `-- Sample glazes (made-up potters, notes and vote counts). Safe to run more than once.
insert into public.glazes
select * from jsonb_populate_recordset(null::public.glazes, '${json}'::jsonb)
on conflict (id) do nothing;
`);
console.log("Wrote supabase/seed.sql");
