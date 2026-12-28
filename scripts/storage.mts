/**
 * npm run storage:check   tries everything the CMS asks of the B2 bucket, with two tiny files of its own that it takes away again
 * npm run storage:copy    copies the pictures of the connected database from this computer (.cms/files) into the bucket. Skips what is
 *                         there already, compares every file, and never deletes or replaces anything
 */
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import postgres, { type Sql } from "postgres";
import { addressOf } from "../src/lib/cms/address";
import { b2, computer, type Shelf } from "../src/lib/cms/storage";
import { SITE_URL } from "../src/lib/seo";

type Say = (line: string) => void;
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

/** Returns how many things did not work. Never prints an address that has a signature in it. */
export async function check(shelf: Shelf, say: Say = console.log, origins = [SITE_URL, "http://localhost:3000"]) {
  const mark = randomBytes(6).toString("hex"), small = `media/storage-check-${mark}.png`, large = `originals/storage-check-${mark}.png`; let bad = 0;
  const step = async (name: string, help: string, work: () => Promise<boolean>) => {
    const why = await work().then((fine) => (fine ? null : ""), (error: Error) => ` (${error.message})`);
    if (why === null) say(`  works    ${name}`); else { bad++; say(`  PROBLEM  ${name}${why}\n           ${help}`); }
    return why === null;
  };
  try {
    if (!(await step("Keeping a file", "The key needs Read and Write access to this bucket, and must not be the master key.", async () => { await shelf.put(small, PNG, "image/png"); return true; }))) return bad;
    await step("Reading it back, unchanged", "The key needs Read and Write access.", async () => (await shelf.get(small))?.equals(PNG) ?? false);
    const signed = await shelf.link!(small, "check.png"), bare = signed.split("?")[0];
    await step("Refusing a visitor without permission", "The bucket is public. Change it to Private in Backblaze.", async () => [400, 401, 403].includes((await fetch(bare)).status));
    await step("A private download link", "The key needs Read and Write access.", async () => Buffer.from(await (await fetch(signed)).arrayBuffer()).equals(PNG));
    const to = await shelf.sign!(large, "image/png");
    await step("A signed upload, as the browser does it", "The key needs Read and Write access.", async () => (await fetch(to, { method: "PUT", headers: { "Content-Type": "image/png" }, body: new Uint8Array(PNG) })).ok && (await shelf.peek(large))?.size === PNG.length);
    for (const origin of origins) await step(`Uploads allowed from ${origin} (CORS)`, "Add the CORS rule in docs/cms.md. Photographs still work without it, but originals are not kept.", async () => {
      const answer = await fetch(to, { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": "content-type" } });
      return answer.ok && [origin, "*"].includes(answer.headers.get("access-control-allow-origin") ?? "");
    });
  } finally {
    await step("Deleting a file", "The key needs Read and Write access.", async () => { for (const key of [small, large]) await shelf.remove(key); return (await shelf.get(small)) === null && (await shelf.get(large)) === null; });
  }
  return bad;
}

/** Everything the database says should be there, from one shelf to another. */
export async function copyFiles(sql: Sql, from: Shelf, to: Shelf, say: Say = console.log) {
  const rows = await sql<{ file: string; original: string | null; type: string }[]>`select file, original, type from media order by created_at`, lost: string[] = []; let copied = 0, there = 0;
  for (const { file, original, type } of rows) for (const key of [file, original]) {
    if (!key) continue;
    if (await to.peek(key)) { there++; continue; }
    const data = await from.get(key);
    if (!data) { lost.push(key); continue; }
    await to.put(key, data, key === file ? type : "application/octet-stream");
    if (!(await to.get(key))?.equals(data)) throw new Error(`${key} did not arrive as it was sent. Run this again.`);
    copied++;
  }
  say(`Copied ${copied}. ${there} were there already.`); for (const key of lost) say(`Not found on this computer or in the bucket: ${key}`);
  return { copied, there, lost };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const found = b2(); let sql: Sql | null = null;
  try {
    if (!found) throw new Error("There are no B2 settings yet. Add the five in docs/cms.md to .env.local.");
    if ("problem" in found) throw new Error(found.problem);
    if (process.argv[2] === "check") { const bad = await check(found.shelf); console.log(bad ? `${bad} to put right.` : "Everything the CMS needs works."); process.exitCode = bad ? 1 : 0; }
    else {
      const { LOCAL_URL } = await import("./db.mts" as string);
      sql = postgres(addressOf(process.env.DATABASE_URL || LOCAL_URL), { max: 1, prepare: false, onnotice: () => {}, connect_timeout: 15 });
      if ((await copyFiles(sql, computer, found.shelf)).lost.length) process.exitCode = 1;
    }
  } catch (error) { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; } finally { await sql?.end(); }
}
