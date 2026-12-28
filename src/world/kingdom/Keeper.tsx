import { Light } from "../environment/lights";
import Quillion from "../quillion/Quillion";

/** Sir Quillion at his own castle. The invitation and the chat are the same as everywhere else (world/quillion). */
export default function Keeper() {
  return (
    <div className="k-keeper">
      <Quillion as="keeper" className="k-quillon">
        <Light kind="torch" x="106%" y="97%" width={40} after={0.2} className="k-hearth" />
      </Quillion>
      <div className="k-scroll">
        <p className="j-hand">guardian of the kingdom, keeper of the story</p>
        <h2 id="kingdom-heading">Sir Quillion</h2>
        <p className="j-lead">He keeps the chronicles of Param’s studies, skills, roles and projects, and will look up anything you ask. What is not written down, he will not make up.</p>
      </div>
    </div>
  );
}
