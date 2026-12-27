"use client";
import { useRef } from "react";

/** The whole photo in its own proportions. Clicking it opens it as large as the screen allows. */
export function PhotoZoom({ src, title }: { src: string; title: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="pic photo" type="button" aria-label={`Expand photo: ${title}`} onClick={() => ref.current?.showModal()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`Photo: ${title}`} />
        <span className="expand" aria-hidden="true">⤢ Expand</span>
      </button>
      <dialog ref={ref} className="zoom" aria-label={`Photo: ${title}`} onClick={() => ref.current?.close()}>
        <button className="x" type="button" aria-label="Close photo">×</button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`Photo: ${title}`} />
      </dialog>
    </>
  );
}
