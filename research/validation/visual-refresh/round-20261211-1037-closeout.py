from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.request import urlopen
from html.parser import HTMLParser
import json, hashlib, re, subprocess, time, fcntl, os, zipfile, copy
R=Path('/Volumes/NAS/WineryUI'); V=R/'research/validation/visual-refresh'; P='round-20261211-1037-'
SOURCE='showcase/src/vue/App.vue'; TEST='tests/vue-docs.test.js'; CONTRACT='docs/ai/contracts/vue-core.json'
TRIGGER='WineryUI进展巡检与持续优化'
def now(): return datetime.now(ZoneInfo('Asia/Hong_Kong')).isoformat(timespec='seconds')
def load(path): return json.loads(path.read_text())
def digest(raw): return hashlib.sha256(raw).hexdigest()
def sha(path): return digest(path.read_bytes())
def encoded(data): return (json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode()
def save(path,data,exclusive=False):
    with path.open('xb' if exclusive else 'wb') as f: f.write(encoded(data))
def logpath(name): return 'research/validation/visual-refresh/'+P+name
def text(stage): return re.sub(r'\x1b\[[0-9;]*m','',(V/(P+stage+'.log')).read_text())
def execution(stage):
    d=load(V/(P+stage+'-execution.json')); assert d['exitCode']==0,(stage,d); return d
assert not (V/(P+'result.json')).exists(), 'Already closed; do not replay'
SOURCE_SHA=execution('ime-green')['sourceSha']; TEST_SHA=execution('ime-green')['testSha']
for stage in ['ime-green','full-tests-final','ai-generate','production-build']:
    run=execution(stage)
    assert run['reactActWarnings']==0 and run['vueWarnings']==0 and run['sourceUnchanged'] and run['testUnchanged']
    assert run['sourceSha']==SOURCE_SHA and run['testSha']==TEST_SHA
red=load(V/(P+'ime-red-execution.json'))
assert red['exitCode']==1 and red['runtimeSourceBefore']==red['runtimeSourceAfter']=='d120a895f9aabf62b3dbfb2724b958a38496f5bdf741116ab5ecf0867cfce0d8'
assert 'tabs' in text('ime-red') and '1 failed | 13 skipped' in text('ime-red')
reg=text('full-tests-final'); green=text('ime-green'); built=text('production-build')
files=int(re.search(r'Test Files\s+(\d+) passed',reg).group(1)); tests=int(re.search(r'Tests\s+(\d+) passed',reg).group(1))
focused=int(re.search(r'Tests\s+(\d+) passed',green).group(1)); modules=int(re.search(r'(\d+) modules transformed',built).group(1))
assert (files,tests,focused,modules)==(20,190,14,651)
assert sha(R/SOURCE)==SOURCE_SHA and sha(R/TEST)==TEST_SHA
reference=load(V/(P+'engineering-lease.json'))['reference']
round_frozen=load(V/(P+'frozen-evidence-baseline.json'))['files']
assert all(sha(V/p)==h for p,h in round_frozen.items()), 'Current round evidence changed before closeout'
class Assets(HTMLParser):
    def __init__(self): super().__init__(); self.urls=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); u=a.get('src') if tag=='script' else a.get('href') if tag=='link' and a.get('rel') in ['stylesheet','modulepreload'] else None
        if u and u.startswith('/assets/'): self.urls.add(u)
def http(suffix):
    records=[]
    def check(route,path,mime=None):
        with urlopen('http://127.0.0.1:5199'+route,timeout=15) as response: body=response.read(); status=response.status; content_type=response.headers.get('Content-Type','')
        assert status==200 and body==path.read_bytes(),route
        if mime: assert mime in content_type,(route,content_type)
        records.append({'route':route,'status':status,'bytes':len(body),'sha256':digest(body),'contentType':content_type,'matches':str(path.relative_to(R))}); return body
    assets=set()
    for route,file in [('/','index.html'),('/docs.html','docs.html'),('/vue.html','vue.html')]:
        parser=Assets(); parser.feed(check(route,R/'showcase/dist'/file,'text/html').decode()); assets.update(parser.urls)
    for url in sorted(assets): check(url,R/'showcase/dist'/url.lstrip('/'))
    for url,rel in [('/ai/index.json','docs/ai/index.json'),('/ai/contracts/vue-core.json',CONTRACT),('/ai/verification.json','docs/ai/verification.json')]: check(url,R/rel,'application/json')
    index=load(R/'docs/ai/index.json')
    for item in index['sources']:
        assert sha(R/item['path'])==item['sha256'],item['path']; check(item['url'],R/item['path'],'text/plain')
    data={'checkedAt':now(),'indexRevision':index['revision'],'checks':len(records),'canonicalSources':len(index['sources']),'directAssets':len(assets),'records':records,'scope':'三页HTML与直接资产、AI index/Vue契约/verification、全部规范源码镜像字节与类型；不含兼容alias/404专项，不是页面执行。'}
    save(V/(P+suffix+'.json'),data,True); return data
pre=http('http-before-metadata')
regression={'command':'npm test -- --no-cache /Volumes/NAS/WineryUI/tests','files':files,'tests':tests,'exitCode':0,'durationSeconds':float(re.search(r'Duration\s+([0-9.]+)s',reg).group(1)),'wallDurationSeconds':execution('full-tests-final')['wallSeconds'],'log':logpath('full-tests-final.log'),'scope':'10:37本轮实际重跑190项；增强既有Vue搜索用例，不新增用例数量，不是原生浏览器证明。'}
build={'command':'npm run build','modules':modules,'htmlEntries':13,'additionalStaticPublicHtml':1,'exitCode':0,'durationSeconds':float(re.search(r'built in ([0-9.]+)s',built).group(1)),'wallDurationSeconds':execution('production-build')['wallSeconds'],'log':logpath('production-build.log'),'note':'10:37实际运行源构建；后续只验收元数据复建，单列证据。'}
fix={'status':'bounded-acceptance-guard-dom-verified-browser-blocked','runtimeFiles':[SOURCE],'testFiles':[TEST],'newTestsAdded':0,'red':{'failed':1,'skipped':13,'observed':'非空tabs筛选，原生Escape带isComposing=true，期望保留tabs但实际空值','log':logpath('ime-red.log'),'sourceUnchanged':True,'sourceSha':red['runtimeSourceBefore']},'green':{'files':1,'tests':focused,'exitCode':0,'log':logpath('ime-green.log'),'reactActWarnings':0,'vueWarnings':0},'sourceSha':SOURCE_SHA,'testSha':TEST_SHA,'reference':reference,'fullRegression':regression,'codeBuild':build,'implementation':'只新增本地onSearchEscape保护并保留.esc键名筛选；clearSearch及其按钮调用不变，读取原生event字段。','verifiedScope':['原生isComposing或keyCode229标记的Escape保留查询、筛选结果与焦点，不额外消费事件','已消费Escape不清空查询，Enter不影响过滤','保护路径后普通Escape仍清空并还焦，恢复5核心15示例','清空按钮仍清空并还焦，hash和既有示例状态保留','原14项含Vue目录受控matchMedia边界、原普通搜索及公开API/复制路径回归'],'limits':['本轮为已标记事件的应用处理器保护，不宣称真实IME故障已修复、WCAG违规或已知浏览器回归','真实createApp加程序化DOM KeyboardEvent不证明原生键盘、type=search浏览器默认行为、IME、读屏或触控','Safari对isComposing部分支持；229为已废弃兼容标记，不保证跨浏览器组合态识别','目录≤820/821仅受控matchMedia边界测试，不是本轮真实视口或像素通过','未改WuiTextField接口、CSS/tokens/依赖、React或Vue目录处理器，不扩全局键盘']}
fix['validationOrderCorrection']=load(V/(P+'validation-order-correction.json'))
assert sha(V/(P+'full-tests.log'))==fix['validationOrderCorrection']['firstFull']['logSha']
assert 'AI source mirror is stale: showcase/src/vue/App.vue' in text('full-tests')
fix['validationOrderCorrection']['finalFullLog']=logpath('full-tests-final.log')
fix['validationOrderCorrection']['finalFullExitCode']=execution('full-tests-final')['exitCode']
vpath=R/'docs/ai/verification.json'; verification=load(vpath)
assert 'historicalCodeEvidence1007' not in verification
verification['historicalCodeEvidence1007']={key:copy.deepcopy(verification[key]) for key in ['currentRegression','currentCodeBuild','publicationEvidence','metadataSynchronization']}
verification.update({'scope':'10:37仅保护Vue搜索Escape中的已标记组合态及已消费事件；保留原.esc键名匹配、普通清空与按钮路径；新版视觉仍阻塞。','currentRegression':regression,'currentCodeBuild':build,'boundedVueSearchMaintenance1037':fix})
verification['currentAiDirectedRegression']['log']=logpath('full-tests-final.log'); verification['currentAiDirectedRegression']['note']='16项属于本轮实际190项，不相加；未做新的AI生成实验。'
verification['deviceEvidence']['currentBuild']['continuations'].append({'round':'2026-12-11 10:37','status':'blocked-before-page-observation','attempts':1,'returnedObservations':0,'screenshots':[],'resyncAttempted':False,'record':logpath('main-browser-blocker.json'),'note':'10:39:24 HKT校时，根因未知；MCP独立停步骤2，未重试。'})
verification['publicationEvidence']={'record':logpath('http-before-metadata.json'),'checks':pre['checks'],'note':'运行源构建后字节/类型检查；后续元数据复建与最终HTTP另列独立1037证据，非页面执行。'}
verification['metadataSynchronization']={'updatedAt':now(),'phase':'10:37 Vue search marked-composition Escape guard','record':logpath('result.json'),'priorRecord':logpath('before-docs__ai__verification.json.snapshot')}
save(vpath,verification)
for stage,args in [('metadata-build',['npm','run','build']),('check-ai',['npm','run','check:ai'])]:
    started=now(); t=time.monotonic()
    with (V/(P+stage+'.log')).open('x') as log: done=subprocess.run(args,cwd=R,stdout=log,stderr=subprocess.STDOUT,timeout=150)
    data={'stage':stage,'startedAt':started,'completedAt':now(),'command':args,'exitCode':done.returncode,'wallSeconds':round(time.monotonic()-t,2)}
    save(V/(P+stage+'-execution.json'),data,True); print(json.dumps(data),flush=True); assert done.returncode==0,data
finalhttp=http('production-http')
# Every integrity check precedes success/result publication and lease release.
baseline=load(V/(P+'baseline.json')); baseline_hashes=baseline['sourceFingerprints']; actual={p:sha(R/p) for p in baseline_hashes}
allowed={'PROGRESS.md','.maintenance/active-work.json',SOURCE,TEST,CONTRACT,'docs/ai/index.json','docs/ai/verification.json','research/validation/results.json'}
changed=[p for p,h in actual.items() if h!=baseline_hashes[p]]; assert set(changed)<=allowed,changed
frozen=baseline['frozenFiles']; assert all(sha(V/p)==h for p,h in frozen.items()),'Frozen evidence changed'
assert all(sha(V/p)==h for p,h in round_frozen.items()),'Current round evidence changed'
assert sha(R/SOURCE)==SOURCE_SHA and sha(R/TEST)==TEST_SHA
assert isinstance(load(R/'research/validation/results.json')['historicalPublications'],list)
old_contract=load(V/(P+'before-docs__ai__contracts__vue-core.json.snapshot')); new_contract=load(R/CONTRACT)
assert new_contract['reviewedSourceHashes'][SOURCE]==SOURCE_SHA
new_contract['reviewedSourceHashes'][SOURCE]=old_contract['reviewedSourceHashes'][SOURCE]; assert new_contract==old_contract,'Unexpected API contract change'
diff=subprocess.run(['git','-C',str(R),'diff','--check'],capture_output=True,text=True); assert diff.returncode==0,diff.stdout+diff.stderr
processes=[]
for line in subprocess.check_output(['ps','-axo','pid=,ppid=,comm='],text=True).splitlines():
    parts=line.strip().split(None,2)
    if len(parts)!=3 or not any(name in parts[2].lower() for name in ['node','npm','vite','esbuild','python']): continue
    info=subprocess.run(['lsof','-a','-p',parts[0],'-d','cwd','-Fn'],text=True,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    cwd=next((line[1:] for line in info.stdout.splitlines() if line.startswith('n')),None)
    if cwd and (cwd==str(R) or cwd.startswith(str(R)+'/')) and int(parts[0])!=os.getpid(): processes.append({'pid':int(parts[0]),'executable':parts[2],'cwd':cwd})
assert {p['pid'] for p in processes}=={91333,91355,91356},processes
control_path=R/'.maintenance/active-work.json'; control_raw=control_path.read_bytes(); control=json.loads(control_raw)
assert control['status']=='ACTIVE' and control['owner']=='vue-search-ime-guard-fix'
gate={'checkedAt':now(),'checksCompletedBeforeSuccessAndRelease':True,'sourceFingerprintCount':len(actual),'observedChangesBeforeRelease':changed,'allowedChanges':sorted(allowed),'unexpectedChanges':[],'currentRoundFrozenFilesMatched':len(round_frozen),'frozenFilesMatched':len(frozen),'diffCheckExit':0,'historicalPublicationsRemainsArray':True,'runtimeAndTestShaMatched':True,'apiContractOnlySourceHashChanged':True,'processMetadata':processes}
save(V/(P+'pre-release-gate.json'),gate,True)
released=now(); summary=load(R/'research/validation/results.json'); summary['historicalCodeEvidence1007Snapshot']=logpath('before-research__validation__results.json.snapshot')
summary.update({'updatedAt':released,'status':'bounded-vue-search-ime-guard-verified-browser-blocked','scope':verification['scope'],'tests':regression,'build':{**build,'metadataPublication':execution('metadata-build')},'deviceEvidence':verification['deviceEvidence'],'integrity':'visual-refresh/'+P+'fingerprints.json','boundedVueSearchMaintenance1037':fix,'metadataSynchronization':verification['metadataSynchronization'],'aiDirectedRegression':verification['currentAiDirectedRegression']})
summary['preview']={'mode':'retained-local-production-preview','url':'http://127.0.0.1:5199/','restarted':False,'httpChecksPassed':finalhttp['checks'],'canonicalTextSources':finalhttp['canonicalSources'],'entryAssetChecksPassed':finalhttp['directAssets'],'evidence':'visual-refresh/'+P+'production-http.json','indexRevision':finalhttp['indexRevision'],'note':'10:37限定HTTP实跑；不重复计算旧491或历史轮次证据。'}
summary['handoff']={'status':'RELEASED','releasedAt':released,'owner':'vue-search-ime-guard-fix','next':'本轮结束；新版视觉、type=search原生默认行为及真实IME/键盘/读屏触控仍待观察。'}
result={'releasedAt':released,'trigger':TRIGGER,'scheduledRound':'2026-12-11 10:37','status':'bounded-vue-search-ime-guard-verified-browser-blocked','occupation':'RELEASED','engineering':fix,'metadataPublication':execution('metadata-build'),'checkAi':execution('check-ai'),'http':{key:finalhttp[key] for key in ['indexRevision','checks','canonicalSources','directAssets','scope']},'preReleaseGate':logpath('pre-release-gate.json'),'gateCompletedAt':gate['checkedAt'],'browserRecord':logpath('main-browser-blocker.json'),'mainBaseline':logpath('main-baseline.json'),'mcp':'独立停步骤2，未重试；不是本轮绑定失败根因结论','runtimeSourceChanges':[SOURCE],'testChanges':[TEST],'dependenciesChanged':False,'visualValidated':False,'fingerprints':logpath('fingerprints.json')}
old=(R/'PROGRESS.md').read_text(); marker='## 上轮交接与历史（以下非当前占用）'; history=old[old.index(marker):]
progress=f'''# 当前交接：10:37 Vue搜索已标记组合态保护已收口，RELEASED（{released}）

仅为Vue搜索现有Escape增加本地保护：原生event.isComposing、keyCode229或defaultPrevented时不清空。保留原.esc键名筛选、clearSearch和按钮路径，不动React、Vue目录处理器、WuiTextField接口、CSS、tokens或依赖。

- 真实DOM RED：非空tabs查询收到isComposing=true的Escape，期望保留tabs却变空；1失败13跳过，运行源SHA前后不变。增强已有用例后14项单文件GREEN、本轮20文件190项全量通过，未增加用例数量，React act/Vue警告均0。
- 首次全量189通过/1失败，既有发布镜像守卫拦下尚未同步的Vue App索引；保留原日志。先执行原计划build:ai再补跑最终190项，无源码/测试/断言修改，不当作新404缺陷或另开修复。
- 程序化DOM证明已标记事件不清空、Enter和已消费事件不改变查询，普通Escape及清空按钮仍恢复5核心15示例并还焦，hash/既有示例状态保留。不是实机IME故障或WCAG违规结论。
- 原目录≤820/821仅受控matchMedia边界回归，非真实视口/像素通过。type=search浏览器默认Escape、真实IME、Safari/跨浏览器、主题/reduce、读屏触控仍缺现场。
- 本轮651模块/13编译入口＋静态404构建、元数据复建、check:ai通过；限定HTTP {finalhttp['checks']}项，含{finalhttp['canonicalSources']}规范源码镜像。Vue契约仅App来源SHA改变，原5199服务保留未重启。
- Main唯一观察在任何代码输出、页面或动作进度前绑定超时，10:39:24 HKT校时；无导航/重载/截图/resync，原因未知，无有据恢复条件。MCP独立停步骤2，不归因、不重试或旁路。
- 成功result与RELEASED之前已完成8项变更白名单、{len(frozen)}份冻结证据SHA、历史数组形状、API仅来源指纹变化、diff check及实际原进程门禁。

参考：本轮Main实读https://vuejs.org/guide/essentials/event-handling.html 的Method Handlers/Key Modifiers；完整重读https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing ；Main与记录方定向实读https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event 的IME段。仅支持已标记事件的保护策略，不是设备证明。

本轮记录前缀`research/validation/visual-refresh/{P}`。不重复1007及更早交付。本轮由定时任务“{TRIGGER}”触发，11:07前交还。

'''+history
control.update({'status':'RELEASED','updatedAt':released,'releasedAt':released,'releaseReason':'10:37 Vue搜索已标记组合/已消费Escape真实RED后局部保护，14/190回归、公开同步及释放前门禁通过；视觉与真实IME仍阻塞','currentGoal':'本轮已结束；新版页面与真实输入环境仍待验证','sourceWritesAllowed':False,'buildsAllowed':False,'dependencyChangesAllowed':False,'latestEvidence':logpath('result.json'),'nextRequiredAction':'等待新观察条件或明确新反例；不重跑本轮，不扩其他导航。'})
control['completedScopes'].append('10:37：Vue搜索已标记组合/已消费Escape局部保护，14/190回归与公开同步，释放前门禁通过')
control['preview']['indexRevision']=finalhttp['indexRevision']; control['preview']['verifiedEvidence']=[logpath('full-tests-final.log'),logpath('metadata-build.log'),logpath('production-http.json')]; control['preview']['evidenceScope']='10:37 Vue search native marked-event DOM/source evidence; current visual and real IME still blocked'
payloads={'research/validation/results.json':encoded(summary),'PROGRESS.md':progress.encode(),'.maintenance/active-work.json':encoded(control)}
final_hashes={p:digest(payloads[p]) if p in payloads else actual[p] for p in actual}
final_changed=[p for p,h in final_hashes.items() if h!=baseline_hashes[p]]; assert set(final_changed)<=allowed
result_bytes=encoded(result)
evidence_files={p.name:sha(p) for p in sorted(V.glob(P+'*')) if p.is_file()}; evidence_files[P+'result.json']=digest(result_bytes)
proof={'capturedAt':released,'sourceFiles':final_hashes,'indexRevision':finalhttp['indexRevision'],'changedAgainstPreviousRelease':final_changed,'runtimeChanges':[SOURCE],'preReleaseGate':logpath('pre-release-gate.json'),'currentRoundFrozenFilesMatched':len(round_frozen),'frozenFilesMatched':len(frozen),'evidenceFiles':evidence_files}
proof_bytes=encoded(proof); archive=V/(P+'vue-search-ime-update.zip')
with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
    for rel in final_changed:
        if rel in ['PROGRESS.md','.maintenance/active-work.json']: continue
        z.writestr('WineryUI-update/'+rel,payloads.get(rel,(R/rel).read_bytes()))
    for path in sorted(V.glob(P+'*')):
        if path.is_file() and path.suffix in ['.json','.log','.snapshot']: z.write(path,'WineryUI-update/'+str(path.relative_to(R)))
    z.writestr('WineryUI-update/'+logpath('result.json'),result_bytes); z.writestr('WineryUI-update/'+logpath('fingerprints.json'),proof_bytes)
with zipfile.ZipFile(archive) as z: assert z.testzip() is None
with control_path.open('r+b') as f:
    fcntl.flock(f,fcntl.LOCK_EX); assert f.read()==control_raw
    assert all(sha(R/p)==h for p,h in actual.items()),'Source changed during preparation'
    assert all(sha(V/p)==h for p,h in frozen.items()),'Frozen evidence changed during preparation'
    assert all(sha(V/p)==h for p,h in round_frozen.items()),'Current round evidence changed during preparation'
    for rel,raw in payloads.items():
        if rel!='.maintenance/active-work.json': (R/rel).write_bytes(raw)
    with (V/(P+'result.json')).open('xb') as out: out.write(result_bytes)
    with (V/(P+'fingerprints.json')).open('xb') as out: out.write(proof_bytes)
    f.seek(0); f.write(payloads['.maintenance/active-work.json']); f.truncate(); f.flush(); os.fsync(f.fileno())
print(json.dumps({'releasedAt':released,'gateCompletedAt':gate['checkedAt'],'status':'RELEASED','changed':final_changed,'focused':focused,'tests':tests,'modules':modules,'http':finalhttp['checks'],'archive':str(archive)},ensure_ascii=False),flush=True)
