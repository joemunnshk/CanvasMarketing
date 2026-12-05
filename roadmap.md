# Roadmap

## Current goal
Ship v1 of the Steph Curry TBC index: every Season 1 and Season 2 card with every parallel and print run, searchable, with
the known promo and chase cards added by hand and sourced.

## This week
1. Scaffold the repo from the Hero Rush Index (web + admin apps, same stack and deploy setup).
2. Import `data/raw/TBC_Season_Checklists.csv` into `cards.json` / `sets.json` with a repeatable import script.
3. Resolve or flag every item in `context/data-issues.md`, using `data/corrections.json` for fixes.
4. Add the promo and chase cards (Hanzi Chase, GOAT Chase, Mickey Ardell Chase, others Joe lists) with source links.
5. Card list, card page and set page with search, filtered by season, parallel and print run.
6. Deploy to GitHub Pages.

## Out of scope for v1
- Prices, sales history or market values
- User accounts, collection tracking or "have / want" lists
- Other players or artists' Curry collections (Ken Karl, Louis Wes, Lee Olsen, PiggyBanX)
- Posters and non-card products
- Any scraping that needs a login

## Decisions to confirm (see `context/open-questions.md`)
- Repo name and site URL
- Where card images come from
