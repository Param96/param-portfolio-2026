"use client";

import { ArrowUpRight } from "lucide-react";
import posthog from "@/lib/track";
import type { ReactNode } from "react";
import { socialLinks } from "@/data/social";
import { v } from "../colours";

const ink = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** What each one looks like on this hill. The addresses are the site's own (data/social.ts); a link without a drawing would still be shown. */
const THINGS: Record<string, { thing: string; words: string; art: ReactNode }> = {
  LinkedIn: { thing: "A sealed letter", words: "For work, roles and proper introductions.", art: (
    <><path d="M14 44L106 38L108 112L16 116Z" fill={v("page")} {...ink} /><g className="o-flap"><path d="M14 44L62 82L106 38Z" fill={v("pageShade")} {...ink} /></g><circle cx="62" cy="82" r="19" fill={v("scarf")} {...ink} /></>
  ) },
  GitHub: { thing: "An inventor’s terminal", words: "The code, the experiments and the works in progress.", art: (
    <><path d="M20 108H100L106 118H14Z" fill={v("woodDark")} {...ink} /><path d="M16 30C16 22 104 22 104 30V102H16Z" fill={v("gold")} {...ink} /><path d="M26 38H94V88H26Z" fill="#17352f" {...ink} /><path className="o-type" d="M34 50L41 56L34 62M46 63H58" fill="none" stroke="#9ff0b4" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /><circle cx="30" cy="96" r="2.8" fill={v("line")} /><circle cx="90" cy="96" r="2.8" fill={v("line")} /><path d="M88 22V12M80 12H96" {...ink} /></>
  ) },
  Instagram: { thing: "A picture box", words: "The less formal side of things.", art: (
    <><path d="M44 118L34 126M76 118L86 126" {...ink} /><path d="M14 44H106V116H14Z" fill={v("wood")} {...ink} /><path d="M14 58H106" {...ink} strokeWidth="2" /><path d="M42 44L48 30H72L78 44Z" fill={v("woodDark")} {...ink} /><circle className="o-lens" cx="60" cy="84" r="25" fill={v("page")} {...ink} /><circle cx="93" cy="51" r="3.6" fill={v("gold")} stroke={v("line")} strokeWidth="2" /></>
  ) },
  Email: { thing: "An envelope", words: "Straight to my desk, from your own post office.", art: (
    <><g className="o-page"><path d="M28 24H92V84H28Z" fill="#fffaf0" {...ink} /><path d="M38 38H82M38 48H76" stroke={v("pageShade")} strokeWidth="4" strokeLinecap="round" /></g><path d="M10 58L60 92L110 58V118H10Z" fill={v("page")} {...ink} /><path d="M10 118L48 86M110 118L72 86" fill="none" {...ink} strokeWidth="2.4" /></>
  ) },
};
/** Where the platform's own mark sits on each drawing. */
const MARKS: Record<string, string> = { LinkedIn: "o-on-seal", GitHub: "o-on-screen", Instagram: "o-on-lens", Email: "o-on-fold" };

/** Other ways to reach Param, each lying on the wall as an object. */
export default function Ways() {
  return (
    <section id="elsewhere" className="o-elsewhere" aria-labelledby="elsewhere-heading">
      <div className="o-head"><h2 id="elsewhere-heading">Other Ways to Find Me</h2></div>
      <ul className="o-links">
        {["LinkedIn", "GitHub", "Instagram", "Email"].flatMap((name) => socialLinks.filter((social) => social.name === name)).map(({ name, url, icon: Icon, handle }) => {
          const { thing, words, art } = THINGS[name], mail = url.startsWith("mailto:");
          return (
            <li key={name}>
              <a href={url} {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer" })} onClick={() => posthog.capture("social_link_clicked", { platform: name, url })}>
                <span className="o-art" aria-hidden="true"><svg viewBox="0 0 120 130">{art}</svg><Icon className={MARKS[name]} strokeWidth={2} /></span>
                <span className="o-about"><strong>{name}{!mail && <><ArrowUpRight aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></>}</strong><span className="o-hand">{thing}</span><span>{words}</span><span className="o-handle">{handle}</span></span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
