# Known problems in the checklist (from a check of the sheet on 5 Dec 2026)

Neither season contains promo cards. Each has 41 base cards.

## Both seasons
- **Totals don't match the sums.** Each row's "Total Printed" is 1,570, but its columns add up to 1,905, which is 335 more.
  The sheet's total may leave some parallels out, or one of the two numbers is wrong. Needs confirming.

## Season 1
- **Avenger** is dated 7/16/1905. The real date is unknown.
- **Not Enough Yet** is dated 1/23/2024 but sits between January 2025 cards, so it's probably 1/23/2025.
- There are 22 parallels with matching headers. Season 1 has **Tru Gold /1**; the Season 2 header doesn't.

## Season 2
- **The header is one column short.** It names 22 parallels but has 23 print-run columns. The unnamed one sits just before
  Total. It may be Tru Gold /1, as in Season 1.
- **"Silever Surfer"** is a typo for Silver Surfer.
- **Slight Ice** is headed /11, but every card shows 10.
- **36 Foot Dagger** has 3 in the Cold Cut (/5) column. Every other card has 5.
- **Gold Holo** (/10) is 0 from **Human Torch** (11/20/2025) onwards. The parallel may have been dropped partway
  through the season.
- **Fire Horse 2026** has no Hallmark (/99) value.
- **Super Steph** is dated 10/24/2026. It's probably 10/24/2025.
- **From the Booth** (2/15/2026) comes after 10 Years Ago (2/27/2026). The order or the date is wrong.
- **Men in Gold** has a second subject, Will Richard. The data model needs to allow more than one subject.

## Pictures
- **Season 1 (all 41 cards) and Super Steph link to Photoshop print files (.psd), not pictures.** Drive's preview of
  them shows print layers (silhouettes and the card back), not the art, so these cards show "Picture coming soon". To fix:
  link a PNG or JPG for each in the sheet and in `data/raw/image-links.tsv`, or upload one in the admin app.
- Four pairs of cards link to the same Drive file, so one card in each pair probably has the wrong picture:
  One-Handed Magic and Better Fundamentals (S2); Turnaround Half-Court Shot and 25000; First Man on the 4000 Land and Yes
  Blood, Still No Foul; Ain't No Way and Natural Born Killers (all S1).

All of the above are flagged on the cards' pages through `data/corrections.json`.
