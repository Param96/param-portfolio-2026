import { education } from "@/content/profile";
import Inhabitant from "./Inhabitant";
import { Light } from "../environment/lights";
import Creature from "./Creature";
import { Painted, SmallLife, Stretch, Track } from "./scenery";

export default function Schoolhouse() {
  return (
    <Stretch id="education" labelledBy="education-heading" className="j-education">
      <Track d="M50 0C50 30 30 34 32 58C34 82 50 80 50 100" />
      <SmallLife seed={5} />
      <Creature kind="hedgehog" roam={[2.6, 0]} />
      <div className="j-wrap">
        <div className="j-school-yard">
          <Painted name="school" />
          <Inhabitant who="scholar" />
          <Light kind="candle" x="4%" y="calc(100% - 4px)" width={44} after={1.6} className="n-school-candle" />
        </div>
        <div className="j-book">
          <div>
            <h2 id="education-heading" className="j-hand">Education</h2>
            <p className="j-degree">{education.degree}</p>
          </div>
          <div>
            <p className="j-hand">Studying at</p>
            <p>{education.institution}</p>
            <p className="j-hand">Expected graduation</p>
            <p className="j-year">{education.expected}</p>
          </div>
        </div>
      </div>
    </Stretch>
  );
}
