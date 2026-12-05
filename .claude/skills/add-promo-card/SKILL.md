---
name: add-promo-card
description: Use when Joe gives a Steph Curry TBC promo, chase or other card that isn't in the official checklist (a link, photo or description) and wants it added to the index.
---

# Add a promo or chase card

1. Collect the facts from what Joe gave you: card name, season or grouping, date, parallels and print runs, how it was
   distributed (case hit, event, giveaway), and image. Leave anything not stated blank. Never guess.
2. Put the card in the set it's pulled from (S1 or S2 for chases and autographs from season packs). Only a card sold
   on its own gets a group in `sets.manual.json`; propose one, with a `note` saying it is not an official product code.
3. Add the card in the admin app (`npm run dev:admin`) or directly in `cards.json`, with `source: "manual"`, a generated ID in the project's format, `notes` and at least one
   entry in `sources[]` (label plus URL). If the image comes from a seller's listing, say so in `notes`.
4. Run `node scripts/validate-data.mjs`.
5. Reply with the card as entered, what was left blank and why, and the link to check.
