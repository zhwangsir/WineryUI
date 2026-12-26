"""Capture the bounded public documentation intake; no component implementation files are read."""
from pathlib import Path
from urllib.request import urlopen
from datetime import datetime, timezone
import hashlib
import json

base = 'http://127.0.0.1:5200'
root = Path(__file__).resolve().parent / 'public-intake'
root.mkdir(exist_ok=True)
paths = ['/llms.txt', '/ai/README.md', '/ai/index.json', '/ai/contract-schema.json', '/ai/contracts/react-core.json', '/ai/contracts/vue-core.json', '/ai/contracts/effects.json', '/ai/verification.json']
records, documents = [], {}
for path in paths:
    with urlopen(base + path, timeout=90) as response:
        data = response.read()
        assert response.status == 200
        content_type = response.headers.get('Content-Type')
    data.decode('utf-8', errors='strict')
    assert b'\0' not in data
    target = root / path.lstrip('/')
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.exists() and target.read_bytes() != data:
        raise RuntimeError('Frozen input differs; use a new intake directory instead of overwriting')
    target.write_bytes(data)
    records.append({'url': base + path, 'path': path, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'status': 200, 'contentType': content_type})
    if path.endswith('.json'):
        documents[path] = json.loads(data)
selected = []
for name in ['react-core', 'vue-core', 'effects']:
    for entry in documents[f'/ai/contracts/{name}.json']['entries']:
        if name == 'effects' and entry['id'] != 'effects-link-underline':
            continue
        selected.append({'platform': name, **{k: entry[k] for k in ['id', 'requiredContext', 'imports', 'stateContract', 'composition', 'events', 'slots', 'prohibited'] if k in entry}})
(root / 'selected-contracts.json').write_text(json.dumps(selected, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
manifest = {'capturedAt': datetime.now(timezone.utc).isoformat(), 'basis': 'HTTP public documentation only; no implementation source endpoint was fetched for generation', 'generationScope': 'new React and Vue settings-draft compositions; five core controls plus CSS link underline', 'limitation': 'The author participated in earlier implementation. This is a bounded documentation-consumption reproduction, not independent third-party blind evaluation.', 'resources': records}
(root / 'intake-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'resources': len(records), 'allHttp200': True, 'allStrictUtf8': True, 'nulBytes': 0, 'selectedContracts': len(selected)}, ensure_ascii=False))
