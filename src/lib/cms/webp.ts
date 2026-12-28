import sharp from "sharp";

/** Reads a WebP's own header: whether it is one, how big it is, and whether anything is hidden in it, such as where a photo was taken. */
export function readWebp(data: Buffer): { width: number; height: number; tagged: boolean } | null {
  if (data.length < 30 || data.toString("latin1", 0, 4) !== "RIFF" || data.toString("latin1", 8, 12) !== "WEBP") return null;
  let size: { width: number; height: number } | null = null, tagged = false;
  for (let at = 12; at + 8 <= data.length; ) {
    const name = data.toString("latin1", at, at + 4), length = data.readUInt32LE(at + 4), body = at + 8;
    if (name === "EXIF" || name === "XMP ") tagged = true;
    if (body + 10 <= data.length) {
      if (name === "VP8X") size ??= { width: 1 + data.readUIntLE(body + 4, 3), height: 1 + data.readUIntLE(body + 7, 3) };
      else if (name === "VP8 ") size ??= { width: data.readUInt16LE(body + 6) & 0x3fff, height: data.readUInt16LE(body + 8) & 0x3fff };
      else if (name === "VP8L") { const bits = data.readUInt32LE(body + 1); size ??= { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }; }
    }
    at = body + length + (length % 2);
  }
  return size && size.width > 0 && size.height > 0 ? { ...size, tagged } : null;
}

const WIDEST = 2560;
/**
 * A picture this site can keep, or what is wrong with it. Browsers send a small WebP, which is kept as it is once its
 * own bytes have been checked. Safari can only make a JPEG, so that is turned into a WebP here, which drops anything hidden in it.
 */
export async function asPicture(data: Buffer): Promise<{ data: Buffer; width: number; height: number } | string> {
  const size = readWebp(data);
  if (size?.tagged) return "The picture still holds hidden details, such as where it was taken, so it was not kept.";
  try {
    const image = sharp(data, { limitInputPixels: 60_000_000, failOn: "error" }), { format, width, height } = await image.metadata();
    if (size && format === "webp" && width === size.width && height === size.height && Math.max(width, height) <= WIDEST) { await image.stats(); return { data, width, height }; }
    if (format !== "jpeg") return "That is not a picture this site can keep.";
    const { data: made, info } = await image.rotate().resize({ width: WIDEST, height: WIDEST, fit: "inside", withoutEnlargement: true }).webp({ quality: 86 }).toBuffer({ resolveWithObject: true });
    return { data: made, width: info.width, height: info.height };
  } catch { return "That is not a picture this site can keep."; }
}
