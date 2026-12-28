# Writing and publishing

The editor at `/admin`. Only the Clerk accounts listed in `ADMIN_USER_IDS` can open it. [cms.md](cms.md) explains how it is set up.

## What it can change

- **Content**: articles, journal entries, travels, AI Lab notes and experiments, projects, experience, research articles and research notes.
- **Pages and facts**: the text and links of Home and Contact, facts about you, and how each page looks in search and when shared.
- **Media library**: every photograph.

The drawings, rooms and layouts are code and are not touched by it.

## Save, publish, archive

- **Save draft** keeps your words privately. Readers go on seeing the published version.
- **Publish** checks the form first. Anything wrong is listed at the top.
- **Take down** turns a published entry back into a draft.
- **Archive** takes an entry off the site and out of the way. **Restore as a draft** brings it back. Only something in the archive can be deleted for good, and it asks once more.
- A few entries that other pages are built on cannot be taken down or archived.
- **Earlier versions** fills the form with an older copy. Nothing changes until you save.
- A date in the future holds an article, journal entry or note back until then.
- An address cannot change once published, so old links keep working.

## Writing

The text is edited as it will look, with headings, lists, links, pictures, tables, code, boxes and videos. **Edit as plain text** shows the same words as
Markdown, and either can be used at any time.

## Photographs

- Add many at once on the **Media library** page, or while writing. They are made smaller and turned into WebP. Hidden details, such as where a photo was taken, are removed.
- The original is kept in private, up to 60 MB. Only you can download it. When you replace or delete a picture its original goes too, about a day later.
- **What it shows** is read aloud to people who cannot see the picture. Every photograph in a journey needs it.
- **Replace the file** changes the picture everywhere it is used, and the old address leads to the new one.
- A picture cannot be deleted while a page, a draft or the archive uses it. The library lists where that is.

## The Traveller's Journal

Each journey is one entry under **Travels**, shown on the Blog page and at `/blog/travels/<name>`. A journey is made of pages. Each has an optional heading, a
story, photographs, and a layout (or leave the layout to the shapes of the photographs). It needs at least one photograph before it can be published. Buttons by country
appear once there are six journeys in two or more countries.

## Experiments

A result marked **Measured** or **Simulated** needs its evidence, such as the notebook or log it came from. The form will not publish it without.

## When it appears

- **On this computer**: at once in `npm run dev`. The published words are also copied into `content/`. Visitors see them after a deploy.
- **On the hosted site**: articles, journal, travels, notes and research appear within about a minute. Projects, experience, experiments, facts and page texts are part of
  the built site, so publishing one starts a new build, which takes a few minutes.
