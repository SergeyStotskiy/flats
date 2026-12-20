# Find flats on rem.ua:  python3 search_rem.py
# Writes candidates_rem.json (same field names as search_ria.py, plus 'url' and 'source').
# Odesa, 2-3 rooms, up to 95 000 $. The pages are plain HTML, so no browser is needed.
# Saves after every page, and a rerun continues from the saved pages (use --fresh to start over).
import html,json,pathlib,re,sys,time,urllib.request

here=pathlib.Path(__file__).parent
H={'User-Agent':'Mozilla/5.0'}
ROOMS={'dvuhkomnatnye':2,'trehkomnatnye':3}
URL='https://rem.ua/ua/prodazha-kvartir-{r}-odessa?priceMax=95000&currency=USD&page={p}'
# micro-district on rem.ua -> name used in search_ria.py / merge_new.py
DIST={'Таїрова':'Таирова','Київський':'Киевский','Судобудівник':'Судостроитель','Чубаївка':'Чубаевка','Південний':'Южный',
      'Вузівський':'Вузовский','Вузовський':'Вузовский','Великий Фонтан':'Большой Фонтан','Дача Ковалевського':'Дача Ковалёвского',
      'Дружба':'Дружба','Шкільний':'Школьный'}

def get(url):
    time.sleep(1.2)
    for n in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(url,headers=H),timeout=40).read().decode('utf-8','replace')
        except Exception as e: err=e; time.sleep(10*(n+1))
    raise err

def txt(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s))).strip()

def card(c,rooms):
    url=re.search(r'<a target="_blank" href=\s*"?([^"\s>]+)',c)
    reg=re.search(r'class="object-city-region">(.*?)</p>',c,re.S)
    price=re.search(r'([\d][\d\s\xa0]*)\s*\$\s*<',c)
    sq=re.search(r'([\d.,]+)\s*/\s*([\d.,]+)\s*/\s*([\d.,]+)\s*м²',c)
    fl=re.search(r'поверх\s+(\d+)\s+з\s+(\d+)',c)
    dt=re.search(r'(\d\d)/(\d\d)/(\d{4})',c)
    lg=re.search(r'object_lg">([\d.]+)',c); lt=re.search(r'object_lt">([\d.]+)',c)
    desc=re.search(r'object-card-description">(.*?)</div>',c,re.S)
    if not (url and reg and price and fl and dt): return None
    tok=[t.strip() for t in txt(reg.group(1)).split(',')]
    if len(tok)<5: return None
    micro=tok[-3]; street=', '.join(tok[2:-3])
    rm=re.search(r'kvartira-(\d+)-komn',url.group(1))  # the slug agrees with the page filter; the card text is sometimes stale
    if rm: rooms=int(rm.group(1))
    if rooms not in (2,3): return None
    f=lambda s:float(s.replace(',','.')) if s else None
    m=re.search(r'(\d+(?:[.,]\d+)?)\s*кв\. м',txt(reg.group(1)))
    total=sq.group(1) if sq else (m.group(1) if m else None)
    return {'realty_id':url.group(1).rsplit('-',1)[-1],'url':url.group(1),'source':'rem.ua','price':int(re.sub(r'\D','',price.group(1))),
            'currency_type_id':1,'rooms_count':rooms,'total_square_meters':f(total),
            'kitchen_square_meters':f(sq.group(3)) if sq else None,'floor':int(fl.group(1)),'floors_count':int(fl.group(2)),
            'district_name':DIST.get(micro),'_rem_district':micro,'street_name':street,'building_number_str':None,
            'latitude':f(lt.group(1)) if lt else None,'longitude':f(lg.group(1)) if lg else None,
            'publishing_date':f'{dt.group(3)}-{dt.group(2)}-{dt.group(1)}','description':txt(desc.group(1)) if desc else ''}

def main():
    out_file=here/'candidates_rem.json'
    fresh='--fresh' in sys.argv  # start over: ignore the saved pages and overwrite the output
    out=json.loads(out_file.read_text(encoding='utf-8')) if out_file.exists() and not fresh else []
    have={o['url'] for o in out}
    done=json.loads((here/'.rem_pages.json').read_text()) if (here/'.rem_pages.json').exists() and not fresh else {}
    for r,rooms in ROOMS.items():
        p=done.get(r,0)+1
        while True:
            page=get(URL.format(r=r,p=p))
            cards=page.split('<div class="obj-data">')[1:]
            if not cards: break
            new=[x for x in (card(c,rooms) for c in cards) if x and x['url'] not in have]
            for x in new: have.add(x['url'])
            out+=new
            out_file.write_text(json.dumps(out,ensure_ascii=False,indent=1),encoding='utf-8')
            done[r]=p; (here/'.rem_pages.json').write_text(json.dumps(done))
            print(r,'page',p,'cards',len(cards),'new',len(new),flush=True)
            if len(cards)<25: break
            p+=1
    print('saved',len(out))
    skipped={}
    for o in out:
        if not o['district_name']: skipped[o['_rem_district']]=skipped.get(o['_rem_district'],0)+1
    print('not in the 10 districts (skipped by merge):',dict(sorted(skipped.items(),key=lambda x:-x[1])[:15]))
main()
