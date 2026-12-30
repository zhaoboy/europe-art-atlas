"""Recheck public source titles and Wikimedia files. Does not edit the collection."""
import concurrent.futures, html, json, re, subprocess, tempfile, time
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
works=json.loads((root/'atlas/works.json').read_text())
works.append(dict(id='lamentation',photo='https://commons.wikimedia.org/wiki/File:Giotto_-_Scrovegni_-_-36-_-_Lamentation_%28The_Mourning_of_Christ%29_adj.jpg',source=''))
cache=Path(tempfile.mkdtemp(prefix='atlas-proof-'))
print(cache,flush=True)
def clean(text):
    text=re.sub(r'<style.*?</style>','',text,flags=re.S)
    return ' '.join(re.sub('<[^>]+>',' ',text).split())
def inspect(task):
    w,key=task
    url=w[key]
    if not url:return {}
    assert urlparse(url).scheme=='https'
    path=cache/(str(w['id'])+'-'+key)
    time.sleep(.7)
    req=subprocess.run(['curl','-sSL','--proto','=https','-w','%{http_code}','--retry','3','--retry-all-errors','--retry-max-time','35','--max-time','25','-o',str(path),url],capture_output=True)
    status=req.stdout.decode()
    page=html.unescape(path.read_text(errors='replace')) if path.exists() else ''
    def part(pattern):
        m=re.search(pattern,page,re.S|re.I)
        return clean(m[1])[:140] if m else ''
    result={'status':status,'title':part(r'<title[^>]*>(.*?)</title>')}
    if key=='photo':
        result['licenses']=list(dict.fromkeys(clean(x) for x in re.findall(r'licensetpl_short[^>]*>(.*?)</span>',page,re.S)))
        result['author']=part(r'fileinfotpl_aut[^>]*>.*?</td>\s*<td[^>]*>(.*?)</td>')
    return result
with concurrent.futures.ThreadPoolExecutor(2) as pool:
    records=[]
    answers=pool.map(inspect,[(w,k) for w in works for k in ('photo','source')])
    for w in works:
        records.append(dict(id=w['id'],file=next(answers),reference=next(answers)))
        (cache/'results.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
print('Review',cache/'results.json')
