import { Feed } from "../components/Feed";
import { getStore, usingSampleData } from "../lib/store";
import { parseFeedState } from "../lib/urlState";
import { voterId } from "../lib/voter";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const store = getStore();
  const voter = await voterId();
  const [glazes, voted] = await Promise.all([store.list(), voter ? store.votedBy(voter) : Promise.resolve([])]);
  return <Feed initialGlazes={glazes} initialVoted={voted} initialState={parseFeedState(await searchParams)} sampleData={usingSampleData()} />;
}
