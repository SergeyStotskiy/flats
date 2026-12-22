# Flat search: backend plan

Written on 2026-12-22.

## Goals

1. Help the family choose a flat to buy (more than a year from now).
2. Learn backend development, following https://roadmap.sh/backend.

Time available: 8+ hours a week. Claude writes the code, I read it and learn from it.

## Deliverables

Each step adds its part; none of these is left to the end.

- **Project documentation:** `README.md` (what it is, how to run it), API description (Swagger from NestJS), decisions and their reasons in `docs/`.
- **Tests:** unit tests for scoring and duplicate detection, integration tests for the import and the API against a real PostgreSQL. A step is done only when its tests pass.
- **Database schema:** migrations are the source of truth; `docs/db-schema.md` holds an ER diagram (Mermaid, shown by GitHub) and is updated with every migration.

## Requirements

- Private app for the family: accounts, shared favourites and comments, any device.
- Fresh data: scheduled collection, removed listings, price history.
- Notifications about new flats and price drops (Telegram).
- Better duplicate detection, scoring and filters.
- No price cap. The maximum price is an optional filter.
- The whole city, not only one district. More cities later.
- More sources, only where the site's rules allow it.

## Stack

- Frontend: the current React app in `app/`
- API: NestJS (TypeScript)
- Database: PostgreSQL
- Collectors: the current Python scripts
- Jobs: a simple job queue first, Kafka later
- Running: Docker Compose, later a cheap server (the only paid part)

## Data model (first draft)

| Table | Main fields |
|---|---|
| `cities` | name |
| `districts` | city, name, spellings used by each source |
| `flats` | old ID, city, district, street, rooms, area, floor, floors, coordinates |
| `listings` | flat, source, URL, price, description, first seen, last seen, removed |
| `price_history` | listing, price, date |
| `users` | name, login |
| `marks` | user, flat, favourite or removed, called, viewed, note |
| `comments` | user, flat, text, date |

One flat can have several listings. This keeps every link and price, and lets a wrong merge be undone.

## Steps

- [x] **1. Git and database.** Add `.gitignore` (no dumps, backups or secrets), write migrations, import `data.json`, `photos.json`, `texts.json`.
      Done when: the number of flats in the database matches `data.json`, the old IDs are kept, and running the import twice adds nothing.
- [ ] **2. `GET /flats`** with filters and pagination; React reads from the API. Group map markers.
      Done when: the app shows the same results as the old page for the same filters.
- [ ] **3. Family accounts, favourites, comments.** Add an export button for marks to the old page first.
      Done when: my marks are in the database and visible on a second device.
- [ ] **4. Scheduled collection and price history.** Jobs can resume after a failure; only new and changed listings are fetched.
      Done when: a price change creates a history record.
- [ ] **5. Telegram notifications** about new flats and price drops.
- [ ] **6. Deployment:** server, HTTPS, secrets, database backups. Test a restore.
- [ ] **7. Whole city:** all districts, no price cap. Scores compare prices within one city and district.
- [ ] **8. Better duplicate detection and scoring,** with tests.
- [ ] **9. New cities and sources.**
- [ ] **10. Kafka:** a "price changed" event, a consumer that sends alerts, safe handling of repeated messages.

Keep the old HTML build working until step 3 is done.

## Risks and open questions

- **Wrong merges.** `merge_new.py` matches flats by rooms, rounded area, floor and number of floors, without street or district. Different flats can be merged. Fix this before collecting the whole city (move step 8 earlier if needed).
- **Marks can be lost.** They live in the browser's `localStorage` (key `odesa-flats`) and depend on the flat IDs.
- **Source rules.** `search_ria.py` seems to use the website's internal address. Check https://developers.ria.com for a key, limits and terms. Check the rules of every source.
- **Volume.** With a 1.2 s pause per request, 10,000 listings take over 3 hours of detail requests.
- **Server access.** Sites may block requests from a server; collectors may have to stay on the home PC.
- **Price cap in the code.** It is set in `search_ria.py`, `search_rem.py`, `merge_new.py` and `app/src/filters.ts`. The first also has a minimum of 75,001 $.
- **Personal data.** Descriptions may contain names and phone numbers. Keep the app private.

## Next action

Step 2: `GET /flats` with filters and pagination.
