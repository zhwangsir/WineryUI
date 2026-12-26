"""Record fresh targeted Vitest evidence without changing project configuration."""
import datetime
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import time
from zoneinfo import ZoneInfo

ROOT = Path('/Volumes/NAS/WineryUI')
OUT = Path(__file__).resolve().parent
FILES = ['components/react/switch.jsx', 'components/vue/switch.vue', 'tests/core-controls.test.jsx']
phase = sys.argv[1]
if not phase.replace('-', '').isalnum():
    raise ValueError('Invalid phase')
log_path = OUT / f'{phase}.log'
meta_path = OUT / f'{phase}.json'
if log_path.exists() or meta_path.exists():
    raise FileExistsError('Each run must use a new phase name')
def fingerprint():
    return {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in FILES}
def now():
    return datetime.datetime.now(ZoneInfo('America/Los_Angeles')).isoformat()
command = ['npm', 'test', '--', 'tests/core-controls.test.jsx', '--no-cache', '--configLoader', 'runner', '--maxWorkers', '2', '--reporter', 'verbose']
if len(sys.argv) > 2:
    command += ['-t', sys.argv[2]]
record = {'phase': phase, 'cwd': str(ROOT), 'command': command, 'started_at': now(), 'source_sha256_before': fingerprint()}
started = time.monotonic()
with log_path.open('x', encoding='utf-8') as stream:
    result = subprocess.run(command, cwd=ROOT, stdout=stream, stderr=subprocess.STDOUT, check=False)
record.update({'finished_at': now(), 'elapsed_seconds': time.monotonic() - started, 'exit_code': result.returncode,
               'source_sha256_after': fingerprint(), 'log': str(log_path)})
with meta_path.open('x', encoding='utf-8') as stream:
    json.dump(record, stream, ensure_ascii=False, indent=2)
    stream.write('\n')
print(json.dumps(record, ensure_ascii=False, indent=2))
sys.exit(result.returncode)
