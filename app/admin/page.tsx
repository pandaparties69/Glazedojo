import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminQueue } from "../../components/AdminQueue";
import { currentUser } from "../../lib/auth";
import { REPORTS_TO_HIDE, REVIEW_FIRST_POSTS } from "../../lib/moderation";
import { getStore } from "../../lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Review queue · GlazeDojo" };

export default async function Admin() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!user.isAdmin) return <main className="page"><p><Link href="/">← Back</Link></p><h1>Admins only</h1><p>Ask the site owner to add your email to ADMIN_EMAILS.</p></main>;
  const queue = await getStore().listForReview();
  return (
    <main className="page">
      <p><Link href="/">← Back to GlazeDojo</Link></p>
      <h1 style={{ fontSize: 36, margin: "12px 0 4px" }}>Review queue</h1>
      <p className="layers">A member&apos;s first {REVIEW_FIRST_POSTS} posts wait here, along with glazes or clay not on the lists. Posts reported by {REPORTS_TO_HIDE} members are hidden and land here too.</p>
      <AdminQueue initial={queue} />
    </main>
  );
}
