import { NextResponse } from "next/server";
import { currentUser } from "../../../../../lib/auth";
import { getStore } from "../../../../../lib/store";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to vote." }, { status: 401 });
  const { id } = await params;
  const store = getStore();
  if ((await store.get(id))?.status !== "published") return NextResponse.json({ error: "Glaze not found." }, { status: 404 });
  return NextResponse.json(await store.toggleVote(id, user.id));
}
