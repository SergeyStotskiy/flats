# Collect photo links for each flat into photos.json:  python3 photos.py
# Only links are saved. Flats already in photos.json are skipped, so it can be rerun.
import json,pathlib,re,time,urllib.error,urllib.parse,urllib.request

here=pathlib.Path(__file__).parent
store=here/'photos.json'
LIMIT=15

def olx(page):
    m=re.search(r'\\?"photos\\?":\[(.*?)\]',page)
    ids=re.findall(r'apollo\.olxcdn\.com(?::443)?/v1/files/([\w-]+)/image',m.group(1)) if m else []
    return [f'https://ireland.apollo.olxcdn.com/v1/files/{i}/image;s=1200x900' for i in ids]

def ria(page):
    names=re.findall(r'"beautifulUrl":"dom/photo/([\w-]*?__\d+)\.jpg"',page)
    return [f'https://cdn.riastatic.com/photosnew/dom/photo/{n}fl.jpg' for n in names]

def rieltor(page):
    ids=re.findall(r'lun-ua/\d+/\d+/images/offers/(\d+)\.jpg',page)
    # the page also shows other offers: keep ids close to the first one
    ids=[i for i in ids if i[:8]==ids[0][:8]]
    return [f'https://market-images.lunstatic.net/lun-ua/960/720/images/offers/{i}.jpg' for i in ids]

def rem(page):
    # the detail page links only the main photo of the flat
    return re.findall(r'https://storage\.rem\.ua/rem-storage//objects/images/apartments/\d+/thumbnails/\w+\.jpg',page)

SITES={'www.olx.ua':olx,'dom.ria.com':ria,'rieltor.ua':rieltor,'rem.ua':rem}

def main():
    flats=json.loads((here/'data.json').read_text(encoding='utf-8'))
    found=json.loads(store.read_text(encoding='utf-8')) if store.exists() else {}
    refused={}
    for n,d in enumerate(flats,1):
        if d['id'] in found:
            continue
        result=None
        for url in d['urls']:
            host=urllib.parse.urlparse(url).netloc
            if host not in SITES or refused.get(host,0)>=3:
                continue
            time.sleep(1.5)
            try:
                req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
                with urllib.request.urlopen(req,timeout=30) as r:
                    page=r.read().decode('utf-8','replace').replace('\\u002F','/').replace('\\/','/')
                refused[host]=0
                photos=list(dict.fromkeys(SITES[host](page)))[:LIMIT]
                result={'photos':photos}
                if photos:
                    break
            except urllib.error.HTTPError as e:
                if e.code in (404,410):
                    result=result or {'photos':[],'gone':True}
                else:
                    refused[host]=refused.get(host,0)+1
                print(n,host,'HTTP',e.code,flush=True)
            except OSError as e:
                print(n,host,e,flush=True)
        if result is not None:
            found[d['id']]=result
            store.write_text(json.dumps(found,ensure_ascii=False),encoding='utf-8')
        if n%25==0:
            print(f'{n}/{len(flats)}',flush=True)
    print('flats:',len(flats),'checked:',len(found),
          'with photos:',sum(bool(v['photos']) for v in found.values()),
          'gone:',sum(v.get('gone',False) for v in found.values()),
          'refusing sites:',[h for h,c in refused.items() if c>=3])

if __name__=='__main__':
    main()
