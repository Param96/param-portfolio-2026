# The CMS

One admin area, at `/admin`, for everything on the site that can be edited. [editor.md](editor.md) explains writing and publishing.

## Where things are kept

| What | Where |
| --- | --- |
| Words, drafts, archive, earlier versions | The Postgres database. This is the only place anything is saved |
| Photographs and originals | A private Backblaze B2 bucket. While working on this computer without B2 settings, `.cms/files/` |
| Who changed what | The `audit_log` table, which cannot be edited or emptied |
| `content/*.json` | A copy of what is published, for the build and for Git. Drafts are never in it. Do not edit it by hand: the next publish or build writes over it |

**Switched to the database**, on this computer, on 2026-12-28: all twelve kinds. **Hosted: not yet.** Add the date here when it is.

## Working on this computer

`npm run dev` starts a private Postgres in `.cms/` and fills it from `content/` the first time, if Postgres is installed and `DATABASE_URL` is not set. `npm run db:stop` stops it.
`.cms/` is not in Git. It holds your drafts and original photographs, so back it up or move it to the hosted database.

## Setting up Backblaze B2

1. **Bucket.** In Backblaze, open **B2 Cloud Storage**, **Buckets**, **Create a Bucket**. Choose **Private**. Copy the value of **Endpoint**, such as `s3.REGION.backblazeb2.com`.
2. **Old versions.** Open the bucket's **Lifecycle Settings** and choose **Keep only the last version of the file**. B2 only hides a file when the CMS deletes or replaces it. This rule then
   removes hidden files after a day. Without it, deleted photographs and old backups stay in the bucket for ever and are charged for.
3. **Key.** Open **Application Keys**, **Add a New Application Key**. Under **Allow Access to Bucket(s)** choose this bucket only, and for **Type of Access** choose **Read and Write**. Leave the file name prefix and duration empty.
   The `applicationKey` is shown once. The master key does not work here.
4. **Settings.** Put these in `.env.local` to use B2 on this computer, and in Vercel under **Settings, Environment Variables** for the hosted site. They are secrets: never commit them, paste them into a chat, or give them a `NEXT_PUBLIC_` name.

| Name | What it is |
| --- | --- |
| `B2_ENDPOINT` | The bucket's **Endpoint**, exactly as Backblaze shows it. `https://` in front is optional |
| `B2_REGION` | The middle part of the endpoint, between `s3.` and `.backblazeb2.com` |
| `B2_BUCKET` | The bucket's name |
| `B2_ACCESS_KEY_ID` | The key's `keyID` |
| `B2_SECRET_ACCESS_KEY` | The key's `applicationKey` |

5. **CORS**, so that the browser may send originals straight to the bucket. A key for one bucket is not allowed to change this rule, so it is done once with Backblaze's own command line tool
   (`brew install b2-tools`), which asks for a key that may: the master key works, and is forgotten again by the last line. The rule is in [b2-cors.json](b2-cors.json).

   ```
   /opt/homebrew/bin/b2 account authorize
   /opt/homebrew/bin/b2 bucket update --cors-rules "$(cat docs/b2-cors.json)" YOUR-BUCKET allPrivate
   /opt/homebrew/bin/b2 account clear
   ```

   The full path matters: Anaconda has a different program that is also called `b2`.

   Keep `allPrivate` at the end: it is what keeps the bucket private. Without this rule photographs still work, but their originals are not kept, and the library says so.
6. **Check it**: `npm run storage:check` tries everything the CMS needs with two tiny files of its own, says what to put right, and takes them away again.

Once the settings are there, photographs are kept in B2 and no longer in `.cms/files/`. If the library already held some, run `npm run storage:copy`. It copies them and their originals, compares every file, and never deletes or replaces anything.
Addresses such as `/media/name.webp` stay the same, so nothing that uses a picture has to change.

How it stays private: visitors only ever see `/media/...` on this site, which reads the bucket on the server and serves the small copy without location data. Originals and backups have no public address. An
administrator gets a link that lasts five minutes, and an upload address that lasts ten and fits one file of one kind. Each original is looked at after it arrives, and taken out again if it is over 60 MB or not a picture of that kind.

## Going live

1. Create a Postgres database at Neon, and set up B2 as above.
2. Put the five `B2_` settings in Vercel, and these:

| Name | What it is |
| --- | --- |
| `ADMIN_USER_IDS` | The Clerk user IDs allowed in, separated by commas |
| `DATABASE_URL` | The Postgres address. On Neon, use the **pooled** one |
| `CRON_SECRET` | Any random text of at least 16 characters. Turns on the daily backup |
| `CONTENT_BUILD_HOOK` | A Vercel Deploy Hook for the branch that is deployed. Builds again when something bundled with the site is published |

3. With the `B2_` settings in `.env.local`, run these once. Give `DATABASE_URL` to the command only: in `.env.local` it would make `npm run dev` use the live database.
   - `npm run storage:check` makes sure the bucket is ready.
   - `npm run db:migrate` makes the tables.
   - `npm run content:move` copies everything over: drafts, archive, earlier versions and pictures. It compares every word, and stops without changing the database if one differs or if it is not empty. Nothing on this computer is removed.
4. Deploy, then open **Health and activity** in the admin area. It says whether each part is working, and names any setting that is missing.

**Going back**: remove `DATABASE_URL` in Vercel and deploy. The site is then built from `content/` as committed. Nothing in the database is lost. Pictures added through the library need the database and B2.

## What publishing does, and what it does not

Four places, each with its own job:

| Place | Holds |
| --- | --- |
| GitHub | The code, and copies of what is published in `content/*.json` |
| Neon | Everything in the CMS: published words, drafts, archive, earlier versions, activity |
| Backblaze B2 | Photographs, originals and daily backups |
| Vercel | The built site. It keeps nothing of its own |

**Publishing never changes GitHub.** On the hosted site it saves to Neon. Articles, journal, travels, notes and research are then read from Neon within about a minute, with no build. For projects, experience,
experiments, facts and page texts it calls the Deploy Hook, which only starts a Vercel build. That build copies what is published out of Neon into its own `content/` before building, and throws the copy away afterwards. So the copies in
GitHub grow old without harm: the site always uses Neon.

To bring them up to date, run `npm run content:pull` with the live `DATABASE_URL`, then commit `content/`. It is worth doing now and then, because these files are what **Going back** uses.

## Backups

- Once a day, all words, drafts and archive, and the list of pictures with the names of their files, are kept in the bucket under `backups/`: one for each day of the month (the last 31 days), and one for each month of the year.
- **Download a backup** on **Health and activity** gives the same file by hand.
- Not inside them: the photographs themselves, which are only in the bucket, and earlier versions and the activity log, which are only in the database.

## The database

A migration that has run must never be edited. Write a new numbered file in `db/migrations/`, raise `SCHEMA` in `src/lib/cms/db.ts`, and run `npm run db:migrate`.

## Adding another kind of content

Describe it once in `KINDS` in `src/lib/cms/kinds.ts`, and add its file in `content/`. The menu, list, form, checks, drafts, archive, earlier versions and activity log all follow from that.
Then read it in `src/content/published.ts` to show it on a page. `npm run content:move` adds a new kind to a database that already holds the others.
