from pathlib import Path
import datetime, hashlib, json, subprocess, sys
from zoneinfo import ZoneInfo

root = Path('/Volumes/NAS/WineryUI')
records = root / 'research/validation/visual-refresh'
phase = sys.argv[1]
assert phase.replace('-', '').isalnum()
log = records / f'react-{phase}.log'
meta = records / f'react-{phase}.json'
assert not log.exists() and not meta.exists(), 'Refuse to overwrite an earlier run'
owned = ['showcase/src/Docs.jsx', 'showcase/src/CoreExamples.jsx', 'showcase/src/docs-refresh.css', 'tests/core-docs.test.jsx']
inputs = ['showcase/src/core-examples.jsx', 'showcase/src/core-docs.css', 'showcase/src/Sidebar.jsx', 'docs/ai/contracts/react-core.json', 'docs/manifest.json', 'tokens/dist/wineryui.css', 'vitest.config.js', 'package.json']
def hashes(paths):
    return {p: hashlib.sha256((root / p).read_bytes()).hexdigest() if (root / p).exists() else None for p in paths}
def now():
    return datetime.datetime.now(ZoneInfo('Asia/Shanghai')).isoformat()
command = ['npm', 'test', '--', '--no-cache', '--maxWorkers', '1', str(root / 'tests/core-docs.test.jsx'), *sys.argv[2:]]
report = {'phase': phase, 'startedAt': now(), 'command': command, 'cwd': str(root), 'head': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip(), 'ownedBefore': hashes(owned), 'inputsBefore': hashes(inputs)}
with log.open('x', encoding='utf-8') as f:
    f.write('COMMAND=' + json.dumps(command) + '\n')
    f.flush()
    result = subprocess.run(command, cwd=root, stdout=f, stderr=subprocess.STDOUT)
    f.write('\nPROCESS_EXIT_CODE=' + str(result.returncode) + '\n')
report.update({'finishedAt': now(), 'exitCode': result.returncode, 'ownedAfter': hashes(owned), 'inputsAfter': hashes(inputs)})
report['ownedUnchangedDuringRun'] = report['ownedBefore'] == report['ownedAfter']
report['inputChangesDuringRun'] = [p for p in inputs if report['inputsBefore'][p] != report['inputsAfter'][p]]
meta.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'phase': phase, 'exitCode': result.returncode, 'log': str(log), 'metadata': str(meta), 'ownedUnchangedDuringRun': report['ownedUnchangedDuringRun'], 'inputChangesDuringRun': report['inputChangesDuringRun']}, ensure_ascii=False))
sys.exit(result.returncode)
