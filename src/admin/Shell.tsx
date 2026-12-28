import { UserButton } from "@clerk/nextjs";
import { Activity, BookOpen, Briefcase, ExternalLink, Contact, FlaskConical, FolderGit2, Home, Images, LayoutDashboard, Mail, MapPinned, Microscope, NotebookPen, ScrollText, Share2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { KINDS } from "@/lib/cms/kinds";
import type { Place } from "@/lib/cms/store";
import "./admin.css";

const ICONS: Record<string, LucideIcon> = { articles: BookOpen, journal: NotebookPen, notes: FlaskConical, projects: FolderGit2, roles: Briefcase, research: ScrollText, letters: Mail, site: Home, travels: MapPinned, experiments: Microscope, facts: Contact, pages: Share2 };

/** The frame around every admin page: where everything is, who is signed in, and where changes are saved. */
export default function Shell({ place, at, title, about, tools, children }: { place: Place; /** The kind that is open, "overview", "media" or "system". */ at: string; title: string; about?: string; tools?: ReactNode; children: ReactNode }) {
  const item = (id: string, href: string, name: string, Icon: LucideIcon) => <li key={id}><Link href={href} aria-current={id === at ? "page" : undefined}><Icon aria-hidden="true" /><span>{name}</span></Link></li>;
  return (
    <div className="d-room">
      <a className="d-skip" href="#admin-main">Skip to the content</a>
      <aside className="d-side">
        <Link className="d-brand" href="/admin"><span aria-hidden="true">✳</span>Portfolio CMS</Link>
        <nav aria-label="Admin area">
          <ul>{item("overview", "/admin", "Overview", LayoutDashboard)}</ul>
          <h2>Content</h2>
          <ul>{KINDS.filter(({ single }) => !single).map(({ id, name }) => item(id, `/admin/${id}`, name, ICONS[id] ?? BookOpen))}</ul>
          <h2>Pages and facts</h2>
          <ul>{KINDS.filter(({ single }) => single).map(({ id, name }) => item(id, `/admin/${id}/text`, name, ICONS[id] ?? BookOpen))}</ul>
          <h2>System</h2>
          <ul>{item("media", "/admin/media", "Media library", Images)}{item("system", "/admin/system", "Health and activity", Activity)}</ul>
        </nav>
      </aside>
      <div className="d-main">
        <header className="d-top">
          <p className="d-place" data-kind={place.kind}><i aria-hidden="true" />{place.about}</p>
          <div><a href="/" target="_blank" rel="noopener">View site<ExternalLink aria-hidden="true" /></a><UserButton /></div>
        </header>
        <main id="admin-main" className="d-page" tabIndex={-1}>
          <div className="d-title"><div><h1>{title}</h1>{about && <p>{about}</p>}</div>{tools && <div className="d-titletools">{tools}</div>}</div>
          {children}
        </main>
      </div>
    </div>
  );
}
