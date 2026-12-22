# Decisions

## Step 1: database and import (2026-12-22)

- **Plain SQL migrations with a small runner.** It shows what a migration tool does. Choose a tool again when NestJS arrives.
- **`psql` in the container instead of a Python driver.** The scripts keep having no dependencies.
- **`flats.id` is a new number; the old ID is kept in `old_id`.** The old ID is a URL: long, and it belongs to one site. Saved marks use it.
- **One flat, many listings.** The data has one price, date and description per flat, so they are stored on the main link (the one equal to the old ID). The description may in fact come from another link.
- **The import does not update prices.** Step 4 does that, with price history.
- **Price per m² is not stored.** It is price divided by area.
- **`gone` in `photos.json` sets `removed_at`** on the flat's listings (added in step 2: the old page hides these flats).
- **District spellings per source** (in the data model) are left for step 7.

## Step 2: API (2026-12-22)

- **NestJS 12 with plain SQL through `pg`, no ORM.** You see the queries, as in step 1. User input goes only into parameters.
- **The API filters and sorts; React applies the mark filters** (favourite, removed, unseen) until step 3 stores marks.
- **React still loads every matching flat,** 500 per request, because the map needs all of them. Fine on one computer; revisit before step 6.
- **Two builds of the page.** `npm run build` carries its own data as before; `npm run dev:api` reads the API through the Vite proxy.
- **The API listens on 127.0.0.1 only,** because there are no accounts yet.
- **`original_name` is stored** because search must match the name exactly as the old page does.
- **`legacy-peer-deps` in `api/.npmrc`:** npm 10.9 crashes while resolving the peers of `vitest`.
- **Map markers** were already grouped in the React app; nothing to change.
- **The `flat_cards` view holds the joins and column names,** so the API's SQL is only filters, order and pages.
- **District medians are computed in React** from the loaded flats, so both builds of the page show them. Districts with fewer than 5 flats get no comparison. Move to the database at step 7.

## Known data problems

Four flats have under 350 $ per m² (wrong area or price in the source data, or a room in a communal flat).
They come first when sorting by price per m². To fix with the collectors (step 8).

## Code quality (2026-12-22)

- **Biome** lints and formats TypeScript and CSS. **Ruff** only finds errors and likely bugs: the collectors keep their compact style.
- **`useImportType` is off for `api/`:** `import type` would remove what NestJS needs to inject dependencies.
- **Off:** non-null assertions and `!important`. **Warnings only:** hook dependencies and keyboard access in the older React code.
- **CI** starts PostgreSQL with the same Compose file and the example `.env`.
- **Knip** finds unused code. **Complexity** is only reported, not failed: `FlatCard`, `MapView`, `App` and two collectors are over the limit today.
