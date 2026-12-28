import { MAX_PHOTO_BYTES } from "./validate";

/** Longest side and JPEG quality to try, sharpest first, until the photo fits. */
const STEPS = [[3000, 0.88], [2400, 0.85], [1800, 0.8], [1200, 0.75]] as const;

/** The size to draw a photo at so its longest side is at most `maxSide`. Never enlarges. */
export function fitWithin(width: number, height: number, maxSide: number) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Browser only. Returns photos that already fit untouched, and larger ones as a smaller JPEG. */
export async function shrinkPhoto(photo: File, maxBytes = MAX_PHOTO_BYTES): Promise<File> {
  if (photo.size <= maxBytes) return photo;
  const url = URL.createObjectURL(photo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    for (const [side, quality] of STEPS) {
      const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight, side);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#fff"; // JPEG has no transparency
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (blob && blob.size <= maxBytes) return new File([blob], `${photo.name.replace(/\.[^.]*$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
    }
  } catch { /* fall through to the message below */ } finally { URL.revokeObjectURL(url); }
  throw new Error("That photo is too large and couldn't be made smaller. Try a different photo or a screenshot of it.");
}
