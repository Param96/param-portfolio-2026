# The Experimental Logbook

Your own journal on the AI Lab page. Every entry is an **AI Lab logbook** note in the editor at `/admin`,
written without touching code, and kept in `content/notes.json`. The five experiments above it are different: they are records with evidence, kept in
`content/experiments.json`, edited under **Experiments**, and checked by `tests/workshop.test.mjs`.

## What belongs here

Things you saw, compared, built, got wrong or still wonder about. Not explanations of well-known ideas: those suit the Blog.
If a number is in the note, say where it came from. Leave out internship work, company data and private results.
Entries waiting for your approval are in `docs/logbook-drafts.md`.

## Add a note

1. Open `/admin` and choose **New** under the AI Lab logbook.
2. Write a **Title** (the address fills itself in), and write a **Short description** (what the card says).
3. Optional: write the **Full note**. The buttons above it add pictures, boxes-and-arrows diagrams and code.
4. Choose a category and tags. Link related notes, and the experiment it belongs to.
5. Press **Publish**. [The editor guide](editor.md) says when it appears.

## Where a note appears

- **Every** published note is in the full logbook, newest first, and can be searched and filtered.
- The **board** holds ten: featured notes first, then your newest ones that have a full note. While
  there are fewer than three of those, short notes are pinned up too.
- The **pad** holds the two newest notes that have only a short description and are not on the board.
- Each note has its own address: `/ai-lab#note-<slug>`.

## Drafts

- A note that has not been published is private. So are its unpublished edits: readers keep seeing the last published version.
- A published note with a **Date created** in the future stays hidden until then.
- To take a note down, choose **Take down** in the editor. It becomes a draft again.

## What is checked

`check` in `src/content/logbook.ts` reads each note before it is shown. A note with no title or description, no date, a badly
formed slug, or a slug that is already taken is left out, with a line in the server log saying why. A picture or block that
cannot be read is skipped, and the rest of the note is still shown.

## Fields

Unique ID and last-updated date (kept by the editor) · title · slug · date created · category · short description ·
full note (text, pictures, diagrams, code) · tags · related notes · experiment · featured ·
card picture · colour. Categories are listed once, in `CATEGORIES` in `src/content/logbook.ts`; the page takes its tabs from
the notes themselves, so a category with no notes has no tab.

## How it stays quick

Lists are sent twelve cards at a time from `/api/logbook`. The text of a note is searched on the server, and sent only when
that note is opened, from `/api/logbook/<slug>`.
