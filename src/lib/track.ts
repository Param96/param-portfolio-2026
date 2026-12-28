import type { PostHog } from "posthog-js";

type Facts = Record<string, unknown>;
type Work = (client: PostHog) => void;

let client: PostHog | null = null;
const waiting: Work[] = [];

/** Runs now if analytics has loaded, or as soon as it has. Forgotten if it never does. */
export function whenTracking(work: Work): void {
  if (client) work(client);
  else if (waiting.length < 100) waiting.push(work);
}

/** PostHog is fetched after the page has loaded (PostHogProvider.tsx), so it never competes with the scenery. Events until then are kept, with their own times. */
const analytics = {
  capture(event: string, facts?: Facts): void {
    const timestamp = new Date();
    whenTracking((posthog) => posthog.capture(event, facts, { timestamp }));
  },
};
export default analytics;

export function startTracking(loaded: PostHog): void {
  client = loaded;
  for (const work of waiting.splice(0)) work(loaded);
}
