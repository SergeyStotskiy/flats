# Copy data.json, photos.json and texts.json into the database:  python3 import_data.py
# It only adds what is missing, so it can be rerun. It does not update existing rows.
import json,re,urllib.parse

from db import here,psql

CITY='Одеса'

def record(flat,photos,description):
    """Turn one item of data.json into the fields of the database tables."""
    match=re.search(r'\[([^\]]*)\]\s*$',flat['name'])
    geo=flat['geo'] or [None,None,0]
    listings=[]
    for url in flat['urls']:
        main=url==flat['id']  # price, date and text are known only for the main link
        listings.append({'url':url,
                         'source':urllib.parse.urlparse(url).netloc.removeprefix('www.'),
                         'price':flat['price'] if main else None,
                         'published_on':flat['date'] if main else None,
                         'description':description if main else None})
    return {'old_id':flat['id'],
            'district':match.group(1) if match else None,
            'name':(flat['name'][:match.start()] if match else flat['name']).strip(),
            'rooms':flat['rooms'],'area':flat['area'],'kitchen_area':flat['k'],
            'floor':flat['floor'],'floors':flat['fl'],
            'latitude':geo[0],'longitude':geo[1],'approximate_location':bool(geo[2]),
            'score':flat['score'],'score_reason':flat['why'] or None,
            'renovated':flat['ren'],'needs_repair':flat['raw'],'gas':flat['gas'],
            'generator':flat['gen'],'brick':flat['brick'],
            'note':flat['note'] or None,'kind':flat['kind'] or None,'pick':flat['pick'],
            'listings':listings,'photos':photos}

def load():
    read=lambda name:json.loads((here/name).read_text(encoding='utf-8'))
    photos,texts=read('photos.json'),read('texts.json')
    return [record(f,photos.get(f['id'],{}).get('photos',[]),texts.get(f['id'])) for f in read('data.json')]

# The rows go to a temporary table first, one JSON document per flat.
# json.dumps escapes control characters, so \x01 and \x02 can never split a line.
SQL_START='''CREATE TEMP TABLE staging (n serial, doc jsonb) ON COMMIT DROP;
COPY staging (doc) FROM STDIN (FORMAT csv, QUOTE E'\\x01', DELIMITER E'\\x02');
'''

SQL_END='''\\.

INSERT INTO cities (name) VALUES (:'city') ON CONFLICT DO NOTHING;

INSERT INTO districts (city_id, name)
SELECT DISTINCT c.id, s.doc->>'district'
FROM staging s CROSS JOIN cities c
WHERE c.name = :'city' AND s.doc->>'district' IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO flats (old_id, city_id, district_id, name, rooms, area, kitchen_area, floor, floors,
                   latitude, longitude, approximate_location, score, score_reason, renovated,
                   needs_repair, gas, generator, brick, note, kind, pick)
SELECT f.old_id, c.id, d.id, f.name, f.rooms, f.area, f.kitchen_area, f.floor, f.floors,
       f.latitude, f.longitude, f.approximate_location, f.score, f.score_reason, f.renovated,
       f.needs_repair, f.gas, f.generator, f.brick, f.note, f.kind, f.pick
FROM staging s
CROSS JOIN LATERAL jsonb_populate_record(NULL::flats, s.doc) f
JOIN cities c ON c.name = :'city'
LEFT JOIN districts d ON d.city_id = c.id AND d.name = s.doc->>'district'
ORDER BY s.n
ON CONFLICT (old_id) DO NOTHING;

INSERT INTO listings (flat_id, source, url, price, description, published_on)
SELECT f.id, l.source, l.url, l.price, l.description, l.published_on
FROM staging s
JOIN flats f ON f.old_id = s.doc->>'old_id'
CROSS JOIN LATERAL jsonb_to_recordset(s.doc->'listings')
     AS l(source text, url text, price integer, description text, published_on date)
ON CONFLICT (url) DO NOTHING;

INSERT INTO photos (flat_id, position, url)
SELECT f.id, p.position, p.url
FROM staging s
JOIN flats f ON f.old_id = s.doc->>'old_id'
CROSS JOIN LATERAL jsonb_array_elements_text(s.doc->'photos') WITH ORDINALITY AS p(url, position)
ON CONFLICT DO NOTHING;
'''

def import_data(records,database=None):
    rows=''.join(json.dumps(r,ensure_ascii=False,allow_nan=False)+'\n' for r in records)
    psql(f"\\set city '{CITY}'\n"+SQL_START+rows+SQL_END,database)

def counts(database=None):
    tables=('cities','districts','flats','listings','photos')
    sql=' UNION ALL '.join(f"SELECT '{t}', count(*) FROM {t}" for t in tables)
    return {name:int(n) for name,n in (line.split('|') for line in psql(sql+';',database).splitlines())}

if __name__=='__main__':
    records=load()
    import_data(records)
    print('in data.json:',len(records))
    print('in the database:',counts())
