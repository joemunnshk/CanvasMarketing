# Kickoff prompt (paste into Claude Code, in plan mode)

Use plan mode. Don't edit anything until I approve the plan.

Read CLAUDE.md, roadmap.md, review.md and everything in context/. Then read joemunnshk/MarvelHeroRush. This project copies
its stack, structure, data model and deploy setup for Steph Curry "To Be Continued" cards from Canvas Marketing.

The first ticket is to scaffold the repo from the Hero Rush Index and import Season 1 and Season 2 from
data/raw/TBC_Season_Checklists.csv into cards.json and sets.json with a repeatable import script. Don't add promo cards yet;
they're the next ticket.

In your plan, give me:
- the data model for a TBC card (seasons, parallels with print runs, more than one subject, official vs manual source)
- how each item in context/data-issues.md will be handled: fixed in data/corrections.json with a reason, or flagged on
  the site
- the files you'll create, and the ones from MarvelHeroRush you'll leave out (for example the sync script, since TBC has no API)
- how you'll check it works: the validate script, the build, and the site in the preview on desktop and mobile
- what you're deliberately leaving out of this ticket

Done means: the site runs locally, all 82 base cards (41 per season) show with every parallel and print run, search finds
any card by name, validate-data passes, and you've summarised what changed, what you tested and what I need to review.
