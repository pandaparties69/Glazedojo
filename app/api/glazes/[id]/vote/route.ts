import { NextResponse } from "next/server";
import { getStore } from "../../../../../lib/store";
import { voterId } from "../../../../../lib/voter";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const store = getStore();
  if (!(await store.get(id))) return NextResponse.json({ error: "Glaze not found." }, { status: 404 });
  const voter = (await voterId(true))!;
  return NextResponse.json(await store.toggleVote(id, voter));
}
