/**
 * The Traveller's Journal: photographs and short stories, kept in the admin area. Every word and every place is
 * Param's own; nothing here fills in for him. Pure, so all of it can be tested without a browser.
 */
export const LAYOUTS = [
  { value: "full", label: "Full width, one after another" }, { value: "pair", label: "Side by side" }, { value: "editorial", label: "One large, the rest beside it" },
  { value: "masonry", label: "A wall of photographs" }, { value: "polaroid", label: "Polaroids, taped in" },
] as const;
export type Layout = (typeof LAYOUTS)[number]["value"];
export interface Photo { src: string; alt: string; width?: number; height?: number; caption?: string; place?: string }
export interface Leaf { heading?: string; story?: string; layout?: Layout; photos?: Photo[] }
/** As it is written in the admin area. */
export interface Collection { id: string; slug: string; title: string; destination: string; country: string; when?: string; intro: string; note?: string; highlights?: string[]; tags?: string[]; featured?: boolean; cover?: Photo; pages: Leaf[]; updatedAt?: string; seo?: { metaTitle?: string; metaDescription?: string; image?: Photo } }
export interface Sheet { heading: string | null; story: string[]; layout: Layout; photos: (Photo & { /** Its place among all the photographs of the journey, for the viewer. */ at: number })[] }
export interface Journey extends Omit<Collection, "pages" | "cover" | "tags" | "highlights"> { cover: Photo; count: number; sheets: Sheet[]; tags: string[]; highlights: string[] }

const tall = ({ width = 3, height = 2 }: Photo) => height > width;
/** What suits these photographs, when nobody has chosen. */
export function suits(photos: readonly Photo[]): Layout {
  if (photos.length <= 1) return photos.some(tall) ? "polaroid" : "full";
  if (photos.length === 2) return "pair";
  return photos.length <= 4 ? "editorial" : "masonry";
}
/** Ready to be shown. A journey without a photograph has nothing to paste in, so it is left out. */
export function lay(all: readonly Collection[]): Journey[] {
  const ready = all.flatMap((one): Journey[] => {
    let at = 0;
    const sheets = (one.pages ?? []).map(({ heading, story, layout, photos = [] }): Sheet => ({ heading: heading ?? null, story: (story ?? "").split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean), layout: layout ?? suits(photos), photos: photos.map((photo) => ({ ...photo, at: at++ })) }));
    const cover = one.cover ?? sheets.flatMap(({ photos }) => photos)[0];
    return cover && at > 0 ? [{ ...one, cover, count: at, sheets, tags: one.tags ?? [], highlights: one.highlights ?? [] }] : [];
  });
  return [...ready.filter(({ featured }) => featured), ...ready.filter(({ featured }) => !featured)];
}
/** Countries are only worth a row of buttons once there are enough journeys to sort. */
export function countries(journeys: readonly Pick<Journey, "country">[]): string[] {
  const names = [...new Set(journeys.map(({ country }) => country))];
  return journeys.length >= 6 && names.length >= 2 ? names : [];
}
export const where = ({ destination, country }: Pick<Collection, "destination" | "country">) => (destination.toLowerCase().includes(country.toLowerCase()) ? destination : `${destination}, ${country}`);
export const photosOf = ({ sheets }: Pick<Journey, "sheets">) => sheets.flatMap(({ photos }) => photos);
