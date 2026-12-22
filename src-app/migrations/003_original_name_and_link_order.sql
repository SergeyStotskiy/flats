-- Needed to show the same results as the old page. import_data.py fills both for existing rows.

ALTER TABLE flats ADD COLUMN original_name text;       -- as in data.json, with "[district]"
ALTER TABLE listings ADD COLUMN position smallint;     -- order of the links of one flat
