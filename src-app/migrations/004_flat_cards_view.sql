-- One row per listed flat, with the column names the React app uses.
-- A view is a saved SELECT: the API can filter it like a table.

CREATE VIEW flat_cards AS
SELECT f.id AS flat_no,                               -- keeps the sort order stable
       f.old_id AS id,
       coalesce(f.original_name, f.name) AS name,
       d.name AS district,
       m.price,
       round(m.price / f.area)::int AS pm,            -- price per m²
       f.area::float8 AS area,
       f.kitchen_area::float8 AS k,
       f.rooms,
       f.floor,
       f.floors AS fl,
       to_char(m.published_on, 'YYYY-MM-DD') AS date,
       f.score,
       coalesce(f.score_reason, '') AS why,
       coalesce(f.note, '') AS note,
       coalesce(f.kind, '') AS kind,
       f.pick,
       f.renovated AS ren,
       f.gas,
       f.generator AS gen,
       f.brick,
       f.needs_repair AS raw,
       CASE WHEN f.latitude IS NOT NULL
            THEN json_build_array(f.latitude, f.longitude, f.approximate_location::int)
       END AS geo,
       ARRAY(SELECT l.url FROM listings l WHERE l.flat_id = f.id ORDER BY l.position, l.id) AS urls,
       ARRAY(SELECT p.url FROM photos p WHERE p.flat_id = f.id ORDER BY p.position) AS photos,
       m.description AS text
FROM flats f
JOIN listings m ON m.flat_id = f.id AND m.url = f.old_id  -- the main listing: price, date, text
LEFT JOIN districts d ON d.id = f.district_id
-- a flat is shown while at least one of its listings is still on a site
WHERE EXISTS (SELECT 1 FROM listings l WHERE l.flat_id = f.id AND l.removed_at IS NULL);
