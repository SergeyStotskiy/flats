# Decisions

## Step 1: database and import (2026-12-22)

- **Plain SQL migrations with a small runner.** It shows what a migration tool does. Choose a tool again when NestJS arrives.
- **`psql` in the container instead of a Python driver.** The scripts keep having no dependencies.
- **`flats.id` is a new number; the old ID is kept in `old_id`.** The old ID is a URL: long, and it belongs to one site. Saved marks use it.
- **One flat, many listings.** The data has one price, date and description per flat, so they are stored on the main link (the one equal to the old ID). The description may in fact come from another link.
- **The import only adds.** Changed prices are not updated; step 4 does that, with price history.
- **Price per m² is not stored.** It is price divided by area.
- **Not imported:** the `gone` mark in `photos.json`. It only shows that no photo page was found at collection time.
- **District spellings per source** (in the data model) are left for step 7.
