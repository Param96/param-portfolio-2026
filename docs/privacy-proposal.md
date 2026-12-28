# Privacy page: revised draft and open points

Draft of 28 December 2026. The wording is in `src/app/privacy/page.tsx`. It is unpublished: the page, its footer link and its sitemap entry appear only once `PRIVACY_APPROVED` in `src/content/terms.ts` is `true`. Every earlier statement is kept.

## Added, and where the code does it

| Addition | In the code |
|---|---|
| Analytics starts on arrival, and there is no choice yet | `PostHogProvider.tsx`, `GoogleAnalytics.tsx` |
| Upstash runs the database holding the scrambled IDs | `api/analytics/live/route.ts`, `api/contact/route.ts` |
| How long contact messages are kept (Param's wording) | `api/contact/route.ts` has no database of messages |
| Up to three earlier questions go with a new one | `world/kingdom/ask.ts` |
| Gemini's free plan and what it allows | Google AI Studio and Google's terms |
| The assistant briefly processes the IP address in memory | `api/chat/route.ts` |
| Music, preferences, discoveries, bookmarks and visit count stay in the browser | `world/sound/store.ts`, `world/store.ts`, `BlogArticleActions.tsx`, `lib/store.ts` |

Videos are left out until an article contains one.

## Found on 28 December 2026

- **PostHog:** the code sets no recording option, so PostHog's own project settings decide whether visits are recorded. Those settings need Param's sign-in and have not been seen. The hosted site has no PostHog key built in, so PostHog does not start there now.
- **PostHog, if recording is on:** PostHog's documentation says typed input is masked by default, and that other text on a web page may not be. It gives 30 days' retention on the free plan. Neither has been checked against this project.
- **Gemini terms (effective 23 March 2026):** without an active billing account on the key's project, Google may use questions and answers to improve its products, and people may review them. With one, Google says it does not, and keeps them for a limited time to detect misuse. For visitors in the EEA, Switzerland and the UK the paid data terms apply either way, but sites offered to them must use the paid service.
- **Gemini plan:** on 28 December 2026 all three keys in Param's Google AI Studio, including the one named "portfolio", were on the free tier. The draft now says what that allows. Which key the hosted site uses has not been confirmed.
- **Gemini and age:** the same terms do not allow use in a service aimed at, or likely to be used by, people under 18.

## Before publishing

1. Param: is session recording on in PostHog, and is PostHog meant to run on the hosted site?
2. Param: stay on Gemini's free plan, or turn on billing? With billing, the free plan sentence must change. Confirm the hosted site uses one of the three keys.
3. Lawyer: must visitors be asked before analytics starts?
4. Lawyer: do the Gemini rules on region and age affect a public portfolio?
5. Param: approve the draft.
