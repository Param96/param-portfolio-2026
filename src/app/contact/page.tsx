import { worldColourCss } from "@/world/colours";
import Board from "@/world/signal/Board";
import Outpost from "@/world/signal/Outpost";
import Ways from "@/world/signal/Ways";
import Writing from "@/world/signal/Writing";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/castle/leaving.css";
import "@/world/signal/signal.css";

/** The Signal. The metadata is in layout.tsx. */
export default function ContactPage() {
  return (
    <div className="world j-journey o-hill relative">
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Outpost />
      <div className="o-below">
        <Writing />
        <Ways />
        <Board />
      </div>
    </div>
  );
}
