# Review checklist

Judge every change against this list before it ships. Sort the findings into **Must fix**, **Should fix** and **OK to
ship**, and list any files changed outside the ticket's scope.

## Scope
- Does the change match `roadmap.md`, and does it stay inside its ticket?
- Is it small enough to review in the diff view?
- Did it add complexity or a library that wasn't needed?

## Data (any change here is a must-fix)
- Is any card, date, print run, parallel name or image invented or guessed?
- Does every manual card have at least one working source link?
- Did anything edit `data/raw/` directly instead of going through `data/corrections.json`?
- Does `node scripts/validate-data.mjs` pass: unique IDs, a print run on every parallel, totals that match the column sums?
- Are card counts per season the same as before, unless the ticket was to add or remove cards?

## Site
- Can a first-time visitor find a given card in under 5 seconds?
- Does every card page show its season, date, moment, all its parallels with print runs, and its sources?
- Do search and filters work on mobile? Are tap targets big enough?
- Do images load, and does a card with no image show a clear placeholder?
- Is there an unofficial-site notice, and are the console and network free of errors?

## Ship
- Does `npm run build:web` pass?
- Will the GitHub Pages workflow still deploy to the right base path?
