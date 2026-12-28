# The CMS

One admin area, at `/admin`, for everything on the site that can be edited. [editor.md](editor.md) explains writing and publishing.

## Where things are kept

| What | Where |
| --- | --- |
| Words, drafts, archive, earlier versions | The Postgres database. This is the only place anything is saved |
| Photographs and originals | A private Cloudflare R2 bucket. While working on this computer, `.cms/files/` |
| Who changed what | The `audit_log` table, which cannot be edited or emptied |
| `content/*.json` | A copy of what is published, for the build and for Git. Drafts are never in it. Do not edit it by hand: the next publish or build writes over it |

**Switched to the database**, on this computer, on 2026-12-28: all twelve kinds. **Hosted: not yet.** Add the date here when it is.

## Working on this computer

`npm run dev` starts a private Postgres in `.cms/` and fills it from `content/` the first time, if Postgres is installed and `DATABASE_URL` is not set. `npm run db:stop` stops it.
`.cms/` is not in Git. It holds your drafts and original photographs, so back it up or move it to the hosted database.

## Going live

1. Create a Postgres database at Neon and a **private** R2 bucket at Cloudflare. Leave the bucket's public address off.
2. Put these in Vercel. They are secrets: never commit them or give them a `NEXT_PUBLIC_` name.

| Name | What it is |
| --- | --- |
| `ADMIN_USER_IDS` | The Clerk user IDs allowed in, separated by commas |
| `DATABASE_URL` | The Postgres address. On Neon, use the **pooled** one |
| `R2_ACCOUNT_ID` | The Cloudflare account ID |
| `R2_BUCKET` | The bucket's name |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | An R2 token for that bucket only, with **Object Read & Write** |
| `CRON_SECRET` | Any random text of at least 16 characters. Turns on the daily backup |
| `CONTENT_BUILD_HOOK` | A Vercel Deploy Hook for the branch that is deployed. Builds again when something bundled with the site is published |

3. In the bucket's CORS settings, allow `PUT` with the header `Content-Type` from `https://parampatel.in`. Originals go straight from your browser to the bucket. Without this, photographs still work but their originals are not kept.
4. Run these once, with `DATABASE_URL` and the four `R2_` settings given to the command (not saved in `.env.local`, or `npm run dev` would use the live database):
   - `npm run db:migrate` makes the tables.
   - `npm run content:move` copies everything over: drafts, archive, earlier versions and pictures. It compares every word, and stops without changing anything if one differs or if the database is not empty.
5. Deploy, then open **Health and activity** in the admin area. It says whether each part is working.

**Going back**: remove `DATABASE_URL` in Vercel and deploy. The site is then built from `content/` as committed. Nothing in the database is lost. Pictures added through the library need the database and R2.

## Backups

- Once a day, every word and the list of pictures are kept in the bucket under `backups/`: the last 31 days, and one for each month of the year.
- **Download a backup** on **Health and activity** gives the same file by hand. The photographs themselves are only in the bucket.

## The database

A migration that has run must never be edited. Write a new numbered file in `db/migrations/`, raise `SCHEMA` in `src/lib/cms/db.ts`, and run `npm run db:migrate`.

## Adding another kind of content

Describe it once in `KINDS` in `src/lib/cms/kinds.ts`, and add its file in `content/`. The menu, list, form, checks, drafts, archive, earlier versions and activity log all follow from that.
Then read it in `src/content/published.ts` to show it on a page. `npm run content:move` adds a new kind to a database that already holds the others.
