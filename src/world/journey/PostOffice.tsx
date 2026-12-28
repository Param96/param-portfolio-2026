import Link from "next/link";
import { AUTHOR_EMAIL } from "@/lib/seo";
import { Postbox } from "../environment/props";
import { Light } from "../environment/lights";
import Inhabitant from "./Inhabitant";
import { Painted, Signboard, SmallLife, Stretch, Track } from "./scenery";

export default function PostOffice() {
  return (
    <Stretch id="contact" labelledBy="contact-heading" className="j-contact">
      <Track d="M50 0C50 30 38 44 42 64C45 82 50 84 50 100" />
      <SmallLife seed={15} />
      <header className="j-head"><Signboard id="contact-heading" kicker="last post">Send a letter</Signboard></header>
      <div className="j-wrap">
        <div className="j-post">
          <svg className="j-postbox" viewBox="-60 -190 120 200" aria-hidden="true"><Postbox /></svg>
          <Inhabitant who="messenger" stroll={90} />
          <Light kind="post" x="calc(100% - 8px)" y="100%" after={0.7} className="n-post-lamp" />
        </div>
        <div className="j-letter">
          <p className="j-lead">A question, an idea, or something you would like to build together? The Messenger is going that way anyway.</p>
          <p className="j-actions">
            <Link className="j-button" href="/contact">Write to me</Link>
            <a className="j-button j-button-plain" href={`mailto:${AUTHOR_EMAIL}`}>Send an email</a>
          </p>
          <h3>Want to take a piece of the ecosystem with you?</h3>
          <p>Download my résumé, with my education, experience and projects.</p>
          <p className="j-actions"><a className="j-button j-button-plain" href="/resume.pdf" download="Param_Patel_Resume.pdf">Download résumé</a></p>
        </div>
      </div>
      <div className="j-under-blossom"><Painted name="alder" /><Inhabitant who="sleeper" /><Light kind="mushrooms" x="86%" y="calc(100% + 6px)" width={52} after={1.6} /></div>
    </Stretch>
  );
}
