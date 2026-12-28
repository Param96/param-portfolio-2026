import { useId, type ReactNode } from "react";

interface Props { name: string; hint?: string; value: number; min?: number; max?: number; step?: number; shown?: ReactNode; /** The value in words, for screen readers. */ spoken?: string; onChange: (value: number) => void }
/** A brass knob with a slider under it. The slider does the work, so it answers to a finger, a mouse and the arrow keys. */
export default function Dial({ name, hint, value, min = 0, max = 100, step = 1, shown = value, spoken, onChange }: Props) {
  const id = useId();
  return (
    <div className="m-dial">
      <svg viewBox="-30 -30 60 60" aria-hidden="true"><path d="M-18.4 18.4A26 26 0 1 1 18.4 18.4" fill="none" stroke="#8ff5e6" strokeWidth="3" strokeDasharray="1.5 7.2" strokeLinecap="round" /><circle r="19" fill="#c99a4e" stroke="#2a1d18" strokeWidth="3" /><circle r="13" fill="#e9c47c" /><path d="M0-6V-16" stroke="#2a1d18" strokeWidth="4" strokeLinecap="round" style={{ transform: `rotate(${(-135 + ((value - min) / (max - min)) * 270).toFixed(0)}deg)` }} /></svg>
      <label htmlFor={id}>{name}</label><output htmlFor={id}>{shown}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={spoken} aria-describedby={hint ? `${id}-hint` : undefined} onChange={(event) => onChange(Number(event.target.value))} />
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
