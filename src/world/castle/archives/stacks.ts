import { SHELVES, type Shelf } from "@/content/repositories";
import type { Repository } from "@/lib/github/archive";

/** The books on one shelf: featured first, his own work before forks, and empty repositories last. */
export const onShelf = (repositories: Repository[], shelf: Shelf) => repositories.filter(({ shelves }) => shelves.includes(shelf)).sort((a, b) =>
  Number(b.featured) - Number(a.featured) || Number(a.quiet) - Number(b.quiet) || Number(a.isFork) - Number(b.isFork) || b.stars - a.stars || a.name.localeCompare(b.name));

export const shelfNames = (repository: Repository) => repository.shelves.map((shelf) => SHELVES[shelf]);
/** "27 December 2026". Dates are GitHub's, in UTC, so that everybody reads the same one. */
export const written = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
