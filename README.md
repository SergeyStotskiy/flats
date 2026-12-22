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

## Tests

```
cd src-app && python3 -m unittest -v
```

The database container must be running. The tests use their own database, `flats_test`.
