---
name: checklist-audit
description: Use when the TBC checklist sheet has been re-exported or a new season or card has been added, to find data errors before import.
---

# Audit the checklist

For each season in `data/raw/`:
1. Check that the number of parallel names in the header matches the number of print-run columns.
2. For each card, compare each parallel's value with the header's print run. List every mismatch, blank and 0.
3. Compare each row's stated total with the sum of its columns.
4. Flag dates that are impossible, out of order, or in a year outside the season.
5. Flag duplicate card names and cards with more than one subject.
6. Compare against the last import: new cards, removed cards and changed print runs.

Update `context/data-issues.md` with the findings. Propose entries for `data/corrections.json` (with the reason and the
evidence for each) but **don't apply them** until Joe approves. End with Must fix / Should fix / OK.
