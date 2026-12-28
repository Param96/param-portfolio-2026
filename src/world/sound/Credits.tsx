import { LICENCES, NATURE, PLAYLISTS, TOUCHES, TRACKS, type Layer, type Realm } from "./recordings";
import { mixFor, seats } from "./soundscapes";
import { WORLD_TIMES } from "../palette";

const link = ({ name, url }: { name: string; url: string }) => <a href={url} target="_blank" rel="noreferrer">{name}</a>;
/** The loops that can ever be heard in one place. */
const loops = (realm: Realm) => (Object.keys(NATURE) as Layer[]).filter((layer) => WORLD_TIMES.some((time) => seats(realm).some((seat) => mixFor(seat, time, true)[layer] > 0)));

/** Who made what is playing here, and on what terms. */
export default function Credits({ realm }: { realm: Realm }) {
  const { music, nature } = LICENCES[realm], heard = loops(realm).map((layer) => NATURE[layer]);
  const by = (author: string) => PLAYLISTS[realm].filter((id) => TRACKS[id].author === author).map((id) => `“${TRACKS[id].title}”`).join(", ");
  return (
    <details>
      <summary>Sound credits</summary>
      {realm === "castle" ? (
        <>
          <p>{PLAYLISTS.castle.map((id) => `“${TRACKS[id].title}”`).join(", ")}: music by Kevin MacLeod ({link({ name: "incompetech.com", url: TRACKS["village-consort"].page })}), licensed under {link(music)}. Changed only in volume and file format.</p>
          <p>Workshop sounds by Joseph Sardin, {link({ name: "BigSoundBank.com", url: "https://bigsoundbank.com" })} ({heard.map((loop) => ("also" in loop ? `${loop.title}, ${loop.also}` : loop.title)).join(", ")}): {link(nature)}. Softened and set to repeat.</p>
        </>
      ) : realm === "nexus" ? (
        <>
          <p>{by("Kevin MacLeod")}: music by Kevin MacLeod ({link({ name: "incompetech.com", url: TRACKS.aretes.page })}), licensed under {link(music)}. Changed only in volume and file format.</p>
          <p>Laboratory sounds ({heard.map(({ title }) => title.toLowerCase()).join(", ")}): {link(nature)}.</p>
        </>
      ) : realm === "woods" || realm === "signal" ? (
        <>
          <p>{PLAYLISTS[realm].map((id) => `“${TRACKS[id].title}”`).join(", ")}: {link(music)}. They were written in code and are played by calculated {realm === "woods" ? "strings, bells and piano" : "bells, harp, piano and strings"}, not by musicians.</p>
          <p>{realm === "woods" ? "Forest" : "Hill"} sounds ({heard.map(({ title }) => title.toLowerCase()).join(", ")}): {link(nature)}.</p>
        </>
      ) : realm === "library" ? (
        <>
          <p>{by("Kevin MacLeod")}: music by Kevin MacLeod ({link({ name: "incompetech.com", url: TRACKS["frost-waltz"].page })}). {by("Scott Buckley")}: music by Scott Buckley ({link({ name: "scottbuckley.com.au", url: TRACKS.skyward.page })}). All licensed under {link(music)}. Changed only in volume and file format.</p>
          <p>Library sounds ({heard.map(({ title }) => title.toLowerCase()).join(", ")}): {link(nature)}.</p>
        </>
      ) : (
        <>
          <ul>{PLAYLISTS.meadow.map((id) => <li key={id}><a href={TRACKS[id].page} target="_blank" rel="noreferrer">{TRACKS[id].title}</a>, {TRACKS[id].author}</li>)}</ul>
          <p>Music: {link(music)}.</p>
          <p>Nature sounds from Mixkit ({[...heard, ...Object.values(TOUCHES)].map(({ title }) => title).join(", ")}): {link(nature)}.</p>
        </>
      )}
    </details>
  );
}
