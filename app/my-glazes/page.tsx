import Link from "next/link";
import { redirect } from "next/navigation";
import { GlazePicture } from "../../components/Pot";
import { currentUser } from "../../lib/auth";
import { canEdit } from "../../lib/moderation";
import { timeAgo } from "../../lib/format";
import { getStore } from "../../lib/store";
import type { GlazeStatus } from "../../lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your glazes · GlazeDojo" };

const STATUS: Record<GlazeStatus, string> = { published: "Published", pending: "Waiting for review", hidden: "Hidden after reports", rejected: "Not approved" };

export default async function MyGlazes() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const glazes = await getStore().listByAuthor(user.id);
  return (
    <main className="page">
      <p><Link href="/">← Back to GlazeDojo</Link></p>
      <h1 style={{ fontSize: 36, margin: "12px 0 4px" }}>Your glazes</h1>
      <p className="layers">Signed in as {user.name} · {glazes.length} glaze{glazes.length === 1 ? "" : "s"} shared</p>
      <p><Link className="btn pri" href="/?share=1">Share a glaze</Link></p>
      {glazes.length === 0 ? <div className="empty">You haven&apos;t shared any glazes yet. Your uploads will show up here.</div> : (
        <div className="grid">
          {glazes.map((g) => (
            <div key={g.id} className="card">
              <Link className="cardlink" href={`/glaze/${encodeURIComponent(g.id)}`}>
              <span className="pic"><GlazePicture glaze={g} /></span>
              <div className="cb">
                <h3>{g.title}</h3>
                <div className="layers">{g.layers.map((l) => l.name).join(" → ")}</div>
                <div className="meta"><span className={`tag${g.status === "published" ? "" : " c"}`}>{STATUS[g.status]}</span></div>
              </div>
              </Link>
              <div className="foot"><span>{timeAgo(g.createdAt)} · ▲ {g.votes}</span>{canEdit(user, g) && <Link className="link" href={`/glaze/${encodeURIComponent(g.id)}/edit`} aria-label={`Edit ${g.title}`}>Edit</Link>}</div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
