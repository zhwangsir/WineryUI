#!/usr/bin/env python3
"""Record observed execution layers without replacing frozen generation inputs."""
from pathlib import Path
from datetime import datetime, timezone
import json, re, hashlib
root=Path(__file__).resolve().parents[3]
e=Path(__file__).resolve().parent
prefix='research/validation/ai-cycle/'
def load(name): return json.loads((e/name).read_text(encoding='utf-8'))
def log(name):
    b=(e/name).read_bytes(); assert b'\x00' not in b, name
    s=b.decode('utf-8',errors='strict'); assert 'PROCESS_EXIT_CODE=0' in s, name
    return s
def tests(name):
    s=log(name)
    f=re.search(r'Test Files\s+(\d+) passed',s); t=re.search(r'\n\s*Tests\s+(\d+) passed',s)
    assert f and t, name
    return {'files':int(f[1]),'tests':int(t[1]),'exitCode':0,'log':prefix+name}
full=tests('closeout-full-tests.log'); directed=tests('closeout-directed-02.log')
build=log('closeout-build.log'); modules=re.search(r'(\d+) modules transformed',build); assert modules
build_record={'modules':int(modules[1]),'htmlEntries':len(set(re.findall(r'^dist/([^ /]+\.html)\s',build,re.M))),'exitCode':0,'log':prefix+'closeout-build.log','note':'13 compiled Rollup entries. The extra dist/404.html is copied from showcase/public, not a compiled entry; source-mirror HTML is not an entry either.'}
browser=load('closeout-browser.json')
original=json.loads((root/'docs/ai/verification.json').read_text(encoding='utf-8'))
not_validated=['375/768/1440 target widths','live reduced-motion toggle','touch devices','screen readers','Flutter runtime','GPU context recovery','cross-browser/device matrix','cross-platform pixel equivalence']
if browser['status']!='passed-bounded': not_validated.insert(0,'Fresh screenshots/interactions of the latest CSS/canonical build: browser unavailable; previous images are not substitutes')
verification={
 'schemaVersion':1, 'status':'bounded-execution-recorded',
 'scope':'Five-core React/Vue generated compositions only; not whole-library or four-platform completion.',
 'handwrittenExamples':original['handwrittenExamples'],
 'aiGenerated':{
  'status':'passed-bounded',
  'attempts':[{'id':'settings-draft-react-vue-01','frameworks':['React','Vue'],
   'inputManifest':prefix+'public-intake/intake-manifest.json','publicHttpInputCount':8,
   'generationInputService':'http://127.0.0.1:5200 (development documentation intake, historical; not production preview)',
   'inputPolicy':'Frozen public documentation, no implementation-source endpoint fetched for generation; frozen inputs are preserved, not overwritten with current docs.',
   'outputs':['showcase/src/ai-generated-react.jsx','showcase/src/AiGeneratedVue.vue'],
   'firstBuild':{'modules':648,'htmlEntries':13,'exitCode':0,'log':prefix+'generated-build-01.log'},
   'firstBehavior':tests('generated-behavior-01.log'),
   'observedBehavior':['required input and whitespace rejection','correct native input and boolean Switch bindings','cancel/Escape/focus loop/one confirmation','skip disabled tab and preserve draft','light/dark themes','real link, no network/backend/persistence claim'],
   'limitation':'The author participated in earlier implementation. This is bounded public-documentation consumption, not an independent third-party blind test or a general AI success-rate claim.'}],
  'note':'Old handwritten demonstrations, schema checks and mounting examples alone do not satisfy this layer. Product component APIs were not changed to accommodate generated code.'},
 'currentRegression':full, 'currentAiDirectedRegression':directed, 'currentCodeBuild':build_record,
 'deviceEvidence':{
  'status':'partial-browser-evidence',
  'previousAiBuild':{'viewport':[449,626],'reducedMotion':False,'input':['desktop pointer','keyboard'],'themes':['editorial','dark-console'],
   'buildLog':prefix+'generated-build-01.log',
   'screenshots':[prefix+x for x in ['react-generated-modal-light.png','react-generated-modal-dark.png','react-generated-preview-dark.png','vue-generated-modal-light.png','vue-generated-modal-dark.png','vue-generated-preview-dark.png']],
   'note':'These belong to the earlier AI build; not the subsequent hub-padding/skip-link closeout, not 1280 or target-width evidence.'},
  'currentBuild':browser,
  'historicalHandwrittenViewport':[1280,960]},
 'counterexamples':{
  'indexFingerprint':{'log':prefix+'ai-index-tracer-mutant.log','status':'behavioral-red-in-isolated-copy','exitCode':1},
  'hubSearch':{'log':prefix+'ai-hub-counterexample-02.log','status':'behavioral-red-in-isolated-copy','exitCode':1,'expected':'0 results','actual':'13 results','originalUnchanged':True},
  'excluded':['ai-hub-counterexample.log: missing docs/manifest.json, no tests collected','ai-index-tracer-green.log: timeout, not GREEN despite filename','ai-index-tracer-02.log: fixture module-loader failure','closeout-directed.log: interrupted without completion marker']},
 'contractVerificationScope':'Per-entry verification is the earlier source-review snapshot. Current bounded composition evidence is recorded here; it does not upgrade every prop, variant, platform or environment.',
 'countingRule':'Snapshots are separate. Do not add historical 144, followup 9, effects 14, index 6, composition 6, hub 2, directed 14 or current full-suite totals.',
 'publicationEvidence':{'path':prefix+'production-http-final.json','note':'Recorded after the final metadata rebuild. Checks content/JSON/UTF-8/MIME/source+dist bytes; compatibility aliases can have extension-dependent or absent MIME, while canonical .txt requires text/plain.'},
 'notValidated':not_validated}
(root/'docs/ai/verification.json').write_text(json.dumps(verification,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'full':full,'directed':directed,'build':build_record,'browser':browser['status']},ensure_ascii=False))
