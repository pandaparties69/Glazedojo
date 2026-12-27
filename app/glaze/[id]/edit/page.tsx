import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { EditForm } from "../../../../components/EditForm";
import { currentUser } from "../../../../lib/auth";
import { canEdit } from "../../../../lib/moderation";
import { getStore } from "../../../../lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit post · GlazeDojo" };

export default async function EditGlaze({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/login");
  const glaze = await getStore().get((await params).id);
  if (!glaze || !canEdit(user, glaze)) notFound();
  return (
    <main className="page">
      <p><Link href={`/glaze/${encodeURIComponent(glaze.id)}`}>← Back to the post</Link></p>
      <EditForm glaze={glaze} isAdmin={user.isAdmin} />
    </main>
  );
}
