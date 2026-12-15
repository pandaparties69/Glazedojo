import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "../../../../../lib/auth";
import { getStore } from "../../../../../lib/store";
import { REPORT_REASONS } from "../../../../../lib/validate";

const Body = z.object({ reason: z.enum(REPORT_REASONS) });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to report a post." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Pick a reason." }, { status: 400 });
  const { id } = await params;
  const store = getStore();
  const g = await store.get(id);
  if (g?.status !== "published") return NextResponse.json({ error: "Glaze not found." }, { status: 404 });
  if (g.authorId === user.id) return NextResponse.json({ error: "You can't report your own post." }, { status: 400 });
  const r = await store.report(id, user.id, parsed.data.reason);
  return NextResponse.json({ hidden: r.status === "hidden", alreadyReported: r.alreadyReported });
}
