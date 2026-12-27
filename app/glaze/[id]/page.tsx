import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GlazeDetail } from "../../../components/GlazeDetail";
import { DeletablePost } from "../../../components/DeletablePost";
import { currentUser } from "../../../lib/auth";
import { getStore } from "../../../lib/store";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

/** Unpublished posts are visible only to their author (linked from "Your glazes") and admins. */
async function visibleGlaze(id: string) {
  const g = await getStore().get(id);
  if (!g) return null;
  if (g.status === "published") return g;
  const user = await currentUser();
  return user && (user.isAdmin || (user.id === g.authorId)) ? g : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await visibleGlaze((await params).id);
  return { title: g ? `${g.title} · GlazeDojo` : "Glaze not found · GlazeDojo" };
}

export default async function GlazePage({ params }: Props) {
  const glaze = await visibleGlaze((await params).id);
  if (!glaze) notFound();
  const user = await currentUser();
  return (
    <main className="page">
      <p><Link href="/">← Back to GlazeDojo</Link></p>
      {glaze.status !== "published" && <p className="banner">This post is {glaze.status === "pending" ? "waiting for review" : glaze.status === "rejected" ? "not approved" : glaze.status} and isn&apos;t in the public feed.</p>}
      <GlazeDetail glaze={glaze} actions={<div className="row"><Link className="btn" href={`/?cone=${glaze.cone}${glaze.colors.slice(0, 2).map((c) => `&color=${c}`).join("")}`}>Show similar</Link><DeletablePost glaze={glaze} user={user} /></div>} />
    </main>
  );
}
