-- What the old page shows besides the basic facts, and the photo links.

ALTER TABLE flats
    ADD COLUMN approximate_location boolean NOT NULL DEFAULT false,  -- street only, no house number
    ADD COLUMN score        integer,
    ADD COLUMN score_reason text,
    ADD COLUMN renovated    boolean NOT NULL DEFAULT false,
    ADD COLUMN needs_repair boolean NOT NULL DEFAULT false,
    ADD COLUMN gas          boolean NOT NULL DEFAULT false,
    ADD COLUMN generator    boolean NOT NULL DEFAULT false,
    ADD COLUMN brick        boolean NOT NULL DEFAULT false,
    ADD COLUMN note         text,
    ADD COLUMN kind         text,
    ADD COLUMN pick         boolean NOT NULL DEFAULT false;

CREATE TABLE photos (
    flat_id  integer NOT NULL REFERENCES flats ON DELETE CASCADE,
    position smallint NOT NULL,
    url      text NOT NULL,
    PRIMARY KEY (flat_id, position)
);
