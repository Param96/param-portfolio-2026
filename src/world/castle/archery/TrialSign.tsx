import type { Ref } from "react";
import { Arrow, Bow } from "./pieces";

/** The sign that hangs under the main button. */
export default function TrialSign({ ref, onClick }: { ref: Ref<HTMLButtonElement>; onClick: () => void }) {
  return (
    <button ref={ref} type="button" className="c-trial" aria-haspopup="dialog" onClick={onClick}>
      <svg viewBox="-34 -72 124 144" aria-hidden="true"><Bow /><g transform="translate(66 0)"><Arrow /></g></svg>Try the Archer’s Trial
    </button>
  );
}
