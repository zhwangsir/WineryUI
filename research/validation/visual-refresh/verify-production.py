#!/usr/bin/env python3
"""Content/JSON/MIME/byte checks against the retained local production preview."""
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json, hashlib, sys, re
root = Path(__file__).resolve().parents[3]
out = Path(__file__).resolve().parent
base = 'http://127.0.0.1:5199'
index = json.loads((root / 'docs/ai/index.json').read_text(encoding='utf-8'))
cases = []
for p in sorted((root / 'showcase/dist').glob('*.html')):
    public_source = root/'showcase/public'/p.name
    kind = 'static-public-html' if public_source.is_file() else 'entry'
    cases.append(('/' if p.name == 'index.html' else '/' + p.name, public_source if public_source.is_file() else p, p, 'text/html', kind))
cases.append(('/llms.txt', root/'llms.txt', root/'showcase/dist/llms.txt', 'text/plain', 'public'))
for p in sorted((root / 'docs/ai').rglob('*')):
    if not p.is_file() or p.is_symlink() or any(part.startswith('.') for part in p.relative_to(root/'docs/ai').parts): continue
    route = '/ai/' + p.relative_to(root/'docs/ai').as_posix()
    mime = 'application/json' if p.suffix == '.json' else 'text/markdown' if p.suffix == '.md' else None
    cases.append((route, p, root/'showcase/dist'/route.lstrip('/'), mime, 'public'))
for source in index['sources']:
    p = root / source['path']
    assert hashlib.sha256(p.read_bytes()).hexdigest() == source['sha256'], source['path']
    assert source['url'] == '/ai/source/' + source['path'] + '.txt'
    for route, mime, kind in [(source['url'], 'text/plain', 'canonical-source'), ('/ai/source/' + source['path'], None, 'compatibility-source')]:
        cases.append((route, p, root/'showcase/dist'/route.lstrip('/'), mime, kind))
# Also verify the actual asset URLs directly referenced by the three refreshed HTML entries.
assets = set()
for name in ['index.html','docs.html','vue.html']:
    html = (root/'showcase/dist'/name).read_text()
    assets.update(url for url in re.findall(r'(?:src|href)="([^"]+)"', html) if url.startswith('/assets/'))
for route in sorted(assets):
    p = root/'showcase/dist'/route.lstrip('/')
    mime = 'text/css' if p.suffix == '.css' else 'text/javascript'
    cases.append((route, p, p, mime, 'entry-asset'))
def check(case):
    route, source, dist, expected_type, kind = case
    with urlopen(Request(base + quote(route, safe='/'), headers={'Cache-Control':'no-cache'}), timeout=30) as response:
        actual = response.read()
        status = response.status
        content_type = response.headers.get('Content-Type', '')
    expected = source.read_bytes()
    assert status == 200, route
    assert actual == expected == dist.read_bytes(), 'byte mismatch: ' + route
    actual.decode('utf-8', errors='strict')
    assert b'\x00' not in actual, route
    if expected_type: assert content_type.split(';')[0] == expected_type, (route, content_type)
    if source.suffix == '.json': json.loads(actual)
    return {'url': route, 'kind': kind, 'expectedPath': source.relative_to(root).as_posix(), 'status': status, 'contentType': content_type, 'bytes': len(actual), 'sha256': hashlib.sha256(actual).hexdigest(), 'matchesExpectedAndDist': True}
with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(check, cases))
report = {'checkedAt': datetime.now(timezone.utc).isoformat(), 'baseUrl':base, 'revision': index['revision'],
          'checksPassed':len(results), 'directEntryAssets':len(assets), 'libraryChecksPassed':len(results)-len(assets), 'htmlEntries':sum(r['kind']=='entry' for r in results),
          'staticPublicHtmlFiles':sum(r['kind']=='static-public-html' for r in results),
          'canonicalSources':sum(r['kind']=='canonical-source' for r in results),
          'compatibilitySources':sum(r['kind']=='compatibility-source' for r in results),
          'compatibilityWithoutMime':[r['url'] for r in results if r['kind']=='compatibility-source' and not r['contentType']],
          'note':'Canonical source mirrors require text/plain. Compatibility aliases preserve bytes; their extension-specific MIME is recorded, not promised. Compiled HTML is compared to dist, documentation/source mirrors to both repository originals and dist. public/404.html is a static copy, not a compiled entry. HTTP200 alone never counts.',
          'results':results}
name = sys.argv[1] if len(sys.argv)>1 else 'production-http-final.json'
assert '/' not in name and name.endswith('.json')
(out/name).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k not in ['results','compatibilityWithoutMime']},ensure_ascii=False))
print('compatibilityWithoutMime=' + str(len(report['compatibilityWithoutMime'])))
