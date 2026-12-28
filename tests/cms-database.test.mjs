import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { promisify } from "node:util";
import { addressOf } from "../src/lib/cms/address.ts";
import { concerns, listAll } from "../src/lib/cms/overview.ts";
import { asDesk } from "../src/lib/cms/desk.ts";

const root = new URL("../", import.meta.url), run = async (file) => (await promisify(execFile)(process.execPath, ["--conditions=react-server", "--import", "tsx", `tests/${file}`], { cwd: root })).stdout;
const postgres = (() => { try { execFileSync("initdb", ["--version"], { stdio: "ignore" }); return true; } catch { return false; } })();

test("the database keeps every entry as written, refuses conflicts, and protects links, files and the audit log", { skip: postgres ? false : "Postgres is not installed on this computer" }, async () => assert.match(await run("cms-database.mts"), /^ok/m));
test("files are kept only under safe names, privately, and never on a hosted site's own disk", async () => assert.match(await run("cms-storage.mts"), /^ok/m));

test("the overview only says what the content itself shows", () => {
  const desk = asDesk((file) => (file.includes("drafts") ? null : JSON.parse(readFileSync(new URL(file, root), "utf8")))), now = Date.parse("2026-12-28T12:00:00Z");
  assert.deepEqual(concerns(desk, now), []);
  desk.drafts.push({ kind: "articles", key: "new-abc123", savedAt: "2026-12-01T12:00:00Z", entry: { title: "Old idea" } });
  desk.published.articles.push({ id: "later", slug: "later", title: "Soon", publishedAt: "2999-01-01T00:00:00Z" });
  assert.deepEqual(concerns(desk, now).map(({ name, why }) => `${name}: ${why}`), ["Old idea: Still a draft after 27 days", "Soon: Will appear on 1 Jan 2999", "Soon: Has no summary for its card and search results"]);
  assert.equal(listAll(desk, now).filter(({ kind }) => kind === "projects").length, desk.published.projects.length);
});

test("nothing secret about the CMS is named where a browser could read it", () => {
  for (const file of ["db", "storage", "archive", "audit", "limits", "store", "gate"]) assert.match(readFileSync(new URL(`src/lib/cms/${file}.ts`, root), "utf8"), /^import "server-only";/, file);
  assert.match(readFileSync(new URL(".gitignore", root), "utf8"), /^\/\.cms\/$/m);
});

test("a Neon address works as Neon gives it, and the server's identity is checked", () => {
  assert.equal(addressOf(" postgresql://me:p%40ss@ep-x-pooler.neon.tech/neondb?sslmode=require&channel_binding=require\n"), "postgresql://me:p%40ss@ep-x-pooler.neon.tech/neondb?sslmode=verify-full");
  assert.equal(addressOf("postgres://portfolio@127.0.0.1:54329/portfolio"), "postgres://portfolio@127.0.0.1:54329/portfolio");
});
