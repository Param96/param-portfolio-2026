import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Activity from "@/admin/Activity";
import Finder from "@/admin/Finder";
import Shell from "@/admin/Shell";
import Visitors from "@/admin/Visitors";
import { recent } from "@/lib/cms/audit";
import { administrator } from "@/lib/cms/gate";
import { KINDS } from "@/lib/cms/kinds";
import { concerns, listAll } from "@/lib/cms/overview";
import { load, place } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const me = await administrator();
  if (!me) notFound();
  const [where, desk, records] = await Promise.all([place(), load(), recent(6)]);
  const all = listAll(desk), waiting = all.filter(({ tone }) => tone === "draft" || tone === "changed"), looks = concerns(desk);
  return (
    <Shell place={where} at="overview" title="Overview" about="Everything on your site, in one place.">
      <Finder all={all} />
      <ul className="d-counts">
        {KINDS.filter(({ single }) => !single).map(({ id, name, one }) => {
          const drafts = waiting.filter(({ kind }) => kind === id).length;
          return <li key={id}><Link href={`/admin/${id}`}><span>{name}</span><strong>{desk.published[id].length}</strong><small>published{drafts > 0 && `, ${drafts} draft${drafts === 1 ? "" : "s"}`}</small></Link><Link href={`/admin/${id}/new`} className="d-plus" aria-label={`New ${one}`} title={`New ${one}`}><Plus aria-hidden="true" /></Link></li>;
        })}
      </ul>
      <div className="d-columns">
        <section className="d-card" aria-labelledby="waiting-heading">
          <h2 id="waiting-heading">Drafts</h2>
          {waiting.length ? <ul className="d-lines">{waiting.map(({ href, name, of, status }) => <li key={href}><Link href={href}>{name}</Link><small>{of} · {status}</small></li>)}</ul> : <p className="d-empty">No unfinished work.</p>}
        </section>
        <section className="d-card" aria-labelledby="looks-heading">
          <h2 id="looks-heading">Needs attention</h2>
          {looks.length ? <ul className="d-lines">{looks.map(({ href, name, why }) => <li key={href + why}><Link href={href}>{name}</Link><small>{why}</small></li>)}</ul> : <p className="d-empty">Nothing needs you right now.</p>}
        </section>
        <section className="d-card" aria-labelledby="recent-heading">
          <h2 id="recent-heading">Recent changes</h2>
          {records ? <Activity records={records} me={me} /> : <p className="d-empty">Changes are recorded once the database is connected.</p>}
          <Link className="d-onward" href="/admin/system">Health and activity<ArrowRight aria-hidden="true" /></Link>
        </section>
        <Visitors />
      </div>
    </Shell>
  );
}
