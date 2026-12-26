#!/usr/bin/env python3
"""Search counterexample in an isolated copy; product sources remain untouched."""
from pathlib import Path
import tempfile, shutil, subprocess, hashlib, json
root = Path(__file__).resolve().parents[3]
evidence = Path(__file__).resolve().parent
with tempfile.TemporaryDirectory(prefix='winery-ai-hub-') as temp:
    copy = Path(temp)
    for folder in ['components', 'tokens', 'showcase/src', 'docs/ai']:
        shutil.copytree(root / folder, copy / folder)
    (copy / 'tests').mkdir()
    for name in ['package.json', 'vitest.config.js', 'docs/manifest.json', 'tests/setup.js', 'tests/ai-hub.test.jsx']:
        shutil.copy2(root / name, copy / name)
    (copy / 'node_modules').symlink_to(root / 'node_modules', target_is_directory=True)
    source = copy / 'showcase/src/AI.jsx'
    before = source.read_text(encoding='utf-8')
    needle = 'text.includes(search.trim().toLowerCase())'
    assert before.count(needle) == 1
    source.write_text(before.replace(needle, 'true /* deliberately ignore search only in this counterexample */'), encoding='utf-8')
    command = ['npm', 'test', '--', '--no-cache', 'tests/ai-hub.test.jsx', '-t', '筛选按同源']
    log_path = evidence / 'ai-hub-counterexample-02.log'
    with log_path.open('w', encoding='utf-8') as log:
        result = subprocess.run(command, cwd=copy, stdout=log, stderr=subprocess.STDOUT, timeout=180)
        log.write(f'\nPROCESS_EXIT_CODE={result.returncode}\n')
    text = log_path.read_text(encoding='utf-8')
    behavior_failure = all(s in text for s in ['当前显示 0 项', '当前显示 13 项', '1 failed']) and 'no tests' not in text and 'Failed to resolve import' not in text
    record = {'fault': 'search predicate omitted in isolated copy', 'exitCode': result.returncode,
              'behaviorFailureConfirmed': behavior_failure,
              'previousAttempt': 'ai-hub-counterexample.log: missing docs/manifest.json; collection failure, not behavioral RED',
              'originalSha256': hashlib.sha256(before.encode()).hexdigest(),
              'mutantSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
              'projectSourceUnchanged': (root / 'showcase/src/AI.jsx').read_text(encoding='utf-8') == before,
              'cleanup': 'TemporaryDirectory removes only task-owned copy'}
    (evidence / 'ai-hub-counterexample-02.json').write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(record))
    assert result.returncode == 1 and behavior_failure and record['projectSourceUnchanged']
