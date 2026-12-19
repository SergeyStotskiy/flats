# Re-check every listing and mark the ones the sites removed:  python3 recheck.py
# A flat is "gone" when all its links answer 404/410. The site hides gone flats.
# Other errors (timeouts, 403, 429) change nothing, so a bad network never hides a live flat.
import json,pathlib,time,urllib.error,urllib.request

here=pathlib.Path(__file__).parent
store=here/'photos.json'

def status(url):
    time.sleep(1.2)
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req,timeout=30) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except OSError:
        return None

def main():
    flats=json.loads((here/'data.json').read_text(encoding='utf-8'))
    found=json.loads(store.read_text(encoding='utf-8'))
    now=0
    for n,d in enumerate(flats,1):
        codes=[status(u) for u in d['urls']]
        entry=found.setdefault(d['id'],{'photos':[]})
        if all(c in (404,410) for c in codes):
            entry['gone']=True
        elif any(c==200 for c in codes):
            entry.pop('gone',None)
        now+=bool(entry.get('gone'))
        if n%25==0:
            print(f'{n}/{len(flats)} gone so far: {now}',flush=True)
            store.write_text(json.dumps(found,ensure_ascii=False),encoding='utf-8')
    store.write_text(json.dumps(found,ensure_ascii=False),encoding='utf-8')
    print('flats:',len(flats),'gone:',now)

if __name__=='__main__':
    main()
