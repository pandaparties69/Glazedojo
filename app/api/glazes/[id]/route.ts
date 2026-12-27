import { NextResponse } from "next/server";
import { currentUser } from "../../../../lib/auth";
import { canDelete, canEdit, reviewAfterEdit } from "../../../../lib/moderation";
import { getStore } from "../../../../lib/store";
import { NewGlazeSchema } from "../../../../lib/validate";

type Ctx = { params: Promise<{ id: string }> };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Edits a post. Takes every field except the photo, as JSON. */
export async function PUT(req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail("Sign in to edit a post.", 401);
  const store = getStore();
  const before = await store.get((await params).id);
  // The same answer for missing and off-limits posts, so this can't be used to find unpublished ones.
  if (!before || !canEdit(user, before)) return fail("You can't edit this post.", 404);
  const parsed = NewGlazeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Some fields are missing.", 400);

  const approvedPosts = before.authorId ? await store.approvedCount(before.authorId) : 0;
  const glaze = await store.update(before, parsed.data, reviewAfterEdit(before, parsed.data, { isAdmin: user.isAdmin, approvedPosts }));
  if (!glaze) return fail("This post changed while you were editing. Reload the page and try again.", 409);
  return NextResponse.json({ glaze });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail("Sign in to delete a post.", 401);
  const store = getStore();
  const glaze = await store.get((await params).id);
  if (!glaze || !canDelete(user, glaze)) return fail("You can't delete this post.", 404);
  await store.remove(glaze);
  return NextResponse.json({ deleted: true });
}
