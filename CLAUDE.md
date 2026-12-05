# CLAUDE.md: how to work on this project

## What this is, in one line
An unofficial, searchable database of every Stephen Curry "To Be Continued" (TBC) card from Canvas Marketing (Adhesive Artifacts):
every season, card, parallel and print run, plus the promo and chase cards the official checklist leaves out.

## Business context
- **Owner:** Joe. He collects and trades high-end cards and built the Hero Rush Index (`joemunnshk/MarvelHeroRush`) the same way.
- **Who uses it:** collectors chasing a rainbow or a specific parallel, and buyers checking how rare a card is before paying for it.
- **What they need:** to find any card in seconds and see its date, its moment, every parallel with its print run, and where the
  information comes from.
- **The promise:** the most complete TBC checklist anywhere, with nothing made up.

## Copy the Hero Rush Index
Before you build anything, read `joemunnshk/MarvelHeroRush`. Use its stack, structure and conventions unless `roadmap.md`
says otherwise:
- Vite + React + TanStack Router. `apps/web` is the static public site. `apps/admin` is a local-only admin app.
- Data lives in JSON in `apps/web/src/data/`. Each card has `source: "official"` (from the Canvas checklist) or
  `source: "manual"` (promos and anything else hand-entered), plus `notes` and `sources[]` with a label and URL.
- A grouping that is not an official product, such as "GOAT Chase", says so in its `note`.
- The site is deployed to GitHub Pages by `.github/workflows/deploy-pages.yml`.

## Data rules (the most important section)
1. **Never invent a card, date, print run or image.** When something is unknown, leave it blank and say so in `notes`.
2. **Every manual card needs at least one source link.** If an image comes from a seller's listing, say so in `notes`.
3. **Store raw checklist data as it is.** Fix errors in a separate, reviewable layer (`data/corrections.json`), never by
   editing `data/raw/`. Every correction gives the reason and its evidence.
4. **A print run is per card and per parallel.** Do not assume every card has the same rainbow. Season 2 changes partway
   through (see `context/data-issues.md`).
5. **Check totals against the column sums.** If they don't match, flag it. Don't guess which number is right.

## Working style
- Explain the plan before you edit anything that changes the data model or what users see.
- Make small changes that can be reviewed: one ticket per change, with no files touched outside that ticket's scope.
- Keep to the existing code style. Don't add libraries the Hero Rush Index doesn't already use without asking.
- After each change, run `npm run validate` and `npm run build:web`, then open the site in the preview and check it.
- Season data changes go through `npm run import` and `data/corrections.json`, never by editing `cards.json` by hand.
- Finish every task with a summary of **what changed, what you tested and what needs Joe's review.**

## Quality bar
- A first-time visitor can find any card from search or filters in under 5 seconds.
- Every card page shows its season, date, name, moment and every parallel with its print run, and links its sources.
- It works on mobile; most collectors check cards on their phones.
- Copy is plain and specific. No hype and no invented facts. The site states that it is unofficial.

## Files that run this project
- `roadmap.md`: what matters now and what is out of scope. Read it before planning.
- `review.md`: the checklist every change is judged against before it ships.
- `context/`: sources, parallels, known data problems and open questions.
- `routines/`: prompts for recurring tasks.
