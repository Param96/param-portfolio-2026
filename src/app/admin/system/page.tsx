import Link from "next/link";
import { notFound } from "next/navigation";
import Activity from "@/admin/Activity";
import Backup from "@/admin/Backup";
import Shell from "@/admin/Shell";
import { recent } from "@/lib/cms/audit";
import { databaseHealth, type Health } from "@/lib/cms/db";
import { administrator } from "@/lib/cms/gate";
import { place } from "@/lib/cms/store";
import { storageHealth } from "@/lib/cms/storage";

export const dynamic = "force-dynamic";
const MOST = 40, WORDS = { ok: "Working", off: "Not connected", behind: "Needs an update", down: "Not answering" };
const size = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default async function SystemPage({ searchParams }: { searchParams: Promise<{ before?: string }> }) {
  const me = await administrator();
  if (!me) notFound();
  const { before } = await searchParams, [where, database, files, records] = await Promise.all([place(), databaseHealth(), storageHealth(), recent(MOST, before)]);
  const admins = (process.env.ADMIN_USER_IDS ?? "").split(",").filter((id) => id.trim()).length;
  const saving: Health = { state: where.canSave ? "ok" : "off", about: where.about };
  return (
    <Shell place={where} at="system" title="Health and activity" about="What the CMS runs on, and what has been changed.">
      <ul className="d-health">
        {([["Saving", saving], ["Database", database], ["Photo and file storage", files]] as const).map(([name, { state, about, bytes }]) => (
          <li key={name} className="d-card" data-state={state}><h2>{name}</h2><p className="d-state"><i aria-hidden="true" />{WORDS[state]}</p><p>{about}{bytes ? ` It holds ${size(bytes)}.` : ""}</p></li>
        ))}
        <li className="d-card" data-state="ok"><h2>Admin access</h2><p className="d-state"><i aria-hidden="true" />{admins === 1 ? "1 administrator" : `${admins} administrators`}</p><p>Named in ADMIN_USER_IDS and checked on the server for every page and change.</p></li>
      </ul>
      <section className="d-card" aria-labelledby="backup-heading"><h2 id="backup-heading">Backup</h2><p>All your words, drafts and archive included, in one file. Pictures are not inside it. The hosted site also keeps a copy every day, once CRON_SECRET is set.</p><Backup /></section>
      <section className="d-card" aria-labelledby="log-heading">
        <h2 id="log-heading">Activity</h2>
        {records ? <Activity records={records} me={me} /> : <p className="d-empty">Changes are recorded once the database is connected.</p>}
        {records?.length === MOST && <Link className="d-onward" href={`/admin/system?before=${records.at(-1)!.id}`}>Older activity</Link>}
      </section>
    </Shell>
  );
}
