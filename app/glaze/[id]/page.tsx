import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GlazeDetail } from "../../../components/GlazeDetail";
import { getStore } from "../../../lib/store";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await getStore().get((await params).id);
  return { title: g ? `${g.title} · GlazeDojo` : "Glaze not found · GlazeDojo" };
}

export default async function GlazePage({ params }: Props) {
  const glaze = await getStore().get((await params).id);
  if (!glaze) notFound();
  return (
    <main className="page">
      <p><Link href="/">← Back to GlazeDojo</Link></p>
      <GlazeDetail glaze={glaze} actions={<div className="row"><Link className="btn" href={`/?cone=${glaze.cone}${glaze.colors.slice(0, 2).map((c) => `&color=${c}`).join("")}`}>Show similar</Link></div>} />
    </main>
  );
}
