# Find new flats on dom.ria that are not in data.json yet:  python3 search_ria.py
# Writes candidates.json (raw ria fields). Odesa, 10 districts of Kievsky, 2-3 rooms, 75 001-95 000 $ only (the cheaper flats are already in data.json).
# Saves after every flat, and a rerun continues where it stopped.
import json,pathlib,re,time,urllib.request

here=pathlib.Path(__file__).parent
H={'User-Agent':'Mozilla/5.0'}
DISTRICTS={'Таирова':17199,'Киевский':15536,'Судостроитель':17842,'Чубаевка':17845,'Южный':20135,
           'Вузовский':20122,'Большой Фонтан':15812,'Дача Ковалёвского':17835,'Дружба':17837,'Школьный':20133}
Q=('https://dom.ria.com/node/searchEngine/v2/?category=1&realty_type=2&operation=1&state_id=12&city_id=12'
   '&characteristic%5B209%5D%5Bfrom%5D=2&characteristic%5B209%5D%5Bto%5D=3&characteristic%5B235%5D%5Bfrom%5D=75001&characteristic%5B235%5D%5Bto%5D=95000'
   '&limit=100&page=PAGE&district_id=DISTRICT')
CUTOFF='2000-01-01'  # one-time run for the 75 001-95 000 $ band (price cap raised 2026-12-20): take every date
KEEP=['realty_id','price','currency_type_id','rooms_count','total_square_meters','kitchen_square_meters','floor','floors_count',
      'district_name','district_id','street_name','building_number_str','latitude','longitude','publishing_date',
      'beautiful_url','description','wall_type_name','characteristics_values','city_name']

def get(url):
    time.sleep(1.2)
    return json.load(urllib.request.urlopen(urllib.request.Request(url,headers=H),timeout=30))

def main():
    out_file=here/'candidates.json'
    out=json.loads(out_file.read_text(encoding='utf-8')) if out_file.exists() else []
    have={str(o['realty_id']) for o in out}
    known={re.search(r'(\d+)\.html',u).group(1) for d in json.loads((here/'data.json').read_text(encoding='utf-8')) for u in d['urls'] if 'dom.ria' in u}
    for name,did in DISTRICTS.items():
        ids,page=[],0
        while page<10:
            r=get(Q.replace('PAGE',str(page)).replace('DISTRICT',str(did)))
            ids+=r['items']
            if len(r['items'])<100: break
            page+=1
        new=[str(i) for i in ids if str(i) not in known and str(i) not in have]
        print(name,'found',len(ids),'new',len(new),flush=True)
        old=0
        for i in new:
            try: d=get(f'https://dom.ria.com/realty/data/{i}?lang_id=4')
            except Exception as e: print(i,e,flush=True); continue
            # results come newest first: stop after 10 flats in a row older than the cutoff
            old=old+1 if (d.get('publishing_date') or '')[:10]<CUTOFF else 0
            if old>=10: break
            out.append({k:d.get(k) for k in KEEP})
            out_file.write_text(json.dumps(out,ensure_ascii=False,indent=1),encoding='utf-8')
    print('saved',len(out))
main()
