# Roadmap

## Current goal
Ship v1 of the Steph Curry TBC index: every Season 1 and Season 2 card with every parallel and print run, searchable, with
the known promo and chase cards added by hand and sourced.

## Done (5 Dec 2026)
- Scaffolded from the Hero Rush Index: web and admin apps, same stack and deploy setup.
- `npm run import` builds all 82 season cards from the checklist; every known data problem is flagged on its card.
- Placeholder groups and entries for the GOAT, Hanzi and Mickey Ardell chases, Season 2 autographs, My Brother's Keeper and
  other promos, editable in the admin app.
- Card list with search and filters (set, type, parallel, missing picture), card pages with the parallels table, sets page.
- "Fetch card pictures" GitHub Action for the checklist's Drive pictures.

## Next
1. Run the picture workflow and fix any pictures that fail to download.
2. Joe confirms the open items in `context/open-questions.md` (totals, the unnamed Season 2 parallel, the dates).
3. Split each chase and autograph placeholder into individual cards once their lists are known, and add other promos.

## Out of scope for v1
- Prices, sales history or market values
- User accounts, collection tracking or "have / want" lists
- Other players or artists' Curry collections (Ken Karl, Louis Wes, Lee Olsen, PiggyBanX)
- Posters and non-card products
- Any scraping that needs a login

## Decisions
- Repo: `joemunnshk/CanvasMarketing` (public), hosted on GitHub Pages.
- Pictures: the checklist's Google Drive links; "Picture coming soon" until a picture exists.
- Promos, chases and autos are in scope for v1.
