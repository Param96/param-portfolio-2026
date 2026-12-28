import "server-only";
import { AwsClient } from "aws4fetch";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Health } from "./db";

/**
 * Where photographs and other files are kept: a private Cloudflare R2 bucket, or a folder on this computer while
 * working on the site. Nothing in it is public by itself. The keys are secrets and never leave the server.
 */
export interface Shelf {
  kind: "r2" | "computer";
  put: (key: string, data: Buffer, type: string) => Promise<void>;
  get: (key: string) => Promise<Buffer | null>;
  remove: (key: string) => Promise<void>;
  /** An address the browser may send one file to, for ten minutes, so that large photographs do not pass through the site. */
  sign: ((key: string, type: string) => Promise<string>) | null;
  /** An address one administrator may open for five minutes. */
  link: ((key: string, name: string) => Promise<string>) | null;
}
/** Three folders, plain names, no way out of them. */
export const FILE_KEY = /^((originals|media)\/[a-z0-9][a-z0-9-]{0,120}\.(webp|avif|jpg|png|gif|heic)|backups\/[a-z0-9-]{1,20}\.json)$/;
const checked = (key: string) => { if (!FILE_KEY.test(key)) throw new Error("That is not a file this site keeps."); return key; };

export function r2(): Shelf | null {
  const { R2_ACCOUNT_ID: account, R2_ACCESS_KEY_ID: accessKeyId, R2_SECRET_ACCESS_KEY: secretAccessKey, R2_BUCKET: bucket } = process.env;
  if (!account || !accessKeyId || !secretAccessKey || !bucket || !/^[0-9a-f]{32}$/.test(account) || !/^[a-z0-9-]{3,63}$/.test(bucket)) return null;
  const client = new AwsClient({ accessKeyId, secretAccessKey, service: "s3", region: "auto", retries: 2 }), at = (key: string) => `https://${account}.r2.cloudflarestorage.com/${bucket}/${checked(key)}`;
  const ask = async (key: string, init: RequestInit, fine: number[] = []) => {
    const response = await client.fetch(at(key), { ...init, signal: AbortSignal.timeout(30_000) });
    if (!response.ok && !fine.includes(response.status)) throw new Error(`Storage answered ${response.status}`);
    return response;
  };
  return {
    kind: "r2",
    put: async (key, data, type) => { await ask(key, { method: "PUT", body: new Uint8Array(data), headers: { "Content-Type": type } }); },
    get: async (key) => { const response = await ask(key, {}, [404]); return response.ok ? Buffer.from(await response.arrayBuffer()) : null; },
    remove: async (key) => { await ask(key, { method: "DELETE" }, [404]); },
    sign: async (key, type) => (await client.sign(`${at(key)}?X-Amz-Expires=600`, { method: "PUT", headers: { "Content-Type": type }, aws: { signQuery: true, allHeaders: true } })).url,
    link: async (key, name) => (await client.sign(`${at(key)}?X-Amz-Expires=300&response-content-disposition=${encodeURIComponent(`attachment; filename="${name}"`)}`, { aws: { signQuery: true } })).url,
  };
}
const folder = (key: string) => path.join(/* turbopackIgnore: true */ process.cwd(), ".cms", "files", checked(key));
export const computer: Shelf = {
  kind: "computer",
  put: async (key, data) => { const target = folder(key), half = `${target}.${process.pid}.tmp`; await mkdir(path.dirname(target), { recursive: true }); await writeFile(half, data); await rename(half, target); },
  get: async (key) => readFile(folder(key)).catch((error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return null; throw error; }),
  remove: async (key) => rm(folder(key), { force: true }),
  sign: null, link: null,
};
/** Hosted sites forget their own files, so there it is R2 or nothing. */
export const storage = (): Shelf | null => r2() ?? (process.env.VERCEL ? null : computer);

export async function storageHealth(): Promise<Health> {
  const shelf = storage();
  if (!shelf) return { state: "off", about: "Not connected. Add the four R2 settings to use it." };
  if (shelf.kind === "computer") return { state: "ok", about: "Kept in a private folder on this computer." };
  try { await shelf.get("media/is-anybody-there.webp"); return { state: "ok", about: "Connected to Cloudflare R2." }; }
  catch (error) { console.error("Storage could not be reached.", error instanceof Error ? error.message : ""); return { state: "down", about: "It could not be reached, or it did not accept the keys." }; }
}
