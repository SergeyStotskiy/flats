# Collect the seller's description for each flat into texts.json:  python3 texts.py
# Flats already in texts.json are skipped, so it can be rerun.
import html,json,pathlib,re,time,urllib.error,urllib.parse,urllib.request

here=pathlib.Path(__file__).parent
store=here/'texts.json'

def clean(text):
    text=re.sub(r'<br\s*/?>|</p>','\n',text)
    text=html.unescape(re.sub(r'<[^>]+>','',text)).replace('\r','')
    text=re.sub(r'[ \t]+',' ',text)
    return re.sub(r'\n\s*\n+','\n\n',text).strip()[:5000]

def from_ld_json(page):
    for m in re.finditer(r'<script[^>]*ld\+json[^>]*>(.*?)</script>',page,re.S):
        try:
            data=json.loads(m.group(1))
        except ValueError:
            continue
        for item in data if isinstance(data,list) else [data]:
            if isinstance(item,dict) and item.get('description'):
                return clean(item['description'])
    return ''

def rieltor(page):
    m=re.search(r'class="offer-view-section-text">(.*?)</div>',page,re.S)
    return clean(m.group(1)) if m else ''

SITES={'www.olx.ua':from_ld_json,'dom.ria.com':from_ld_json,'rieltor.ua':rieltor}

def main():
    flats=json.loads((here/'data.json').read_text(encoding='utf-8'))
    found=json.loads(store.read_text(encoding='utf-8')) if store.exists() else {}
    refused={}
    for n,d in enumerate(flats,1):
        if d['id'] in found:
            continue
        for url in d['urls']:
            host=urllib.parse.urlparse(url).netloc
            if host not in SITES or refused.get(host,0)>=3:
                continue
            time.sleep(1.5)
            try:
                req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
                with urllib.request.urlopen(req,timeout=30) as r:
                    text=SITES[host](r.read().decode('utf-8','replace'))
                refused[host]=0
                if text:
                    found[d['id']]=text
                    store.write_text(json.dumps(found,ensure_ascii=False),encoding='utf-8')
                    break
            except urllib.error.HTTPError as e:
                if e.code not in (404,410):
                    refused[host]=refused.get(host,0)+1
                print(n,host,'HTTP',e.code,flush=True)
            except OSError as e:
                print(n,host,e,flush=True)
        if n%25==0:
            print(f'{n}/{len(flats)}',flush=True)
    print('flats:',len(flats),'with description:',len(found),
          'refusing sites:',[h for h,c in refused.items() if c>=3])

if __name__=='__main__':
    main()
