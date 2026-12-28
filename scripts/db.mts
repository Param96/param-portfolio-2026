/**
 * npm run db:migrate   brings the database in DATABASE_URL up to date
 * npm run db:local     starts a private Postgres on this computer, in .cms/, and brings that up to date
 * npm run db:stop      stops it again
 * wake                 run before npm run dev: starts the private one again if it is used here, and fills it the first time
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres, { type Sql } from "postgres";
import { addressOf } from "../src/lib/cms/address";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), FOLDER = path.join(ROOT, "db/migrations");

/** Runs the files that have not run yet, in order, all or nothing. A file that has run must never be edited. */
export async function migrate(url: string, say: (line: string) => void = console.log) {
  const sql = postgres(addressOf(url), { max: 1, prepare: false, onnotice: () => {}, connect_timeout: 15 });
  try {
    await sql.begin(async (transaction) => {
      const tx = transaction as unknown as Sql;
      await tx`select pg_advisory_xact_lock(hashtext('schema_migrations'))`;
      await tx`create table if not exists schema_migrations (name text primary key, sha256 text not null, at timestamptz not null default now())`;
      const done = new Map((await tx<{ name: string; sha256: string }[]>`select name, sha256 from schema_migrations`).map(({ name, sha256 }) => [name, sha256]));
      for (const name of readdirSync(FOLDER).filter((file) => /^\d{3}_.+\.sql$/.test(file)).sort()) {
        const text = readFileSync(path.join(FOLDER, name), "utf8"), sha256 = createHash("sha256").update(text).digest("hex"), old = done.get(name);
        if (old && old !== sha256) throw new Error(`${name} was changed after it had run. Put it back, and write a new file instead.`);
        if (old) continue;
        await tx.unsafe(text);
        await tx`insert into schema_migrations (name, sha256) values (${name}, ${sha256})`;
        say(`Ran ${name}`);
      }
    });
    say("The database is up to date.");
  } finally { await sql.end(); }
}

const PORT = Number(process.env.CMS_LOCAL_PORT) || 54329, LOCAL = process.env.CMS_LOCAL_DIR ?? path.join(ROOT, ".cms/db");
export const LOCAL_URL = `postgres://portfolio@127.0.0.1:${PORT}/portfolio`;
const run = (command: string, args: string[]) => execFileSync(command, args, { stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, LC_ALL: "C" } });
export const localRunning = () => { try { run("pg_ctl", ["-D", LOCAL, "status"]); return true; } catch { return false; } };
/** Listens on this computer only, and holds nothing but a copy of the site's words. */
export async function startLocal(say: (line: string) => void = console.log) {
  if (!existsSync(path.join(LOCAL, "PG_VERSION"))) run("initdb", ["-D", LOCAL, "-U", "portfolio", "-E", "UTF8", "--locale=C", "--auth=trust"]);
  if (!localRunning()) run("pg_ctl", ["-D", LOCAL, "-w", "-l", `${LOCAL}.log`, "-o", `-p ${PORT} -c listen_addresses=127.0.0.1 -c unix_socket_directories=`, "start"]);
  try { run("createdb", ["-h", "127.0.0.1", "-p", String(PORT), "-U", "portfolio", "portfolio"]); } catch (error) { if (!String((error as { stderr?: Buffer }).stderr).includes("already exists")) throw error; }
  await migrate(LOCAL_URL, say);
  const { moveFiles } = await import("./content.mts" as string), sql = postgres(LOCAL_URL, { max: 1, onnotice: () => {} });
  try { await moveFiles(sql); say("It holds everything in content/. Every word was compared."); } finally { await sql.end(); }
}
const installed = () => { try { run("initdb", ["--version"]); return true; } catch { return false; } };
export const stopLocal = () => { if (localRunning()) run("pg_ctl", ["-D", LOCAL, "-m", "fast", "stop"]); };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const what = process.argv[2];
  try {
    if (what === "local") { await startLocal(); console.log("npm run dev uses it by itself, unless DATABASE_URL is set."); }
    else if (what === "wake") { if (!process.env.DATABASE_URL && !process.env.CI && installed()) { await startLocal(() => {}); console.log("The CMS is using the private database on this computer."); } }
    else if (what === "stop") { stopLocal(); console.log("Stopped."); }
    else if (process.env.DATABASE_URL) await migrate(process.env.DATABASE_URL);
    else throw new Error("DATABASE_URL is not set. Add it to .env.local, or run npm run db:local.");
  } catch (error) { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; }
}
