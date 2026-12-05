# TBC Index

An unofficial, searchable database of every Stephen Curry "To Be Continued" card from Canvas Marketing (Adhesive
Artifacts): every season card with every parallel and print run, plus the chases, autographs and promos that the official
checklist leaves out.

It's built the same way as the Hero Rush Index (`joemunnshk/MarvelHeroRush`), with Vite, React and TanStack Router. A
static site lives in `apps/web`, and a local-only admin app lives in `apps/admin`.

## Getting started

```bash
npm install
npm run dev:web      # site at http://localhost:5180
npm run dev:admin    # admin app at http://localhost:5181
```

## Where the data comes from

**Season cards.** `npm run import` rebuilds Seasons 1 and 2 from `data/raw/TBC_Season_Checklists.csv` (an export of the
TBC Season Checklists Google Sheet) into `apps/web/src/data/cards.json` and `sets.json`. Never edit `data/raw/`. To fix or
flag something, use `data/corrections.json`: a fix changes a value and gives a reason; a flag shows a "To check" note on the
card's page. To update for a new card or season, export the sheet again over the CSV, add the card's Drive picture link to
`data/raw/image-links.tsv`, and run `npm run import`.

**Promos, chases and autographs.** These are cards with `"source": "manual"`. The import never changes them. A card goes in the set it's pulled
from: the GOAT, Hanzi and Mickey Ardell chases and the Season 2 autographs are in Season 2. Cards sold on their own get a
group in `sets.manual.json` (My Brother's Keeper, Other promos), and each group says it isn't an official product code. Add and edit them in the admin app, and give every
card a source link. Chases and autos start as one placeholder entry per group; split them into one entry per card once the
card list is known.

**Pictures.** Season card pictures come from the Google Drive files that the checklist links to. Hand-entered cards use the
admin app's upload, or a picture link in `imageUrl`. `npm run images` downloads any that are missing into
`apps/web/public/cards/` as `.webp`. The **Fetch card pictures** GitHub Action does the same and commits them, then the
site redeploys. A card with no picture shows "Picture coming soon".

## Checks

`npm run validate` checks for unique IDs, valid print runs and a source link on every hand-entered card. Claude Code runs
it after every edit (see `.claude/settings.json`).

## Hosting

GitHub Pages, as for the Hero Rush Index. `.github/workflows/deploy-pages.yml` builds and publishes on every push to `main`
that changes the site, and after the picture workflow runs. In the repo's settings, Pages takes its source from GitHub
Actions. Netlify (`netlify.toml`) and Vercel (`vercel.json`) also work.

## Working with Claude

- `CLAUDE.md`: how Claude works on this project
- `roadmap.md`: what matters now and what is out of scope
- `review.md`: the checklist every change is judged against
- `context/`: sources, known data problems, open questions
- `routines/`: prompts for recurring tasks (a weekly check for new drops, a review of every pull request)
- `.claude/skills/`: `add-promo-card`, `checklist-audit`, `unslop`
