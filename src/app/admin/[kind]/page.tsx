import { Plus } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import List from "@/admin/List";
import Shell from "@/admin/Shell";
import { administrator } from "@/lib/cms/gate";
import { kindOf } from "@/lib/cms/kinds";
import { rowsOf } from "@/lib/cms/rows";
import { load, place } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default async function KindPage({ params }: { params: Promise<{ kind: string }> }) {
  const kind = kindOf((await params).kind);
  if (!kind || !(await administrator())) notFound();
  if (kind.single) redirect(`/admin/${kind.id}/text`);
  const [where, desk] = await Promise.all([place(), load()]), rows = rowsOf(desk, kind);
  return (
    <Shell place={where} at={kind.id} title={kind.name} about={kind.about} tools={<><a className="d-small" href={kind.page} target="_blank" rel="noopener">See the page</a><Link className="d-primary" href={`/admin/${kind.id}/new`}><Plus aria-hidden="true" />New {kind.one}</Link></>}>
      {rows.length ? <List kind={kind.id} rows={rows} /> : <p className="d-empty d-card">Nothing here yet. Choose “New {kind.one}” to write the first.</p>}
    </Shell>
  );
}
