from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.request import urlopen
from html.parser import HTMLParser
import json, hashlib, re, subprocess, time, fcntl, os, zipfile, copy
R=Path('/Volumes/NAS/WineryUI'); V=R/'research/validation/visual-refresh'; P='round-20261211-1007-'
SOURCE='showcase/src/Docs.jsx'; SOURCE_SHA='1d5ce7b2e9849ad303aae5ac0764e2beae4e5c6b86a2518ee66357b29259da32'
TEST='tests/core-docs.test.jsx'; TEST_SHA='ffc268d49103323d91bd164189bf866ddf06c9c14e87116a547d1fc7e5aea124'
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
for stage in ['search-green-final','full-tests-final','production-build']: execution(stage)
for stage in ['search-green-final','full-tests-final']:
    run=execution(stage); assert run['reactActWarnings']==0 and run['sourceUnchanged'] and run['testUnchanged']; assert run['sourceSha']==SOURCE_SHA and run['testSha']==TEST_SHA
assert execution('production-build')['sourceSha']==SOURCE_SHA
red=load(V/(P+'search-red-execution.json'))
assert red['exitCode']==1 and red['runtimeSourceBefore']==red['runtimeSourceAfter']
assert 'no-such-component-escape' in text('search-red') and '1 failed | 10 skipped' in text('search-red')
reg=text('full-tests-final'); green=text('search-green-final'); built=text('production-build')
files=int(re.search(r'Test Files\s+(\d+) passed',reg).group(1)); tests=int(re.search(r'Tests\s+(\d+) passed',reg).group(1))
focused=int(re.search(r'Tests\s+(\d+) passed',green).group(1)); modules=int(re.search(r'(\d+) modules transformed',built).group(1))
assert (files,tests,focused,modules)==(20,190,11,651)
assert sha(R/SOURCE)==SOURCE_SHA and sha(R/TEST)==TEST_SHA
reference=load(V/(P+'engineering-lease.json'))['reference']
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
    for url,rel in [('/ai/index.json','docs/ai/index.json'),('/ai/contracts/react-core.json','docs/ai/contracts/react-core.json'),('/ai/verification.json','docs/ai/verification.json')]: check(url,R/rel,'application/json')
    index=load(R/'docs/ai/index.json')
    for item in index['sources']:
        assert sha(R/item['path'])==item['sha256'],item['path']; check(item['url'],R/item['path'],'text/plain')
    data={'checkedAt':now(),'indexRevision':index['revision'],'checks':len(records),'canonicalSources':len(index['sources']),'directAssets':len(assets),'records':records,'scope':'三页HTML与直接资产、AI index/React契约/verification、全部规范源码镜像字节与类型；不含兼容alias/404专项，不是页面执行。'}
    save(V/(P+suffix+'.json'),data,True); return data
pre=http('http-before-metadata')
regression={'command':'npm test -- --no-cache /Volumes/NAS/WineryUI/tests','files':files,'tests':tests,'exitCode':0,'durationSeconds':float(re.search(r'Duration\s+([0-9.]+)s',reg).group(1)),'wallDurationSeconds':execution('full-tests-final')['wallSeconds'],'log':logpath('full-tests-final.log'),'scope':'10:07本轮实际重跑190项；增强既有React搜索用例，不新增用例数量，不是原生浏览器证明。'}
build={'command':'npm run build','modules':modules,'htmlEntries':13,'additionalStaticPublicHtml':1,'exitCode':0,'durationSeconds':float(re.search(r'built in ([0-9.]+)s',built).group(1)),'wallDurationSeconds':execution('production-build')['wallSeconds'],'log':logpath('production-build.log'),'note':'10:07实际运行源构建；后续只验收元数据复建，单列证据。'}
fix={'status':'bounded-acceptance-enhancement-dom-verified-browser-blocked','runtimeFiles':[SOURCE],'testFiles':[TEST],'newTestsAdded':0,'red':{'failed':1,'skipped':10,'observed':'非空Escape后输入仍no-such-component-escape','log':logpath('search-red.log'),'sourceUnchanged':True},'green':{'files':1,'tests':focused,'exitCode':0,'log':logpath('search-green-final.log')},'sourceSha':SOURCE_SHA,'testSha':TEST_SHA,'reference':reference,'fullRegression':regression,'codeBuild':build,'verifiedScope':['非空搜索Escape清空、22目录恢复、输入获焦','空值Escape不消费事件','nativeEvent.isComposing或keyCode229标记时不清空/不消费','已消费Escape及Enter不改变查询','核心预览Escape不清空/抢焦，details开关与hash不改','保护路径后正常Escape仍可用，原清空按钮/17旧路由复制仍保留'],'limits':['用户验收补齐/有界增强，不宣称缺少处理器本身违反WCAG或已知浏览器回归','程序化DOM KeyboardEvent不是原生键盘、实机IME、读屏或触控证明','Safari对isComposing部分支持；229为已废弃兼容标记，不保证全浏览器组合态识别','未改TextField接口、CSS/tokens/依赖，不扩目录关闭或全局键盘']}
fix['testHarnessCorrection']={'classification':'test-harness-warning-not-product-defect','firstDirected':{'log':logpath('search-green.log'),'tests':11,'exitCode':execution('search-green')['exitCode'],'reactActWarnings':text('search-green').count('not wrapped in act')},'firstFull':{'log':logpath('full-tests.log'),'tests':190,'exitCode':execution('full-tests')['exitCode'],'reactActWarnings':text('full-tests').count('not wrapped in act')},'change':'仅从现有testing-library导入act并包两处真实focus；无模拟/日志压制/断言或运行源修改','preservedTestVersion':logpath('search-test-before-act.snapshot'),'finalDirectedActWarnings':0,'finalFullActWarnings':0,'runtimeSourceRebuildForThisCorrection':False}
vpath=R/'docs/ai/verification.json'; verification=load(vpath)
assert 'historicalCodeEvidence0937' not in verification
verification['historicalCodeEvidence0937']={key:copy.deepcopy(verification[key]) for key in ['currentRegression','currentCodeBuild','publicationEvidence','metadataSynchronization']}
verification.update({'scope':'10:07仅补齐React文档非空搜索Escape清空/还焦；保护已标记组合态、空值、已消费事件、其他键与核心预览；新版视觉仍阻塞。','currentRegression':regression,'currentCodeBuild':build,'boundedSearchMaintenance1007':fix})
verification['currentAiDirectedRegression']['log']=logpath('full-tests-final.log'); verification['currentAiDirectedRegression']['note']='16项属于本轮实际190项，不相加；未做新的AI生成实验。'
verification['deviceEvidence']['currentBuild']['continuations'].append({'round':'2026-12-11 10:07','status':'blocked-before-page-observation','attempts':1,'returnedObservations':0,'screenshots':[],'resyncAttempted':False,'record':logpath('main-browser-blocker.json'),'note':'10:10:05 HKT校时，根因未知；MCP独立停步骤2，未重试。'})
verification['publicationEvidence']={'record':logpath('http-before-metadata.json'),'checks':pre['checks'],'note':'运行源构建后字节/类型检查；后续元数据复建与最终HTTP另列独立1007证据，非页面执行。'}
verification['metadataSynchronization']={'updatedAt':now(),'phase':'10:07 React search Escape enhancement','record':logpath('result.json'),'priorRecord':logpath('before-docs__ai__verification.json.snapshot')}
save(vpath,verification)
for stage,args in [('metadata-build',['npm','run','build']),('check-ai',['npm','run','check:ai'])]:
    started=now(); t=time.monotonic()
    with (V/(P+stage+'.log')).open('x') as log: done=subprocess.run(args,cwd=R,stdout=log,stderr=subprocess.STDOUT,timeout=150)
    data={'stage':stage,'startedAt':started,'completedAt':now(),'command':args,'exitCode':done.returncode,'wallSeconds':round(time.monotonic()-t,2)}
    save(V/(P+stage+'-execution.json'),data,True); print(json.dumps(data),flush=True); assert done.returncode==0,data
finalhttp=http('production-http')
# ALL integrity/release gates below precede success result, release records and archive delivery.
baseline=load(V/'round-20261211-0937-fingerprints.json'); actual={p:sha(R/p) for p in baseline['sourceFiles']}
allowed={'PROGRESS.md','.maintenance/active-work.json',SOURCE,TEST,'docs/ai/contracts/react-core.json','docs/ai/index.json','docs/ai/verification.json','research/validation/results.json'}
changed=[p for p,h in actual.items() if h!=baseline['sourceFiles'][p]]; assert set(changed)<=allowed,changed
frozen=load(V/(P+'baseline.json'))['frozenFiles']
assert all(sha(V/p)==h for p,h in frozen.items()),'Frozen evidence changed'
assert sha(R/SOURCE)==SOURCE_SHA and sha(R/TEST)==TEST_SHA
assert isinstance(load(R/'research/validation/results.json')['historicalPublications'],list)
old_contract=load(V/(P+'before-docs__ai__contracts__react-core.json.snapshot')); new_contract=load(R/'docs/ai/contracts/react-core.json')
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
assert all(p['pid'] in {91333,91355,91356} for p in processes),processes
control_path=R/'.maintenance/active-work.json'; control_raw=control_path.read_bytes(); control=json.loads(control_raw)
assert control['status']=='ACTIVE' and control['owner']=='react-docs-search-escape-fix'
gate={'checkedAt':now(),'checksCompletedBeforeSuccessAndRelease':True,'sourceFingerprintCount':len(actual),'observedChangesBeforeRelease':changed,'allowedChanges':sorted(allowed),'unexpectedChanges':[],'frozenFilesMatched':len(frozen),'diffCheckExit':0,'historicalPublicationsRemainsArray':True,'runtimeAndTestShaMatched':True,'apiContractOnlySourceHashChanged':True,'processMetadata':processes}
save(V/(P+'pre-release-gate.json'),gate,True)
released=now(); summary=load(R/'research/validation/results.json'); summary['historicalCodeEvidence0937Snapshot']=logpath('before-research__validation__results.json.snapshot')
summary.update({'updatedAt':released,'status':'bounded-react-search-escape-verified-browser-blocked','scope':verification['scope'],'tests':regression,'build':{**build,'metadataPublication':execution('metadata-build')},'deviceEvidence':verification['deviceEvidence'],'integrity':'visual-refresh/'+P+'fingerprints.json','boundedSearchMaintenance1007':fix,'metadataSynchronization':verification['metadataSynchronization'],'aiDirectedRegression':verification['currentAiDirectedRegression']})
summary['preview']={'mode':'retained-local-production-preview','url':'http://127.0.0.1:5199/','restarted':False,'httpChecksPassed':finalhttp['checks'],'canonicalTextSources':finalhttp['canonicalSources'],'entryAssetChecksPassed':finalhttp['directAssets'],'evidence':'visual-refresh/'+P+'production-http.json','indexRevision':finalhttp['indexRevision'],'note':'10:07限定HTTP实跑；不重复计算旧491或历史轮次证据。'}
summary['handoff']={'status':'RELEASED','releasedAt':released,'owner':'react-docs-search-escape-fix','next':'本轮结束；新版视觉、原生键盘/读屏触控仍待真实观察。'}
result={'releasedAt':released,'trigger':TRIGGER,'scheduledRound':'2026-12-11 10:07','status':'bounded-react-search-escape-verified-browser-blocked','occupation':'RELEASED','engineering':fix,'metadataPublication':execution('metadata-build'),'checkAi':execution('check-ai'),'http':{key:finalhttp[key] for key in ['indexRevision','checks','canonicalSources','directAssets','scope']},'preReleaseGate':logpath('pre-release-gate.json'),'gateCompletedAt':gate['checkedAt'],'browserRecord':logpath('main-browser-blocker.json'),'mainBaseline':logpath('main-baseline.json'),'mcp':'独立停步骤2，未重试；不是本轮绑定失败根因结论','runtimeSourceChanges':[SOURCE],'testChanges':[TEST],'dependenciesChanged':False,'visualValidated':False,'fingerprints':logpath('fingerprints.json')}
old=(R/'PROGRESS.md').read_text(); marker='## 上轮交接与历史（以下非当前占用）'; history=old[old.index(marker):]
progress=f'''# 当前交接：10:07 React搜索Escape有界增强已收口，RELEASED（{released}）

仅补齐React文档目录搜索：非空且未消费、未标记组合态的Escape复用原clearSearch；清空并还焦。保护nativeEvent.isComposing/229、空值、其他键及核心预览；不扩展目录关闭或全局键盘，不改TextField接口、CSS、tokens和依赖。

- 真实DOM RED：输入非空查询后Escape，期望空值但仍no-such-component-escape；1失败10跳过，运行源SHA前后不变。11项单文件GREEN与本轮20文件190项全量实跑通过，增强原用例未加数量。
- 首次11项/190项虽exit0，但各有两条TextField未包act警告；旧日志与当时测试版本保留。仅包两处真实focus后补跑最终11项/190项，act警告归零，未为此重改运行源、重复运行源构建或重启服务。
- 这是用户验收要求补齐/有界增强，不从缺少处理器推断WCAG违规或既知浏览器回归。程序化DOM事件只证明已标记组合态保护，不证明真实键盘/IME、Safari或全浏览器；真实像素/主题/reduce/读屏触控仍缺。
- 本轮651模块/13编译入口＋静态404构建、元数据复建、check:ai通过；限定HTTP {finalhttp['checks']}项，含{finalhttp['canonicalSources']}规范源码镜像。React Docs来源SHA已绑定，原React清空还焦与Vue目录Escape保留。
- Main唯一import+snapshot在任何输出/页面/进度前绑定超时，10:10:05 HKT校时；无导航/重载/截图/resync，根因未知。MCP未启动且独立停步骤2，不归因、不重试或另建控制链。
- 成功result与RELEASED前完成白名单、冻结证据SHA、历史数组形状、API仅来源指纹变化、diff check和实际进程门禁；见`{P}pre-release-gate.json`。

参考：Main完整实读https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/isComposing ；Main定向实读https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event 的keydown events with IME段。参考支持保护策略，非设备证明。

记录为`research/validation/visual-refresh/{P}result.json`、`{P}production-http.json`、`{P}fingerprints.json`。原5199服务不重启，不重发0937包。本轮由定时任务“{TRIGGER}”触发，10:37前交还。

'''+history

control.update({'status':'RELEASED','updatedAt':released,'releasedAt':released,'releaseReason':'10:07 React非空搜索Escape真实RED后有界增强，11/190回归、构建/公开同步及释放前门禁通过，视觉仍阻塞','currentGoal':'本轮已结束；新版页面真实环境仍待验证','sourceWritesAllowed':False,'buildsAllowed':False,'dependencyChangesAllowed':False,'latestEvidence':logpath('result.json'),'nextRequiredAction':'等待新的可观察条件或明确新反例；不重跑本轮，不扩大其他导航。'})
control['completedScopes'].append('10:07：React搜索Escape及原生组合标记/消费边界，11/190回归与公开同步，释放前门禁通过')
control['preview']['indexRevision']=finalhttp['indexRevision']; control['preview']['verifiedEvidence']=[logpath('full-tests-final.log'),logpath('metadata-build.log'),logpath('production-http.json')]; control['preview']['evidenceScope']='10:07 React search DOM/source evidence; current visual still blocked'
payloads={'research/validation/results.json':encoded(summary),'PROGRESS.md':progress.encode(),'.maintenance/active-work.json':encoded(control)}
final_hashes={p:digest(payloads[p]) if p in payloads else actual[p] for p in actual}
final_changed=[p for p,h in final_hashes.items() if h!=baseline['sourceFiles'][p]]; assert set(final_changed)<=allowed
result_bytes=encoded(result)
evidence_files={p.name:sha(p) for p in sorted(V.glob(P+'*')) if p.is_file()}; evidence_files[P+'result.json']=digest(result_bytes)
proof={'capturedAt':released,'sourceFiles':final_hashes,'indexRevision':finalhttp['indexRevision'],'changedAgainstPreviousRelease':final_changed,'runtimeChanges':[SOURCE],'preReleaseGate':logpath('pre-release-gate.json'),'frozenFilesMatched':len(frozen),'evidenceFiles':evidence_files}
proof_bytes=encoded(proof); archive=V/(P+'react-search-escape-update.zip')
# Prepare and check the deliverable before committing the handoff lease.
with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
    for rel in final_changed:
        if rel in ['PROGRESS.md','.maintenance/active-work.json']: continue
        z.writestr('WineryUI-update/'+rel,payloads.get(rel,(R/rel).read_bytes()))
    for path in sorted(V.glob(P+'*')):
        if path.is_file() and path.suffix in ['.json','.log','.snapshot']:z.write(path,'WineryUI-update/'+str(path.relative_to(R)))
    z.writestr('WineryUI-update/'+logpath('result.json'),result_bytes);z.writestr('WineryUI-update/'+logpath('fingerprints.json'),proof_bytes)
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
# Commit only after every gate and archive check. Original lease must still be ours.
with control_path.open('r+b') as f:
    fcntl.flock(f,fcntl.LOCK_EX);assert f.read()==control_raw
    assert all(sha(R/p)==h for p,h in actual.items()),'Source changed during preparation'
    for rel,raw in payloads.items():
        if rel!='.maintenance/active-work.json':(R/rel).write_bytes(raw)
    with (V/(P+'result.json')).open('xb') as out:out.write(result_bytes)
    with (V/(P+'fingerprints.json')).open('xb') as out:out.write(proof_bytes)
    f.seek(0);f.write(payloads['.maintenance/active-work.json']);f.truncate();f.flush();os.fsync(f.fileno())
print(json.dumps({'releasedAt':released,'gateCompletedAt':gate['checkedAt'],'status':'RELEASED','changed':final_changed,'focused':focused,'tests':tests,'modules':modules,'http':finalhttp['checks'],'archive':str(archive)},ensure_ascii=False),flush=True)
