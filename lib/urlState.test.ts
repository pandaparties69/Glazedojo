import { expect, it } from "vitest";
import { feedStateToSearch, parseFeedState } from "./urlState";

it("round-trips feed state through the URL", () => {
  const s = { sort: "rising" as const, query: "blue", filters: { cone: ["6", "10"], modifier: ["flux"] } };
  const qs = feedStateToSearch(s);
  const sp: Record<string, string[]> = {};
  new URLSearchParams(qs).forEach((v, k) => (sp[k] ??= []).push(v));
  expect(parseFeedState(sp)).toEqual(s);
});

it("falls back to popular for unknown sorts", () => {
  expect(parseFeedState({ sort: "hot" }).sort).toBe("popular");
});
