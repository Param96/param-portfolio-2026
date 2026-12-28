import Link from "next/link";
import type { Record } from "@/lib/cms/audit";
import { kindOf } from "@/lib/cms/kinds";

const ACTS: { [act: string]: string } = { save: "Saved a draft of", publish: "Published", unpublish: "Took down", discard: "Deleted the draft of", up: "Moved up", down: "Moved down", "add picture": "Added the picture", "download backup": "Downloaded a backup", archive: "Archived", restore: "Restored", delete: "Deleted for good", "replace picture": "Replaced a picture with", "describe picture": "Described the picture", "delete picture": "Deleted the picture", "daily backup": "Kept the daily backup" };
const when = (at: string) => new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** What was changed, newest first. */
export default function Activity({ records, me }: { records: Record[]; me: string }) {
  if (!records.length) return <p className="d-empty">Nothing has been recorded yet. Changes you make from now on will be listed here.</p>;
  return (
    <ol className="d-activity">{records.map(({ id, at, admin, act, kind, key, name }) => (
      <li key={id}>
        <p>{ACTS[act] ?? act} {name && (kind && key && act !== "discard" && act !== "delete" ? <Link href={`/admin/${kind}/${encodeURIComponent(key)}`}>{name}</Link> : <strong>{name}</strong>)}</p>
        <small>{kind && `${kindOf(kind)?.name ?? kind} · `}{admin === me ? "You" : admin === "cron" || admin === "setup" ? "Automatic" : "Another administrator"} · <time dateTime={at}>{when(at)}</time></small>
      </li>
    ))}</ol>
  );
}
