import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import { addressOf } from "./address";
import postgres, { type Sql } from "postgres";

/**
 * The CMS database: Postgres, on Neon for the hosted site. The admin area writes to it, and public pages read what is published through published.ts. DATABASE_URL is a
 * secret and is read on the server only. Without it, npm run dev uses the private one it starts on this computer.
 */
const address = () => process.env.DATABASE_URL ?? (process.env.NODE_ENV === "development" && existsSync(path.join(/* turbopackIgnore: true */ process.cwd(), ".cms/db/PG_VERSION")) ? "postgres://portfolio@127.0.0.1:54329/portfolio" : undefined);
export const connected = () => !!address();

const held = globalThis as typeof globalThis & { cmsDatabase?: { url: string; sql: Sql } };
export function db(): Sql {
  const url = address();
  if (!url) throw new Error("The database is not connected.");
  if (held.cmsDatabase?.url !== url) {
    // Few connections, closed soon: many copies of a hosted site may be awake at once. Neon's pooler has no prepared statements.
    held.cmsDatabase = { url, sql: postgres(addressOf(url), { max: 3, idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} }) };
  }
  return held.cmsDatabase!.sql;
}

/** How many files db/migrations holds. A test keeps this right. */
export const SCHEMA = 2;
export type Health = { state: "ok" | "off" | "behind" | "down"; about: string; bytes?: number };
export async function databaseHealth(): Promise<Health> {
  if (!connected()) return { state: "off", about: "Not connected. Add DATABASE_URL to use it." };
  try {
    const [{ there }] = await db()`select to_regclass('public.schema_migrations') is not null as there`;
    const [{ done }] = there ? await db()`select count(*)::int as done from schema_migrations` : [{ done: 0 }];
    if (done < SCHEMA) return { state: "behind", about: `Connected, but ${SCHEMA - done} update${SCHEMA - done === 1 ? " is" : "s are"} waiting. Run npm run db:migrate.` };
    const [{ bytes }] = await db()`select pg_database_size(current_database())::float8 as bytes`;
    return { state: "ok", about: "Connected and up to date.", bytes };
  } catch (error) {
    console.error("The CMS database could not be reached.", (error as { code?: string }).code ?? "");
    return { state: "down", about: "It could not be reached just now." };
  }
}
/** Whether it can be written to. Never throws. */
export const ready = async () => (await databaseHealth()).state === "ok";
