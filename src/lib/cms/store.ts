import "server-only";
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { carryOutHere, loadAll, moved } from "./archive";
import { connected } from "./db";
import { asDesk, asFile, fileOf, type Desk, type Order } from "./desk";
import { KINDS, kindOf } from "./kinds";

/**
 * Where the admin area reads and saves. The database is the only place anything is saved. On Param's own computer each
 * published change is also copied into content/, which is what the site is built from. The hosted site makes those
 * copies itself when it is built (scripts/content.mts). Never import this from a public page: it can read drafts.
 */
export interface Place { kind: "computer" | "hosted" | "none"; /** What the editor is told about when changes appear. */ about: string; canSave: boolean }
const hosted = () => !!process.env.VERCEL;
const local = (file: string) => path.join(/* turbopackIgnore: true */ process.cwd(), file);
const no = (about: string): Place => ({ kind: "none", canSave: false, about });

export async function place(): Promise<Place> {
  if (!connected()) return no(hosted() ? "The database is not connected, so nothing can be saved. Add DATABASE_URL in Vercel." : "The database is not running, so nothing can be saved. Stop the site, run npm run db:local, then start it again.");
  try { if (!(await moved())) return no("The database is connected but empty. Run npm run content:move once to fill it."); }
  catch { return no("The database did not answer, so nothing can be saved just now. The public site is not affected."); }
  return hosted() ? { kind: "hosted", canSave: true, about: "Connected. Published changes go to the live site." } : { kind: "computer", canSave: true, about: "Working on this computer. Visitors do not see these changes until the site is deployed." };
}

/** Everything, drafts included. Before the words have been moved, the files are shown but cannot be changed. */
export async function load(): Promise<Desk> {
  if (connected() && (await moved())) return loadAll();
  const held = new Map(await Promise.all(KINDS.map(async ({ id }) => [fileOf(id), await readFile(local(fileOf(id)), "utf8").then((text): unknown => JSON.parse(text), (error: NodeJS.ErrnoException) => { if (error.code === "ENOENT") return null; throw error; })] as const)));
  return asDesk((file) => held.get(file));
}

export async function carryOutAndCopy(order: Order, admin: string) {
  const result = await carryOutHere(order, admin);
  if (result.done.ok && result.done.kinds.length) await copy(result.desk, result.done.kinds);
  return result;
}
/** Keeps content/ the same as what is published. Renaming is all or nothing, so a file is never left half written. */
export async function copy(desk: Desk, kinds: string[]) {
  if (hosted()) return;
  for (const kind of kinds) { const half = local(`${fileOf(kind)}.${process.pid}.tmp`); await writeFile(half, asFile(desk, kind)); await rename(half, local(fileOf(kind))); }
}

/**
 * Some words are part of the pages' own code, so the hosted site has to be built again to show them. The address that
 * starts a build is a secret, made in Vercel under Settings, Git, Deploy Hooks.
 */
export async function rebuild(kinds: string[]): Promise<"not needed" | "started" | "by hand"> {
  if (!hosted() || !kinds.some((id) => kindOf(id)?.built)) return "not needed";
  const hook = process.env.CONTENT_BUILD_HOOK;
  if (!hook || !/^https:\/\/api\.vercel\.com\/v1\/integrations\/deploy\//.test(hook)) return "by hand";
  return fetch(hook, { method: "POST", signal: AbortSignal.timeout(10_000) }).then(({ ok }) => (ok ? "started" as const : "by hand" as const), () => "by hand" as const);
}
