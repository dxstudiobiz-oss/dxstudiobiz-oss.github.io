#!/usr/bin/env python3
"""Verify the catalog, prompt references, render shell and search indexing routes."""
from pathlib import Path
from collections import Counter
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote
import gzip,json, re, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]; p=root/'prompts/data'
manifest=json.loads((p/'manifest.json').read_text())
def unpack(b):return json.loads(gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b)
base=unpack(b''.join((p/x).read_bytes() for x in manifest['catalog']))
fields=base['fields']; rows=base['rows'][:]; previews=base['previews'].copy()
for f in manifest.get('patches',[]):
 d=unpack((p/f).read_bytes());assert d['fields']==fields;rows.extend(d['rows']);previews.update(d['previews'])
excluded=set(manifest.get("excludedIds",[])); raw=[dict(zip(fields,r)) for r in rows]; assert excluded.issubset({r["id"] for r in raw}); records=[r for r in raw if r["id"] not in excluded]; byid={r["id"]:r for r in records}
assert len(byid)==len(records)==manifest['count']
assert len(set(r['model'] for r in records))==manifest['models']
assert len(set(r['source'] for r in records))==manifest['sources']
assert manifest.get('modelCounts')==dict(Counter(r['model'] for r in records))
assert set(json.loads((p/'popularity-ids.json').read_text()))==set(byid)
assert all(id in byid and byid[id]['poster'] for id in manifest['featuredOrder'])
packs={}
for file in set(r['promptFile'] for r in records if r['promptFile']):packs[file]=unpack((p/(file+'.gz')).read_bytes())
external=[r for r in records if r['source'] in {'falofficial','mofamuse2'}]
assert len(external)==manifest['externalPrompts']
for r in records:
 if r['source'] in {'falofficial','mofamuse2'}:
  assert not r['promptFile'] and r['promptKey'] in previews
  if r['source']=='falofficial': assert r['pageUrl']=='https://fal.ai/muse-video-2'
  else:
   assert r['pageUrl'].startswith('https://github.com/mofa-si/awesome-muse-video-2-videos/blob/main/prompts/')
   assert r['video']==r['sourceUrl'] and re.fullmatch(r'https://x\.com/[^/]+/status/\d+',r['sourceUrl'])
   assert r['durationSource']=='source-reported' and not r['durationVerified']
 else:
  assert r['promptFile'] and r['promptKey'] in packs[r['promptFile']],r['id']
  body=packs[r['promptFile']][r['promptKey']].get('en','').strip();assert body and not re.search(r'(?:\.{3}|…)\s*$',body),r['id']
 assert r['video'],r['id']
assert len({r['promptKey'] for r in records if r['source'] not in {'falofficial','mofamuse2'}})==manifest['uniquePrompts']
verified=json.loads((p/'media-verified-20261218.json').read_text())
assert all(id in byid and 0<v['duration']<36000 and v['durationVerified'] and re.fullmatch(r'\d+×\d+',v['resolution']) for id,v in verified.items())
collections=json.loads((p/'collections-muse-20261218.json').read_text())
assert all(id in byid and isinstance(tags,list) for id,tags in collections.items())
assert manifest.get('collectionCounts')==dict(Counter(tag for tags in collections.values() for tag in tags))
card=(root/'index.html').read_text(); assert f'AI 영상 {manifest["count"]:,}개와 모델별 원본 프롬프트 검색' in card
class Shell(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.links=[];self.og=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='a' and 'href' in a:self.links.append(a['href'])
h=(root/'prompts/index.html').read_text();s=Shell();s.feed(h)
assert len(s.ids)==len(set(s.ids))
app=(root/'prompts/app.js').read_text()
missing=set(re.findall(r"\$\('([\w-]+)'\)",app))-set(s.ids);assert not missing,missing
inline=re.search(r'<script type="application/json" id="catalogManifest">(.*?)</script>',h).group(1);assert json.loads(inline)==manifest
assert h.count('data-boot-card>')==len(manifest['featuredOrder'])
assert 'content="index,follow,max-image-preview:large"' in h
sitemap={u.text for u in ET.parse(root/'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc')}
for f in (root/'prompts/models').rglob('index.html'):
 u='/'+str(f.relative_to(root).parent)+'/';assert 'https://dxstudio.dev'+u in sitemap
 shell=Shell();shell.feed(f.read_text())
 for link in shell.links:
  url=urlparse(link)
  if url.path.startswith('/prompts/') and url.fragment.startswith('video='):
   assert unquote(url.fragment[6:]) in byid
  elif url.path.startswith('/prompts/models/'):
   assert (root/url.path.lstrip('/')/'index.html').exists(),link
print(f"OK: {len(records):,} videos, {manifest['models']} models, {len(packs)} packs, {len(verified)} new file headers, {len(external)} linked source prompts, {len(list((root/'prompts/models').rglob('index.html')))} model pages")
