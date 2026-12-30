"use client";

import { Github, Instagram, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PRIVACY_SHOWN, TERMS_SHOWN } from "@/content/terms";
import { AUTHOR_EMAIL, SOCIAL_PROFILES } from "@/lib/seo";
import { useLivingSystemStore } from "@/lib/store";
import { whenFree } from "@/lib/when-free";

const PLACE_NAME = { dawn: "Horizon", day: "Meadows", dusk: "Mountains", night: "Star" } as const;
const SIGNS = [["Home", "/"], ["Research", "/research"], ["Projects", "/projects"], ["AI Lab", "/ai-lab"], ["Blog", "/blog"], ["Contact", "/contact"]] as const;
const SOCIALS = [
  { name: "GitHub", icon: Github, href: SOCIAL_PROFILES.github },
  { name: "Instagram", icon: Instagram, href: SOCIAL_PROFILES.instagram },
  { name: "LinkedIn", icon: Linkedin, href: SOCIAL_PROFILES.linkedin },
  { name: "Email", icon: Mail, href: `mailto:${AUTHOR_EMAIL}` },
];

/** The signpost at the end of the path: the site's footer navigation. */
export const Signpost = () => (
  <nav className="j-signpost" aria-label="Footer">
    <ul>{SIGNS.map(([name, href]) => <li key={href}><Link href={href}>{name}</Link></li>)}</ul>
  </nav>
);

/** Name, hour, social links and privacy. */
export function Farewell({ quote }: { quote: string }) {
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const [clock, setClock] = useState("");
  useEffect(() => {
    const update = () => setClock(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }));
    // The first time costs a phone a while, and this is at the very end of the page.
    const cancel = whenFree(update);
    const timer = window.setInterval(update, 60000);
    return () => { cancel(); window.clearInterval(timer); };
  }, []);
  return (
    <div className="j-farewell">
      <p className="j-farewell-name">Param Patel<span>.</span></p>
      <p className="j-farewell-time">{time[0].toUpperCase() + time.slice(1)}, {PLACE_NAME[time]} · {clock || "..."} local</p>
      <p className="j-hand">{quote}</p>
      <ul className="j-socials">
        {SOCIALS.map(({ name, icon: Icon, href }) => <li key={name}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon strokeWidth={1.8} aria-hidden="true" /></a></li>)}
      </ul>
      <p className="j-small">{PRIVACY_SHOWN && <Link href="/privacy">Privacy</Link>}{TERMS_SHOWN && <Link href="/terms">Terms</Link>}</p>
    </div>
  );
}
