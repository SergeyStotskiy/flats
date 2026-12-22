# Database schema

The files in `src-app/migrations/` are the source of truth. Update this diagram with each migration.
Current as of `004_flat_cards_view.sql`.

```mermaid
erDiagram
    cities ||--o{ districts : has
    cities ||--o{ flats : has
    districts |o--o{ flats : contains
    flats ||--o{ listings : "is advertised by"
    flats ||--o{ photos : has

    cities {
        int id PK
        text name UK
    }
    districts {
        int id PK
        int city_id FK
        text name "unique in a city"
    }
    flats {
        int id PK
        text old_id UK "id in data.json"
        int city_id FK
        int district_id FK "optional"
        text name
        smallint rooms
        numeric area
        numeric kitchen_area "optional"
        smallint floor
        smallint floors "optional"
        float latitude "optional"
        float longitude "optional"
        boolean approximate_location
        int score "optional"
        text score_reason "optional"
        boolean renovated
        boolean needs_repair
        boolean gas
        boolean generator
        boolean brick
        text note "optional"
        text kind "optional"
        boolean pick
        text original_name "name as in data.json"
    }
    listings {
        int id PK
        int flat_id FK
        text source
        text url UK
        int price "optional, US dollars"
        text description "optional"
        date published_on "optional"
        timestamptz first_seen
        timestamptz last_seen
        timestamptz removed_at "optional"
        smallint position "order of the links"
    }
    photos {
        int flat_id PK, FK
        smallint position PK
        text url
    }
```

The view `flat_cards` joins these tables into one row per listed flat; `GET /flats` reads it.

`schema_migrations` (name, applied_at) is used by `migrate.py` and is not part of the model.
