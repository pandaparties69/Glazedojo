"use client";
import Link from "next/link";
import { useState } from "react";
import type { Glaze } from "../lib/types";
import { GlazeDetail } from "./GlazeDetail";

export function AdminQueue({ initial }: { initial: Glaze[] }) {
  const [items, setItems] = useState(initial);
  const [error, setError] = useState("");

  async function act(id: string, action: "approve" | "reject") {
    setError("");
    const res = await fetch(`/api/admin/glazes/${encodeURIComponent(id)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) });
    if (!res.ok) return setError((await res.json().catch(() => ({}))).error ?? "That didn't work. Try again.");
    setItems((xs) => xs.filter((g) => g.id !== id));
  }

  if (!items.length) return <div className="empty">Nothing to review. New posts from new members will show up here.</div>;
  return (
    <div style={{ display: "grid", gap: 20 }}>
      {error && <p className="err" role="alert">{error}</p>}
      {items.map((g) => (
        <section key={g.id} className="qitem">
          <p className="banner">{g.status === "hidden" ? "Hidden after reports. " : "Waiting for review. "}{g.reviewReason}</p>
          <GlazeDetail glaze={g} actions={
            <div className="row">
              <button className="btn pri" type="button" onClick={() => act(g.id, "approve")}>{g.status === "hidden" ? "Restore to feed" : "Approve"}</button>
              <button className="btn" type="button" onClick={() => act(g.id, "reject")}>{g.status === "hidden" ? "Remove" : "Reject"}</button>
              <Link className="btn" href={`/glaze/${encodeURIComponent(g.id)}/edit`}>Edit</Link>
            </div>
          } />
        </section>
      ))}
    </div>
  );
}
