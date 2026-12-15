import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "../../../../../lib/auth";
import { statusAfterAdmin } from "../../../../../lib/moderation";
import { getStore } from "../../../../../lib/store";

const Body = z.object({ action: z.enum(["approve", "reject"]) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user?.isAdmin) return NextResponse.json({ error: "Admins only." }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  const { id } = await params;
  const store = getStore();
  if (!(await store.get(id))) return NextResponse.json({ error: "Glaze not found." }, { status: 404 });
  const status = statusAfterAdmin(parsed.data.action);
  await store.setStatus(id, status);
  return NextResponse.json({ status });
}
