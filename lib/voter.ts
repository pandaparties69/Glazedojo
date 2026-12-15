import { cookies } from "next/headers";

/** Anonymous voter id kept in a cookie until accounts exist. */
export async function voterId(create = false): Promise<string | null> {
  const jar = await cookies();
  const existing = jar.get("gd_voter")?.value;
  if (existing && /^[0-9a-f-]{36}$/.test(existing)) return existing;
  if (!create) return null;
  const id = crypto.randomUUID();
  jar.set("gd_voter", id, { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24 * 365, path: "/" });
  return id;
}
