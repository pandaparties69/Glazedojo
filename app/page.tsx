import { Feed } from "../components/Feed";
import { authMode, currentUser } from "../lib/auth";
import { chatEnabled } from "../lib/chatConfig";
import { getStore, usingSampleData } from "../lib/store";
import { parseFeedState } from "../lib/urlState";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const store = getStore();
  const user = await currentUser();
  const [glazes, voted, reported, mine, queue] = await Promise.all([
    store.listPublished(),
    user ? store.votedBy(user.id) : [],
    user ? store.reportedBy(user.id) : [],
    user ? store.listByAuthor(user.id) : [],
    user?.isAdmin ? store.listForReview() : [],
  ]);
  return (
    <Feed
      initialGlazes={glazes} initialVoted={voted} initialReported={reported}
      initialState={parseFeedState(await searchParams)} sampleData={usingSampleData()}
      chatEnabled={chatEnabled()} user={user} demoAuth={authMode() === "demo"}
      pendingMine={mine.filter((g) => g.status === "pending").length} queueCount={queue.length}
    />
  );
}
