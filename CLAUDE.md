# CLAUDE.md

A private tool for choosing a flat to buy in Odesa, and a project for learning backend development.

## How to work with me

- You write the code; I learn from your changes. Explain what you changed, why, and in what order to read it.
- Do one step of the plan at a time, then stop so I can read it.
- If I write code myself, review it before I commit it: bugs first, then style.
- Work directly. Do not use subagents or autonomous modes unless I ask.

## Layout

- `PLAN.md`: goals, deliverables and steps. Read it first and tick off finished steps.
- `index.html`: the built page, served by GitHub Pages. Do not edit by hand.
- `src-app/app/`: React front end.
- `src-app/api/`: NestJS API.
- `src-app/*.py`: collectors (plain `python3`, no dependencies).
- `src-app/*.json`: listing data.
- `src-app/compose.yaml`: PostgreSQL. Settings are in `.env` (see `.env.example`).

## Commands

```
cd src-app && docker compose up -d --wait                # database
cd src-app && docker compose exec db psql -U flats -d flats
cd src-app && python3 migrate.py && python3 import_data.py  # schema and data
cd src-app && python3 -m unittest -v                     # import tests
cd src-app/api && npm run typecheck && npm test          # API tests
cd src-app/app && npm test                               # app unit tests
cd src-app/app && npm run test:parity                    # needs the API running
cd src-app/app && npm ci && npx tsc --noEmit             # type check
cd src-app && npm run lint && .venv/bin/ruff check .     # lint (npm run format fixes)
cd src-app && npm run knip                               # unused code
```

## Rules

- This repository is public: never commit secrets or family data (marks, comments).
- Flat IDs from `data.json` must never change: saved marks depend on them.
- Every step includes its tests and documentation; update `docs/db-schema.md` with each migration.
- Commit subject: `+ flats: description;`. Commit and push only when I ask.
