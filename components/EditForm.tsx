"use client";
import { useRouter } from "next/navigation";
import type { Glaze } from "../lib/types";
import { ShareForm } from "./ShareForm";

export function EditForm({ glaze, isAdmin }: { glaze: Glaze; isAdmin: boolean }) {
  const router = useRouter();
  const page = `/glaze/${encodeURIComponent(glaze.id)}`;
  return <ShareForm glaze={glaze} skipsReview={isAdmin} onCancel={() => router.push(page)} onDone={() => { router.push(page); router.refresh(); }} />;
}
