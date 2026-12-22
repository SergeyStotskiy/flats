# Flat search

A private tool for choosing a flat to buy in Odesa, and a project for learning backend development.
The plan is in `PLAN.md`, the database schema in `docs/db-schema.md`, decisions in `docs/decisions.md`.

## Run the database

You need Docker with Compose and Python 3.

```
cd src-app
cp .env.example .env        # then set a password
docker compose up -d --wait
python3 migrate.py          # create or update the tables
python3 import_data.py      # load data.json, photos.json and texts.json
```

Both scripts can be run again safely.

## Run the API and the app

You need Node 22.22.3 or newer (some Nest tools ask for it; 22.18 works with warnings).

```
cd src-app/api && npm ci && npm run build && node dist/main.js   # http://127.0.0.1:3000/docs is Swagger
cd src-app/app && npm ci && npm run dev:api                     # in a second terminal
```

`npm run dev` and `npm run build` still use the data files and need no API.

## Code quality

```
cd src-app && npm ci && npm run lint       # TypeScript, CSS: Biome
cd src-app && npm run format               # apply safe fixes and formatting
cd src-app && npm run knip                 # unused files, exports and packages; needs npm ci in app and api
cd src-app && python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt
cd src-app && .venv/bin/ruff check .       # Python
cd src-app && .venv/bin/ruff check --select C901 --exit-zero .   # complex functions
```

GitHub Actions (`.github/workflows/check.yml`) runs these and all the tests on every push.

## Tests

```
cd src-app && python3 -m unittest -v   # import
cd src-app/api && npm test               # API, against a real PostgreSQL
cd src-app/app && npm test                # page calculations
cd src-app/app && npm run test:parity    # API gives the same results as the page; needs the API running
```

The database container must be running. The tests use their own databases, `flats_test` and `flats_test_api`.
