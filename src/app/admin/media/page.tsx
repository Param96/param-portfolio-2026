import { notFound } from "next/navigation";
import Library from "@/admin/Library";
import Shell from "@/admin/Shell";
import { administrator } from "@/lib/cms/gate";
import { browse } from "@/lib/cms/media";
import { storage } from "@/lib/cms/storage";
import { place } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

export default async function MediaPage() {
  if (!(await administrator())) notFound();
  const where = await place(), ready = where.canSave && storage() !== null, { items, total } = where.canSave ? await browse({}) : { items: [], total: 0 };
  return (
    <Shell place={where} at="media" title="Media library" about="Every picture on the site, in one place.">
      {!ready && <p className="d-left">{where.canSave ? "There is nowhere to keep pictures yet. Health and activity says what is missing, and docs/cms.md how to add it." : where.about}</p>}
      <Library first={items} count={total} canSave={ready} />
    </Shell>
  );
}
