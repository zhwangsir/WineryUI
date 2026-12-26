#!/usr/bin/env python3
"""This round only: retained preview byte/MIME checks, including actual 404 CSS."""
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from zoneinfo import ZoneInfo
from html.parser import HTMLParser
import json, hashlib, sys, re

root = Path(__file__).resolve().parents[3]
out = Path(__file__).resolve().parent
base = 'http://127.0.0.1:5199'
index = json.loads((root/'docs/ai/index.json').read_text())
styles = {
    '/styles/wineryui.css': 'tokens/dist/wineryui.css',
    '/styles/showcase.css': 'showcase/src/showcase.css',
    '/styles/sidebar.css': 'showcase/src/sidebar.css',
}
class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.styles = []; self.targets = {}; self.links = []
    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == 'link' and data.get('rel') == 'stylesheet': self.styles.append(data['href'])
        if data.get('id'): self.targets[data['id']] = {'tag': tag, **data}
        if tag == 'a' and data.get('href'): self.links.append(data['href'])
page = Page(); page.feed((root/'showcase/dist/404.html').read_text())
assert page.styles == list(styles), page.styles
assert '#main' in page.links and page.targets['main']['tag'] == 'main'
assert page.targets['main']['tabindex'] == '-1'
for route in ['/index.html','/docs.html','/motion.html','/ecosystem.html','/theme.html','/vanilla.html']:
    assert route in page.links
entry = next(item for item in index['entries'] if item['id'] == 'recipe.page.404')
assert entry['productionSource'] == 'showcase/public/404.html'
assert entry['status'] == 'page-inventory-only'
required = ['showcase/public/404.html', 'scripts/ai-public-assets.mjs', *styles.values()]
assert set(required).issubset(entry['sourceFiles'])
for source in styles.values():
    css = (root/source).read_text()
    assert not re.search(r'@import\s|url\s*\(', css, re.I), f'Untraced CSS dependency: {source}'

cases = []
for path in sorted((root/'showcase/dist').glob('*.html')):
    original = root/'showcase/public'/path.name
    cases.append(('/' if path.name == 'index.html' else '/'+path.name,
                  original if original.is_file() else path, path, 'text/html',
                  'static-public-html' if original.is_file() else 'entry'))
cases.append(('/llms.txt', root/'llms.txt', root/'showcase/dist/llms.txt', 'text/plain', 'public'))
for path in sorted((root/'docs/ai').rglob('*')):
    if not path.is_file() or path.is_symlink() or any(x.startswith('.') for x in path.relative_to(root/'docs/ai').parts): continue
    route = '/ai/'+path.relative_to(root/'docs/ai').as_posix()
    mime = 'application/json' if path.suffix == '.json' else 'text/markdown' if path.suffix == '.md' else None
    cases.append((route, path, root/'showcase/dist'/route.lstrip('/'), mime, 'public'))
for source in index['sources']:
    path = root/source['path']
    assert hashlib.sha256(path.read_bytes()).hexdigest() == source['sha256'], source['path']
    assert source['url'] == '/ai/source/'+source['path']+'.txt'
    for route, mime, kind in [(source['url'], 'text/plain', 'canonical-source'), ('/ai/source/'+source['path'], None, 'compatibility-source')]:
        cases.append((route, path, root/'showcase/dist'/route.lstrip('/'), mime, kind))
assets = set()
for name in ['index.html', 'docs.html', 'vue.html']:
    html = (root/'showcase/dist'/name).read_text()
    assets.update(url for url in re.findall(r'(?:src|href)="([^"]+)"', html) if url.startswith('/assets/'))
for route in sorted(assets):
    path = root/'showcase/dist'/route.lstrip('/')
    cases.append((route, path, path, 'text/css' if path.suffix == '.css' else 'text/javascript', 'entry-asset'))
for route, source in styles.items():
    cases.append((route, root/source, root/'showcase/dist'/route.lstrip('/'), 'text/css', '404-stylesheet'))

def check(case):
    route, source, dist, expected_type, kind = case
    with urlopen(Request(base+quote(route, safe='/'), headers={'Cache-Control':'no-cache'}), timeout=30) as response:
        actual = response.read(); status = response.status
        content_type = response.headers.get('Content-Type', '')
    assert status == 200 and actual == source.read_bytes() == dist.read_bytes(), 'Status/byte mismatch: '+route
    actual.decode('utf8', errors='strict'); assert b'\x00' not in actual
    if expected_type: assert content_type.split(';')[0] == expected_type, (route, content_type)
    if source.suffix == '.json': json.loads(actual)
    return {'url':route, 'kind':kind, 'expectedPath':source.relative_to(root).as_posix(), 'status':status,
            'contentType':content_type, 'bytes':len(actual), 'sha256':hashlib.sha256(actual).hexdigest(), 'matchesExpectedAndDist':True}
with ThreadPoolExecutor(max_workers=4) as pool: results = list(pool.map(check, cases))
report = {
    'checkedAt':datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds'),
    'baseUrl':base, 'revision':index['revision'], 'checksPassed':len(results), 'directEntryAssets':len(assets),
    'libraryChecksPassed':len(results)-len(assets)-len(styles), '404StylesheetsPassed':len(styles),
    'canonicalSources':sum(x['kind']=='canonical-source' for x in results),
    'compatibilitySources':sum(x['kind']=='compatibility-source' for x in results),
    'compatibilityWithoutMime':[x['url'] for x in results if x['kind']=='compatibility-source' and not x['contentType']],
    'htmlEntries':sum(x['kind']=='entry' for x in results), 'staticPublicHtmlFiles':sum(x['kind']=='static-public-html' for x in results),
    '404Closure':{'productionSource':entry['productionSource'], 'boundSources':required,
                  'legacyDraftRetained':'showcase/404.html', 'allRequiredSourcesBound':True,
                  'cssAdditionalImportsOrUrls':[], 'skipTarget':'main', 'targetTabindex':'-1',
                  'recoveryLinksPreserved':True, 'status':'source-and-http-verified; page-inventory-only'},
    'browserObserved':False, 'screenshots':[],
    'note':'Only explicit /404.html resources and target structure are proved. No unknown-path routing, HTTP404 deployment strategy, rendered layout, keyboard session or full-site accessibility claim. Existing compatibility aliases retain their observed MIME limitations.',
    'results':results,
}
name = sys.argv[1] if len(sys.argv)>1 else 'round-20261211-0737-production-http.json'
assert name.startswith('round-20261211-0737-') and '/' not in name and name.endswith('.json')
with (out/name).open('x', encoding='utf8') as file: json.dump(report, file, ensure_ascii=False, indent=2); file.write('\n')
print(json.dumps({k:v for k,v in report.items() if k not in ['results','compatibilityWithoutMime']}, ensure_ascii=False))
print('compatibilityWithoutMime='+str(len(report['compatibilityWithoutMime'])))
