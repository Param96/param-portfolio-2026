import { CURRENT_FOCUS, EXCITES, OPEN_FOR, QUOTES } from "@/content/signal";

/** The noticeboard: what Param likes working on and is open to, pinned up in his own words. */
export default function Board() {
  return (
    <section id="noticeboard" className="o-notices" aria-labelledby="notices-heading">
      <div className="o-board">
        <h2 id="notices-heading">The Noticeboard</h2>
        <div className="o-pinned">
          <div className="o-column">
            <div className="o-pin o-excites">
              <h3>What Excites Me</h3>
              <dl>{EXCITES.map(({ main, sub }) => <div key={main}><dt>{main}</dt><dd>{sub}</dd></div>)}</dl>
            </div>
            <div className="o-quotes">{QUOTES.map(({ words, on }) => <figure key={on} className="o-pin o-quote"><blockquote>“{words}”</blockquote><figcaption>{on}</figcaption></figure>)}</div>
          </div>
          <div className="o-column">
            <div className="o-pin o-open"><h3>Open For</h3><ul>{OPEN_FOR.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div className="o-pin o-focus"><h3>Current Focus</h3><ul>{CURRENT_FOCUS.map((item) => <li key={item}>{item}</li>)}</ul></div>
          </div>
        </div>
      </div>
    </section>
  );
}
