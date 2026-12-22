# Features of similar sites (researched 2026-12-22)

Sources are search results, many of them blogs. Nothing was checked for ImmoScout24 or SeLoger.

## Common elsewhere, missing here

| Feature | Where | Fits |
|---|---|---|
| Price history, "price reduced" mark | Zillow, Redfin, Rightmove (last change only) | step 4 |
| Saved searches with alerts | Zillow, Redfin, Rightmove, Idealista | step 5 |
| Shared favourites and notes, partner sees likes | Idealista, Redfin, Wahi | step 3 |
| Draw an area on the map | Rightmove, Idealista | after step 2 |
| Travel time to a chosen place | Homegate, Zoopla | later |
| Compare flats side by side | home-tracking apps | later |
| Viewing checklist | home-tracking apps | step 3 |

## Added from our own data (2026-12-22)

- District filter.
- Sort by price per m², and the difference from the district median.
- "Listed N days ago" on the card.
- The score is no longer labelled as an AI opinion.

## Candidates to remove or change

- "Только проверенные": only 25 of 1230 flats have a check.
- "Только с точкой на карте": only 11 flats have no point.
- The card says the opinion is from AI, but `merge_new.py` computes the score with fixed rules.

## Sources

- https://www.zillow.com/learn/zillow-advanced-search/
- https://wealthvieu.com/zillow-vs-redfin/
- https://faq.rightmove.co.uk/support/solutions/folders/7000041938
- https://apps.apple.com/us/app/idealista/id465958311
- https://www.homegate.ch/c/en/advisor/features/home-search-travel-time
- https://www.mercuryminds.com/blog/real-estate-portal-features-the-complete-checklist-2026/
- https://techcrunch.com/2015/04/06/redfin-launches-new-collaboration-tool-for-home-buyers-and-agents
- https://storeys.com/wahi-app-house-hunting-couples/
