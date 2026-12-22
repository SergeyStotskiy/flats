-- Core tables: where a flat is, the flat itself, and its listings on the sites.

CREATE TABLE cities (
    id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE
);

CREATE TABLE districts (
    id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    city_id integer NOT NULL REFERENCES cities,
    name    text NOT NULL,
    UNIQUE (city_id, name),
    UNIQUE (id, city_id)  -- needed by the two-column foreign key in flats
);

CREATE TABLE flats (
    id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    old_id       text NOT NULL UNIQUE,  -- "id" in data.json; saved marks depend on it
    city_id      integer NOT NULL REFERENCES cities,
    district_id  integer,               -- unknown for some flats
    name         text NOT NULL,         -- street, or the title of the ad
    rooms        smallint NOT NULL CHECK (rooms > 0),
    area         numeric NOT NULL CHECK (area > 0),
    kitchen_area numeric,
    floor        smallint NOT NULL,
    floors       smallint,
    latitude     double precision,
    longitude    double precision,
    -- the district must belong to the flat's city
    FOREIGN KEY (district_id, city_id) REFERENCES districts (id, city_id),
    CHECK ((latitude IS NULL) = (longitude IS NULL))
);

CREATE TABLE listings (
    id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    flat_id      integer NOT NULL REFERENCES flats ON DELETE CASCADE,
    source       text NOT NULL,
    url          text NOT NULL UNIQUE,
    price        integer CHECK (price > 0),  -- US dollars
    description  text,
    published_on date,
    first_seen   timestamptz NOT NULL DEFAULT now(),
    last_seen    timestamptz NOT NULL DEFAULT now(),
    removed_at   timestamptz
);

-- PostgreSQL does not index foreign keys by itself.
CREATE INDEX listings_flat_id_idx ON listings (flat_id);
