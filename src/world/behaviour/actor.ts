import { follow, type Pose } from "../characters/rig";
import type { Motion } from "./poses";

export interface State {
  motion: Motion;
  /** Shortest and longest stay, in seconds. */
  seconds: [number, number];
  next: string[];
  /** Large movements wait until nobody else is making one. */
  large?: boolean;
  /** How quickly the body gets there. Sitting down takes longer than waving. */
  rate?: number;
}

/** Shared by everyone in a scene so that only one large movement happens at a time. */
export class Director {
  private holder: Actor | null = null;
  claim(actor: Actor): boolean {
    if (this.holder && this.holder !== actor) return false;
    this.holder = actor;
    return true;
  }
  release(actor: Actor): void {
    if (this.holder === actor) this.holder = null;
  }
}

export class Actor {
  pose: Pose;
  state: string;
  private age = 0;
  private stay: number;

  constructor(
    private readonly states: Record<string, State>,
    start: string,
    private readonly director: Director,
    private readonly random: () => number = Math.random,
  ) {
    this.state = start;
    this.pose = { ...states[start].motion(0, 0) };
    this.stay = this.duration(start);
  }

  private duration(name: string): number {
    const [low, high] = this.states[name].seconds;
    return low + this.random() * (high - low);
  }

  enter(name: string): void {
    this.director.release(this);
    if (this.states[name].large) this.director.claim(this);
    this.state = name;
    this.age = 0;
    this.stay = this.duration(name);
  }

  update(dt: number, clock: number): void {
    this.age += dt;
    if (this.age > this.stay) {
      const { next } = this.states[this.state];
      const wanted = next[Math.floor(this.random() * next.length)];
      if (this.states[wanted].large && !this.director.claim(this)) this.age = 0;
      else this.enter(wanted);
    }
    follow(this.pose, this.states[this.state].motion(this.age, clock), dt, this.states[this.state].rate ?? 9);
  }

  /** Straight into a state, already in position. */
  settle(name: string): void {
    this.enter(name);
    Object.assign(this.pose, this.states[name].motion(1, 1));
  }
}

/** Blinks at irregular intervals, now and then twice. */
export class Blink {
  private wait: number;
  private age = 1;
  constructor(private readonly random: () => number = Math.random) { this.wait = 1 + random() * 3; }
  update(dt: number): number {
    this.wait -= dt;
    this.age += dt;
    if (this.wait <= 0) {
      this.age = 0;
      this.wait = this.random() < 0.18 ? 0.28 : 2.2 + this.random() * 3.6;
    }
    return this.age < 0.16 ? Math.sin((this.age / 0.16) * Math.PI) : 0;
  }
}
