import { achievement, credentials } from "@/content/profile";
import { Bunting, Medal } from "../environment/props";
import Inhabitant from "./Inhabitant";
import { Light } from "../environment/lights";
import Creature, { Burrow } from "./Creature";
import { Painted, Signboard, SmallLife, Stretch, Track } from "./scenery";

export default function Fair() {
  return (
    <Stretch id="achievements" labelledBy="achievements-heading" className="j-fair">
      <Track d="M50 0C50 30 58 40 54 60C50 80 50 80 50 100" />
      <SmallLife seed={13} petals={6} />
      <Bunting />
      <header className="j-head"><Signboard id="achievements-heading" kicker="worth a bit of bunting">Achievements</Signboard></header>
      <div className="j-podium">
        <Painted name="alder" />
        <Painted name="blossom" />
        <div className="j-rosette">
          <svg viewBox="-70 -60 140 190" aria-hidden="true"><Medal /></svg>
          <div><p className="j-hand">{achievement.event}</p><h3>{achievement.title}</h3></div>
        </div>
        <Inhabitant who="cheer" flip />
        <Burrow className="j-warren" /><Creature kind="rabbit" home={[-0.8, 0]} roam={[1.4, 0.1]} />
        <Creature kind="squirrel" home={[-2.9, -4]} roam={[-2.9, -4]} />
        <Light kind="torch" x="-3%" y="calc(100% + 26px)" width={34} after={0.5} className="n-wide" /><Light kind="torch" x="87%" y="calc(100% + 34px)" width={34} after={0.9} className="n-wide" />
      </div>
      <h3 className="j-slip" id="certificates-heading">Certifications &amp; programmes, completed</h3>
      <ul className="j-line" aria-labelledby="certificates-heading">
        {credentials.map((item) => (
          <li key={item.title}>
            <h4>{item.title}</h4>
            {(item.provider || item.date) && <p>{[item.provider, item.date].filter(Boolean).join(", ")}</p>}
          </li>
        ))}
      </ul>
    </Stretch>
  );
}
