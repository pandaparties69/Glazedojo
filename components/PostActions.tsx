"use client";
import Link from "next/link";
import { useState } from "react";
import type { User } from "../lib/auth";
import { canDelete, canEdit } from "../lib/moderation";
import type { Glaze } from "../lib/types";

/** Edit and Delete for a post's author and for admins. Shows nothing to anyone else. */
export function PostActions({ glaze, user, onDeleted }: { glaze: Glaze; user: User | null; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = encodeURIComponent(glaze.id);
  if (!canDelete(user, glaze)) return null;

  async function remove() {
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/glazes/${url}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error);
      onDeleted();
    } catch (err) { setError((err instanceof Error && err.message) || "Couldn't delete the post. Try again."); setBusy(false); }
  }

  if (confirming) {
    return (
      <div className="report" role="group" aria-label="Confirm delete">
        <span>Delete this post, its photo and its votes? This can&apos;t be undone.</span>
        <button className="btn danger" type="button" disabled={busy} onClick={remove}>{busy ? "Deleting…" : "Delete post"}</button>
        <button className="btn" type="button" disabled={busy} autoFocus onClick={() => setConfirming(false)}>Keep it</button>
        {error && <span className="err" role="alert">{error}</span>}
      </div>
    );
  }
  return (
    <>
      {canEdit(user, glaze) && <Link className="btn" href={`/glaze/${url}/edit`}>Edit</Link>}
      <button className="btn" type="button" onClick={() => setConfirming(true)}>Delete</button>
    </>
  );
}
