"use client";

import Image from "next/image";
import posthog from "@/lib/track";
import { Github } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { SHELVES, type Shelf } from "@/content/repositories";
import { statistics, type Archive, type Repository } from "@/lib/github/archive";
import { Stretch } from "../../journey/scenery";
import Archivist from "./Archivist";
import ContributionWall from "./ContributionWall";
import Folio from "./Folio";
import { colourOf, Crystal, Icon, Spine } from "./pieces";
import { onShelf, written } from "./stacks";

const shelves = Object.entries(SHELVES) as [Shelf, string][];

/** The Builder's Archives: every public repository, and the years they were made in. */
export default function Archives({ archive }: { archive: Archive }) {
  const { profile, repositories, years, asOf, saved } = archive;
  const stats = statistics(archive);
  const [open, setOpen] = useState<Repository | null>(null);

  const recent = repositories.filter(({ byHandAt }) => byHandAt).sort((a, b) => b.byHandAt!.localeCompare(a.byHandAt!)).slice(0, 5);
  const take = (name: string) => setOpen(repositories.find((repository) => repository.name === name) ?? null);

  return (
    <Stretch id="archives" labelledBy="archives-heading" className="a-archives">
      <div className="a-hall">
        <div className="a-painting" aria-hidden="true" />
        <div className="a-tapestry">
          <h2 id="archives-heading">The Builder’s Archives</h2>
          <p>Every repository holds an idea. Every contribution leaves a mark.</p>
          <a className="j-button" href={profile.url} target="_blank" rel="noopener noreferrer" onClick={() => posthog.capture("system_access_github", { project: "profile" })}>Explore GitHub<Github aria-hidden="true" /></a>
        </div>
      </div>

      <div className="a-inside">
        <section className="a-profile" aria-labelledby="profile-name">
          <Image src={profile.avatar} alt={`${profile.name}’s GitHub profile picture`} width={132} height={132} unoptimized />
          <div>
            <h3 id="profile-name">{profile.name}</h3>
            <p><a href={profile.url} target="_blank" rel="noopener noreferrer">@{profile.login}</a>, on GitHub since {written(profile.since)}</p>
            {profile.bio && <p className="a-bio">{profile.bio}</p>}
          </div>
          <ul>
            {([["repositories", stats.total, "public repositories"], ["stars", stats.stars, "stars received"], ["forks", stats.forks, "forks by others"], ["followers", profile.followers, "followers"], ["following", profile.following, "following"]] as const).map(([icon, n, label]) => <li key={icon}><Icon name={icon} /><strong>{n}</strong><span>{label}</span></li>)}
          </ul>
        </section>

        <ContributionWall years={years} asOf={asOf.contributions} />

        <div className="a-finds">
          <section className="a-crystals" aria-labelledby="crystals-heading">
            <h3 id="crystals-heading">Languages in the Stacks</h3>
            <ul>
              {stats.languages.map(({ name, count }) => (
                <li key={name}><Crystal colour={colourOf(name)} size={count} /><strong>{name}</strong><span>{count} repositor{count === 1 ? "y" : "ies"}</span></li>
              ))}
            </ul>
            <p className="a-small">Each crystal grows with the number of repositories whose main language it is. It says nothing about skill. {repositories.filter(({ language }) => !language).length} repositories have no main language, most of them forks.</p>
          </section>
          <section className="a-recent" aria-labelledby="recent-heading">
            <h3 id="recent-heading">Lately on the Desk</h3>
            <ol>{recent.map(({ name, byHandAt }) => <li key={name}><button type="button" onClick={() => take(name)}><strong>{name}</strong><span>{written(byHandAt!)}</span></button></li>)}</ol>
            <p className="a-small">By the last change not made by a bot, as of {written(asOf.byHand)}. The bot touches most repositories every day, so GitHub shows newer dates.</p>
          </section>
        </div>

        <section className="a-case" aria-labelledby="case-heading">
          <h3 id="case-heading">All {stats.total} Repositories</h3>
          <p className="a-case-note">Every book is a public repository. Take one down to read it. Gold stars are featured, pale books are forks of other people’s work, and a book can stand on two shelves.</p>
          <div className="a-shelves">
          {shelves.map(([shelf, label]) => {
            const books = onShelf(repositories, shelf);
            return (
              <div key={shelf} className="a-shelf" style={{ "--books": books.length } as CSSProperties}>
                <h4 id={`shelf-${shelf}`}>{label} <span>({books.length})</span></h4>
                <ul aria-labelledby={`shelf-${shelf}`}>
                  {books.map((repository) => (
                    <li key={repository.name}>
                      <button type="button" className="a-book" data-fork={repository.isFork || undefined} data-quiet={repository.quiet || undefined} data-featured={repository.featured || undefined} data-long={repository.name.length > 21 || undefined} style={{ "--cover": colourOf(repository.language) } as CSSProperties} onClick={() => setOpen(repository)}><Spine name={repository.name} /></button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          </div>
        </section>

        <Archivist archive={archive} onOpen={take} />

        <p className="a-source">Repositories and profile: GitHub’s public API, read on {written(asOf.repositories)}{saved.repositories && " (a saved copy, because GitHub could not be reached)"}. Contributions: his public GitHub calendar, read on {written(asOf.contributions)}{saved.contributions && " (a saved copy)"}. Only public repositories are read.</p>
      </div>
      {open && <Folio key={open.name} repository={open} byHandAsOf={asOf.byHand} onClose={() => setOpen(null)} />}
    </Stretch>
  );
}
