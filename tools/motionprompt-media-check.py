#!/usr/bin/env python3
"""Bounded, range-only metadata check; no media is retained or rehosted."""
import argparse, collections, concurrent.futures, gzip, json, pathlib, random, re, struct, subprocess, tempfile, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]/'prompts'/'data'
BASES={'film':'https://huggingface.co/datasets/skylenage/FilmBench/resolve/main/','goku':'https://huggingface.co/datasets/GokuScraper/seedance-2-prompts-datasets/resolve/main/'}
def catalog():
 m=json.loads((ROOT/'manifest.json').read_text())
 z=json.loads(gzip.decompress(b''.join((ROOT/f).read_bytes() for f in m['catalog'])))
 rows=[dict(zip(z['fields'],r)) for r in z['rows']]
 for f in m.get('patches',[]):
  d=json.loads(gzip.decompress((ROOT/f).read_bytes()))
  rows += [dict(zip(d['fields'],r)) for r in d['rows']]
 return rows
def fullurl(r):
 u=r['video'];return u if u.startswith('https://') else BASES[r['source']]+urllib.parse.quote(u,safe='/')
def fetch_range(url,rg):
 # Reject non-range large responses and keep only a bounded temporary slice.
 p=subprocess.run(['curl','-fsSL','--max-time','12','--max-filesize','524288','-r',rg,url],capture_output=True)
 return p.stdout if p.returncode==0 and len(p.stdout)<=524288 else b''
def probe(buf):
 if not buf:return None
 with tempfile.NamedTemporaryFile(suffix='.mp4') as f:
  f.write(buf);f.flush()
  p=subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height:format=duration','-of','json',f.name],capture_output=True,timeout=5)
  try:
   x=json.loads(p.stdout);v=next(s for s in x['streams'] if s.get('codec_type')=='video');dur=float(x['format']['duration']);w,h=int(v['width']),int(v['height'])
   if not (0<dur<36000 and 0<w<=16384 and 0<h<=16384):return None
   from math import gcd
   rs=['16:9','9:16','1:1','4:3','3:4','21:9','4:5','5:4','3:2','2:3']
   ratio=next((s for s in rs if abs(w/h-int(s.split(':')[0])/int(s.split(':')[1]))<.03),f'{w//gcd(w,h)}:{h//gcd(w,h)}')
   return {'duration':round(dur,2),'resolution':f'{w}×{h}','ratio':ratio,'durationVerified':True,'durationSource':'file-header'}
  except (KeyError,ValueError,StopIteration,TypeError): return None
def moov(data):
 for m in re.finditer(b'moov',data):
  i=m.start()-4
  if i<0:continue
  size=struct.unpack('>I',data[i:i+4])[0]
  if size>=16 and i+size<=len(data):return data[i:i+size]
 return b''
def check(row):
 try:
  url=fullurl(row);head=fetch_range(url,'0-131071')
  if not head:return row['id'],None
  result=probe(head)
  if not result:
   tail=fetch_range(url,'-262144');atom=moov(tail)
   if atom:
    # A standalone MP4 header with the original metadata atom is sufficient
    # for ffprobe to read duration and display dimensions.
    first_size=struct.unpack('>I',head[:4])[0] if len(head)>8 else 0
    ftyp=head[:first_size] if head[4:8]==b'ftyp' and first_size<=len(head) else b'\x00\x00\x00\x18ftypisom\x00\x00\x00\x00isommp42'
    result=probe(ftyp+atom)
  return row['id'],result
 except Exception:return row['id'],None
def main():
 a=argparse.ArgumentParser();a.add_argument('--limit',type=int,default=120);a.add_argument('--workers',type=int,default=5);a.add_argument('--output',default=str(ROOT/'media-verified-20261218.json'));a.add_argument('--extra');o=a.parse_args()
 prev=pathlib.Path(o.output);out=json.loads(prev.read_text()) if prev.exists() else {}
 rows=catalog();groups=collections.defaultdict(list)
 for row in rows:
  if row['id'] not in out and (row.get('duration') is None or not row.get('ratio') or not row.get('resolution')) and row['source'] in ('av','film'):groups[row['model']].append(row)
 rng=random.Random(1218)
 for v in groups.values():rng.shuffle(v)
 selected=[]
 while len(selected)<o.limit and any(groups.values()):
  for g in sorted(groups):
   if groups[g] and len(selected)<o.limit:selected.append(groups[g].pop())
 if o.extra:selected=json.loads(pathlib.Path(o.extra).read_text())+selected
 tried=0;success=0
 with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,min(8,o.workers))) as pool:
  for item in pool.map(check,selected):
   tried+=1;k,v=item
   if v:out[k]=v;success+=1
   if tried%20==0 or tried==len(selected):
    tmp=prev.with_suffix('.tmp');tmp.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n');tmp.replace(prev)
    print(f'Checked {tried}/{len(selected)}; verified {success}',flush=True)
 print(f'Finished: {success} verified out of {tried}; total cache {len(out)}',flush=True)
if __name__=='__main__':main()
