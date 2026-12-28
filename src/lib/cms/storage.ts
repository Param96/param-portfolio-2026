import "server-only";
import { AwsClient } from "aws4fetch";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Health } from "./db";

/**
 * Where photographs and other files are kept: a private Backblaze B2 bucket, or a folder on this computer while
 * working on the site. Nothing in it is public by itself. The keys are secrets and never leave the server.
 */
export interface Shelf {
  kind: "b2" | "computer";
  put: (key: string, data: Buffer, type: string) => Promise<void>;
  get: (key: string) => Promise<Buffer | null>;
  /** How large a file is and how it begins, without fetching all of it. */
  peek: (key: string) => Promise<{ size: number; start: Buffer } | null>;
  /** In B2 this hides the file. The bucket's lifecycle rule then deletes it a day later (docs/cms.md). */
  remove: (key: string) => Promise<void>;
  /** An address the browser may send one file to, for ten minutes, so that large photographs do not pass through the site. */
  sign: ((key: string, type: string) => Promise<string>) | null;
  /** An address one administrator may open for five minutes. */
  link: ((key: string, name: string) => Promise<string>) | null;
}
/** Three folders, plain names, no way out of them. */
export const FILE_KEY = /^((originals|media)\/[a-z0-9][a-z0-9-]{0,120}\.(webp|avif|jpg|png|gif|heic)|backups\/[a-z0-9-]{1,20}\.json)$/;
const checked = (key: string) => { if (!FILE_KEY.test(key)) throw new Error("That is not a file this site keeps."); return key; };

/** Backblaze speaks the S3 language. The bucket's name goes in the path. */
function bucketAt({ host, region, bucket, accessKeyId, secretAccessKey }: { host: string; region: string; bucket: string; accessKeyId: string; secretAccessKey: string }): Shelf {
  const client = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region }), at = (key: string) => `https://${host}/${bucket}/${checked(key)}`;
  const ask = async (key: string, init: RequestInit, fine: number[] = []) => {
    // Only the signing is aws4fetch's. Its own fetch hands over a Request, and Next.js then sends the body without its length, which Backblaze refuses (411).
    const send = async () => { const { url, headers } = await client.sign(at(key), init); return fetch(url, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(30_000) }); };
    let response = await send();
    // Backblaze says it is busy now and then, and asks to be tried again.
    for (let wait = 200; response.status >= 500 && wait <= 400; wait *= 2) { await new Promise((done) => setTimeout(done, wait)); response = await send(); }
    if (!response.ok && !fine.includes(response.status)) throw new Error(`Storage answered ${response.status}`);
    return response;
  };
  return {
    kind: "b2",
    put: async (key, data, type) => { await ask(key, { method: "PUT", body: new Uint8Array(data), headers: { "Content-Type": type } }); },
    get: async (key) => { const response = await ask(key, {}, [404]); return response.ok ? Buffer.from(await response.arrayBuffer()) : null; },
    peek: async (key) => {
      const response = await ask(key, { headers: { Range: "bytes=0-31" } }, [404, 416]);
      if (response.status === 404) return null;
      if (response.status === 416) return { size: 0, start: Buffer.alloc(0) };
      return { size: Number(response.headers.get("content-range")?.split("/")[1] ?? response.headers.get("content-length")), start: Buffer.from(await response.arrayBuffer()) };
    },
    remove: async (key) => { await ask(key, { method: "DELETE" }, [404]); },
    sign: async (key, type) => (await client.sign(`${at(key)}?X-Amz-Expires=600`, { method: "PUT", headers: { "Content-Type": type }, aws: { signQuery: true, allHeaders: true } })).url,
    link: async (key, name) => (await client.sign(`${at(key)}?X-Amz-Expires=300&response-content-disposition=${encodeURIComponent(`attachment; filename="${name}"`)}`, { aws: { signQuery: true } })).url,
  };
}

const B2 = ["B2_ENDPOINT", "B2_REGION", "B2_BUCKET", "B2_ACCESS_KEY_ID", "B2_SECRET_ACCESS_KEY"] as const;
/** The B2 bucket, or what is wrong with its settings. Says which setting, never what is in it. */
export function b2(): { shelf: Shelf } | { problem: string } | null {
  const [endpoint, region, bucket, accessKeyId, secretAccessKey] = B2.map((name) => process.env[name]?.trim() ?? ""), missing = B2.filter((name) => !process.env[name]?.trim());
  if (missing.length === B2.length) return null;
  if (missing.length) return { problem: `Not connected. Still missing: ${missing.join(", ")}.` };
  const host = endpoint.replace(/^https:\/\//, "").replace(/\/+$/, "");
  if (!/^s3\.[a-z0-9-]+\.backblazeb2\.com$/.test(host)) return { problem: "B2_ENDPOINT should look like s3.REGION.backblazeb2.com, as shown beside the bucket in Backblaze." };
  if (host !== `s3.${region}.backblazeb2.com`) return { problem: "B2_REGION should be the middle part of B2_ENDPOINT." };
  if (!/^[a-zA-Z0-9-]{6,63}$/.test(bucket)) return { problem: "B2_BUCKET should be the bucket's name, not its ID or address." };
  if (/^[0-9a-f]{12}$/.test(accessKeyId)) return { problem: "B2_ACCESS_KEY_ID is the master key, which does not work here. Make an application key for this bucket." };
  return { shelf: bucketAt({ host, region, bucket, accessKeyId, secretAccessKey }) };
}
const folder = (key: string) => path.join(/* turbopackIgnore: true */ process.cwd(), ".cms", "files", checked(key));
export const computer: Shelf = {
  kind: "computer",
  put: async (key, data) => { const target = folder(key), half = `${target}.${process.pid}.tmp`; await mkdir(path.dirname(target), { recursive: true }); await writeFile(half, data); await rename(half, target); },
  get: async (key) => readFile(folder(key)).catch((error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return null; throw error; }),
  peek: async (key) => { const data = await computer.get(key); return data && { size: data.length, start: data.subarray(0, 32) }; },
  remove: async (key) => rm(folder(key), { force: true }),
  sign: null, link: null,
};
/** The bucket if there is one. Settings with a mistake in them count as none, so that nothing is ever kept in the wrong place. */
export const remote = (): Shelf | null => { const found = b2(); return found && "shelf" in found ? found.shelf : null; };
/** Hosted sites forget their own files, so there it is the bucket or nothing. */
export const storage = (): Shelf | null => remote() ?? (process.env.VERCEL || b2() ? null : computer);

export async function storageHealth(): Promise<Health> {
  const shelf = storage(), found = b2();
  if (found && "problem" in found) return { state: "off", about: found.problem };
  if (!shelf) return { state: "off", about: "Not connected. Add the five B2 settings to use it." };
  if (shelf.kind === "computer") return { state: "ok", about: "Kept in a private folder on this computer." };
  try { await shelf.peek("media/is-anybody-there.webp"); return { state: "ok", about: "Connected to Backblaze B2." }; }
  catch (error) {
    const why = error instanceof Error ? error.message : ""; console.error("Storage could not be reached.", why);
    return { state: "down", about: /40[13]$/.test(why) ? "Backblaze did not accept the key for this bucket." : "It could not be reached just now." };
  }
}
