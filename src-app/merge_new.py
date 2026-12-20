# Add flats from candidates.json to data.json and texts.json:  python3 merge_new.py
# Old flats are never changed or reordered (their ids are the keys of the user's saved marks).
# Score = 50 + points, the same rules as for the first flats.
import json,pathlib,re,statistics

here=pathlib.Path(__file__).parent
UA={'Таирова':'Таїрова','Киевский':'Київський','Судостроитель':'Судобудівник','Чубаевка':'Чубаївка','Южный':'Південний',
    'Вузовский':'Вузівський','Большой Фонтан':'Великий Фонтан','Дача Ковалёвского':'Дача Ковалевського',
    'Дружба':'Дружба','Школьный':'Шкільний'}

def flags(text,price_m2,k,floor,fl):
    t=(text or '').lower()
    need=bool(re.search(r'нужен ремонт|требует ремонта|без ремонта|под ремонт|потребує ремонту|черновая|от строителей',t))
    ren=not need and bool(re.search(r'ремонт|ремонтом',t))
    gas=bool(re.search(r'газ',t)) and not re.search(r'без газа|газа нет|нет газа',t)
    gen=bool(re.search(r'генератор|резерв',t))
    brick=bool(re.search(r'кирпич',t))
    assign=bool(re.search(r'переуступ|недостро',t))
    return need,ren,gas,gen,brick,assign

def main():
    data=json.loads((here/'data.json').read_text(encoding='utf-8'))
    texts=json.loads((here/'texts.json').read_text(encoding='utf-8'))
    cands=[]  # dom.ria first, then rem.ua: a flat found on both keeps one card with two links
    for f in ('candidates.json','candidates_rem.json'):
        if (here/f).exists(): cands+=json.loads((here/f).read_text(encoding='utf-8'))
    ids={d['id'] for d in data}
    urls={u for d in data for u in d['urls']}
    key=lambda d:(d['rooms'],round(d['area']),d['floor'],d['fl'])
    seen={key(d):d for d in data}
    fresh=[]
    for c in cands:
        dist=UA.get(c['district_name']) or {'Вузовський':'Вузівський'}.get(c.get('_rem_district'))  # rem.ua spelling
        if not dist or c['currency_type_id']!=1 or not c['price'] or c['price']>95000: continue
        if c['rooms_count'] not in (2,3) or not c['total_square_meters'] or not c['floors_count']: continue
        url=c.get('url') or 'https://dom.ria.com/uk/'+c['beautiful_url']
        if url in urls: continue
        street=re.sub(r'\s*улица$|^улица\s*','',c['street_name'] or '').strip()
        d={'id':url,'price':c['price'],'area':c['total_square_meters'],'k':c['kitchen_square_meters'] or None,
           'floor':c['floor'],'fl':c['floors_count'],'rooms':c['rooms_count'],'date':c['publishing_date'][:10],
           'name':f"{street} {c['building_number_str'] or ''}".strip()+f'  [{dist}]','urls':[url],'_dist':dist,'_text':c['description'] or ''}
        if c['latitude'] and c['longitude']:
            d['geo']=[float(c['latitude']),float(c['longitude']),0 if c['building_number_str'] else 1]  # 1 = street only, no house number
        else: d['geo']=None
        same=seen.get(key(d))
        if same:  # the same flat on another listing: keep one card, add the link
            if url not in same['urls']: same['urls'].append(url)
            urls.add(url); continue
        seen[key(d)]=d; urls.add(url); fresh.append(d)
    pm=lambda d:d['price']/d['area']
    med={n:statistics.median(pm(d) for d in data+fresh if d.get('_dist',None) in (n,) or f'[{n}]' in d['name']) for n in UA.values()}
    for d in fresh:
        need,ren,gas,gen,brick,assign=flags(d['_text'],pm(d),d['k'],d['floor'],d['fl'])
        m=med[d['_dist']]
        parts=[('цена за м²',max(-20,min(25,round((m-pm(d))/m*100))))]
        if ren: parts.append(('ремонт',15))
        if need: parts.append(('нужен ремонт',-8))
        if gas: parts.append(('газ',7))
        if brick: parts.append(('кирпич',6))
        if gen: parts.append(('резерв/генератор',8))
        if (d['k'] or 0)>=12: parts.append(('кухня 12+',5))
        if d['floor']==d['fl']: parts.append(('последний этаж',-8))
        if assign: parts.append(('переуступка/недострой',-25))
        d.update(pm=round(pm(d)),score=50+sum(p for _,p in parts),why=', '.join(f'{n} {p:+d}' for n,p in parts),
                 ren=ren,gas=gas,gen=gen,brick=brick,raw=need,note='',kind='',pick=False)
        texts[d['id']]=d.pop('_text'); d.pop('_dist')
    data+=fresh
    assert ids<={d['id'] for d in data}
    (here/'data.json').write_text(json.dumps(data,ensure_ascii=False,indent=1),encoding='utf-8')
    (here/'texts.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf-8')
    print('added',len(fresh),'total',len(data))
main()
