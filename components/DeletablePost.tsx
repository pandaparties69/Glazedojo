"use client";
import { useRouter } from "next/navigation";
import type { User } from "../lib/auth";
import type { Glaze } from "../lib/types";
import { PostActions } from "./PostActions";

/** Edit and Delete on the post's own page, which has to go somewhere else once the post is gone. */
export function DeletablePost({ glaze, user }: { glaze: Glaze; user: User | null }) {
  const router = useRouter();
  return <PostActions glaze={glaze} user={user} onDeleted={() => { router.replace(user?.id === glaze.authorId ? "/my-glazes" : "/"); router.refresh(); }} />;
}
