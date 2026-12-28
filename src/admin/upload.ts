import type { Held, Use } from "@/lib/cms/media";

export type { Held, Use };
const WIDEST = 2560, MOST = 3.8 * 1024 * 1024, MOST_ORIGINAL = 60 * 1024 * 1024;
interface Kept { item: Held; already: boolean; message: string; /** Whether the original is in private storage as well. */ original: boolean }
const blobOf = (canvas: HTMLCanvasElement, type: string, quality: number) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));

/** Draws the picture again, no wider than a large screen. Drawing it leaves behind everything else in the file, such as where it was taken. */
async function smaller(chosen: File): Promise<Blob> {
  const image = await createImageBitmap(chosen).catch(() => { throw new Error("This file could not be opened as a picture. Try a JPG or PNG."); });
  try {
    for (const [widest, quality] of [[WIDEST, 0.88], [WIDEST, 0.74], [1800, 0.74]]) {
      const scale = Math.min(1, widest / Math.max(image.width, image.height)), canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
      let made = await blobOf(canvas, "image/webp", quality);
      // Safari cannot make a WebP. The site turns this into one.
      if (made?.type !== "image/webp") made = await blobOf(canvas, "image/jpeg", 0.9);
      if (made && made.size <= MOST) return made;
    }
  } finally { image.close(); }
  throw new Error("This picture stays too large, even when made smaller.");
}
const told = async (response: Response) => (await response.json().catch(() => ({ message: "The answer could not be read. You may have been signed out." }))) as { message: string; [more: string]: unknown };

/** Adds one picture to the library, or puts it in the place of another. The original follows it into private storage. */
export async function upload(chosen: File, replace?: string): Promise<Kept> {
  const small = await smaller(chosen), ask = new URLSearchParams({ name: chosen.name.replace(/\.\w+$/, ""), type: chosen.type, ...(replace ? { replace } : {}) });
  const response = await fetch(`/api/admin/media?${ask}`, { method: "POST", headers: { "Content-Type": small.type }, body: small }).catch(() => { throw new Error("There is no connection."); }), answer = await told(response);
  if (!response.ok) throw new Error(answer.message);
  const item = answer.item as Held, follow = answer.original as { key: string; to: string } | null;
  let original = item.original;
  if (follow) {
    try {
      if (chosen.size > MOST_ORIGINAL) throw new Error();
      const note = `/api/admin/media/${item.id}/original?key=${encodeURIComponent(follow.key)}`;
      if (!follow.to.startsWith("/")) { const sent = await fetch(follow.to, { method: "PUT", headers: { "Content-Type": chosen.type }, body: chosen }); if (!sent.ok) throw new Error(); }
      original = (await fetch(note, { method: "PUT", body: follow.to.startsWith("/") ? chosen : null })).ok;
    } catch { original = false; }
  }
  return { item: { ...item, original }, already: answer.already === true, message: answer.message, original };
}
export async function ask<T>(address: string, init?: RequestInit): Promise<{ ok: boolean; message: string } & Partial<T>> {
  try { const response = await fetch(address, init); return { ...(await told(response)), ok: response.ok } as { ok: boolean; message: string } & Partial<T>; }
  catch { return { ok: false, message: "There is no connection." } as { ok: boolean; message: string } & Partial<T>; }
}
/** Adds many, two at a time, and says how each one went. */
export async function uploadAll(files: File[], each: (done: number, item: Held | null, problem: string | null, name: string) => void) {
  const queue = [...files]; let done = 0;
  await Promise.all([0, 1].map(async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      try { const { item } = await upload(file); each(++done, item, null, file.name); }
      catch (error) { each(++done, null, error instanceof Error ? error.message : "It could not be added.", file.name); }
    }
  }));
}
export const sizeOf = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
