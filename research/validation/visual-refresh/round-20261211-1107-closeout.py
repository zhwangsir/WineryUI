from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.request import urlopen
from html.parser import HTMLParser
import json, hashlib, re, subprocess, time, fcntl, os, zipfile, copy
R=Path('/Volumes/NAS/WineryUI'); V=R/'research/validation/visual-refresh'; P='round-20261211-1107-'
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
SOURCE_SHA=execution('hash-green')['sourceSha']; TEST_SHA=execution('hash-green')['testSha']
for stage in ['hash-green','ai-generate','full-tests','production-build']:
    run=execution(stage)
    assert run['reactActWarnings']==0 and run['vueWarnings']==0 and run['sourceUnchanged'] and run['testUnchanged']
    assert run['sourceSha']==SOURCE_SHA and run['testSha']==TEST_SHA
red=load(V/(P+'hash-red-execution.json'))
assert red['exitCode']==1 and red['runtimeSourceBefore']==red['runtimeSourceAfter']=='e899226e6bd6025757a6704872f37574b428d57d4cb38a56b47c733540a7f32b'
assert red['testShaBefore']==red['testShaAfter']==TEST_SHA
assert '/docs.html#doc-tabs' in text('hash-red') and '1 failed | 13 skipped' in text('hash-red')
assert execution('ai-generate')['completedAt']<=execution('full-tests')['startedAt']
reg=text('full-tests'); green=text('hash-green'); built=text('production-build')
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
    data={'checkedAt':now(),'indexRevision':index['revision'],'checks':len(records),'canonicalSources':len(index['sources']),'directAssets':len(assets),'records':records,'scope':'仅原本地preview：三页HTML与直接资产、AI index/Vue契约/verification、全部规范源码镜像字节与类型；不含兼容alias/404专项，不是页面执行或外部部署。'}
    save(V/(P+suffix+'.json'),data,True); return data
pre=http('http-before-metadata')
regression={'command':'npm test -- --no-cache /Volumes/NAS/WineryUI/tests','files':files,'tests':tests,'exitCode':0,'durationSeconds':float(re.search(r'Duration\s+([0-9.]+)s',reg).group(1)),'wallDurationSeconds':execution('full-tests')['wallSeconds'],'log':logpath('full-tests.log'),'scope':'11:07本轮实际190项；只增强既有Vue hash用例，不新增数量，不是浏览器原生导航证明。'}
build={'command':'npm run build','modules':modules,'htmlEntries':13,'additionalStaticPublicHtml':1,'exitCode':0,'durationSeconds':float(re.search(r'built in ([0-9.]+)s',built).group(1)),'wallDurationSeconds':execution('production-build')['wallSeconds'],'log':logpath('production-build.log'),'note':'11:07实际本地运行源构建；后续验收元数据复建单列，不部署外部环境。'}
fix={'status':'bounded-hash-context-dom-verified-browser-blocked','runtimeFiles':[SOURCE],'testFiles':[TEST],'newTestsAdded':0,'red':{'failed':1,'skipped':13,'observed':'#%64oc-tabs已使doc-tabs真实获焦，但React框架href为/docs.html，未保留期望#doc-tabs上下文','log':logpath('hash-red.log'),'sourceUnchanged':True,'testUnchanged':True,'sourceSha':red['runtimeSourceBefore']},'green':{'files':1,'tests':focused,'exitCode':0,'log':logpath('hash-green.log'),'reactActWarnings':0,'vueWarnings':0},'sourceSha':SOURCE_SHA,'testSha':TEST_SHA,'reference':reference,'fullRegression':regression,'codeBuild':build,'implementation':'仅在onHashChange成功解码且knownAnchors命中时，用同一个已知ID同步activeHash；运行源一行，不改URL/history、catch或reveal。','verifiedScope':['编码组件深链初次挂载：目标焦点、当前目录标记、React/Vue框架href一致，地址编码原文保留','编码示例hashchange：恢复筛选、定位并保持所属组件上下文，地址不改','非法编码、未知编码锚点、空hash：保留查询、输入焦点、目录展开；无错误当前标记或旧上下文','随后普通hash仍可恢复筛选、关闭目录、聚焦并保留既有示例状态','原14项包含普通hash、搜索Escape标记保护、受控matchMedia目录边界与真实SFC/API/复制回归'],'limits':['仅证明真实createApp与程序化DOM导航通知模型，不是浏览器滚动、后退前进或地址栏操作证明','既有接受范围不变；不新增路由器、全局导航或组件，不宣称WCAG违规','原目录≤820/821仅受控matchMedia边界回归，非真实视口/像素通过','新版视觉、原生type=search默认行为、真实IME/键盘/读屏触控和跨平台仍未验证','未改React、原Escape处理器、CSS/tokens、核心组件接口或依赖；复制只读未见新反例，不计新修复']}
vpath=R/'docs/ai/verification.json'; verification=load(vpath)
assert 'historicalCodeEvidence1037' not in verification
verification['historicalCodeEvidence1037']={key:copy.deepcopy(verification[key]) for key in ['currentRegression','currentCodeBuild','publicationEvidence','metadataSynchronization']}
verification.update({'scope':'11:07仅修正Vue已接受编码深链的目标与目录/框架上下文分歧；只同步已知解码ID，不改URL/history或接受范围；新版视觉仍阻塞。','currentRegression':regression,'currentCodeBuild':build,'boundedVueHashMaintenance1107':fix})
verification['currentAiDirectedRegression']['log']=logpath('full-tests.log'); verification['currentAiDirectedRegression']['note']='16项属于本轮实际190项，不相加；未做新的AI生成实验。'
verification['deviceEvidence']['currentBuild']['continuations'].append({'round':'2026-12-11 11:07','status':'blocked-before-page-observation','attempts':1,'returnedObservations':0,'screenshots':[],'resyncAttempted':False,'record':logpath('main-browser-blocker.json'),'note':'11:09:45 HKT校时，原因未知，无新恢复依据；MCP独立停步骤2，未启动或旁路。'})
verification['publicationEvidence']={'record':logpath('http-before-metadata.json'),'checks':pre['checks'],'note':'仅原本地preview运行源构建后字节/类型检查；元数据复建与最终HTTP另列1107证据，非页面执行或外部部署。'}
verification['metadataSynchronization']={'updatedAt':now(),'phase':'11:07 Vue decoded known-hash context consistency','record':logpath('result.json'),'priorRecord':logpath('before-docs__ai__verification.json.snapshot')}
save(vpath,verification)
for stage,args in [('metadata-build',['npm','run','build']),('check-ai',['npm','run','check:ai'])]:
    started=now(); t=time.monotonic()
    with (V/(P+stage+'.log')).open('x') as log: done=subprocess.run(args,cwd=R,stdout=log,stderr=subprocess.STDOUT,timeout=150)
    data={'stage':stage,'startedAt':started,'completedAt':now(),'command':args,'exitCode':done.returncode,'wallSeconds':round(time.monotonic()-t,2)}
    save(V/(P+stage+'-execution.json'),data,True); print(json.dumps(data),flush=True); assert done.returncode==0,data
finalhttp=http('production-http')
# All gates run before success records, lease release and delivery.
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
assert control['status']=='ACTIVE' and control['owner']=='vue-hash-context-fix'
gate={'checkedAt':now(),'checksCompletedBeforeSuccessAndRelease':True,'sourceFingerprintCount':len(actual),'observedChangesBeforeRelease':changed,'allowedChanges':sorted(allowed),'unexpectedChanges':[],'historicalFrozenFilesMatched':len(frozen),'currentRoundFrozenFilesMatched':len(round_frozen),'diffCheckExit':0,'historicalPublicationsRemainsArray':True,'runtimeAndTestShaMatched':True,'apiContractOnlySourceHashChanged':True,'aiGeneratedBeforeFullTests':True,'processMetadata':processes}
save(V/(P+'pre-release-gate.json'),gate,True)
released=now(); summary=load(R/'research/validation/results.json'); summary['historicalCodeEvidence1037Snapshot']=logpath('before-research__validation__results.json.snapshot')
summary.update({'updatedAt':released,'status':'bounded-vue-hash-context-verified-browser-blocked','scope':verification['scope'],'tests':regression,'build':{**build,'metadataPublication':execution('metadata-build')},'deviceEvidence':verification['deviceEvidence'],'integrity':'visual-refresh/'+P+'fingerprints.json','boundedVueHashMaintenance1107':fix,'metadataSynchronization':verification['metadataSynchronization'],'aiDirectedRegression':verification['currentAiDirectedRegression']})
summary['preview']={'mode':'retained-local-production-preview','url':'http://127.0.0.1:5199/','restarted':False,'httpChecksPassed':finalhttp['checks'],'canonicalTextSources':finalhttp['canonicalSources'],'entryAssetChecksPassed':finalhttp['directAssets'],'evidence':'visual-refresh/'+P+'production-http.json','indexRevision':finalhttp['indexRevision'],'note':'11:07限定本地HTTP实跑；不重复计算历史证据，不部署外部环境。'}
summary['handoff']={'status':'RELEASED','releasedAt':released,'owner':'vue-hash-context-fix','next':'本轮结束；新版视觉、浏览器原生导航、type=search默认行为及真实IME等仍待现场。'}
result={'releasedAt':released,'trigger':TRIGGER,'scheduledRound':'2026-12-11 11:07','status':'bounded-vue-hash-context-verified-browser-blocked','occupation':'RELEASED','engineering':fix,'metadataPublication':execution('metadata-build'),'checkAi':execution('check-ai'),'http':{key:finalhttp[key] for key in ['indexRevision','checks','canonicalSources','directAssets','scope']},'preReleaseGate':logpath('pre-release-gate.json'),'gateCompletedAt':gate['checkedAt'],'browserRecord':logpath('main-browser-blocker.json'),'mainBaseline':logpath('main-baseline.json'),'copyReadonlyExclusion':logpath('copy-readonly-exclusion.json'),'mcp':'独立停步骤2，未启动；不是本轮绑定失败根因结论','runtimeSourceChanges':[SOURCE],'testChanges':[TEST],'dependenciesChanged':False,'externalDeployment':False,'visualValidated':False,'fingerprints':logpath('fingerprints.json')}
old=(R/'PROGRESS.md').read_text(); marker='## 上轮交接与历史（以下非当前占用）'; history=old[old.index(marker):]
progress=f'''# 当前交接：11:07 Vue编码深链上下文修正已收口，RELEASED（{released}）

只在已有成功解码且knownAnchors命中时同步activeHash，运行源增加一行。原URL/history、异常catch、未知ID守卫及reveal保持，不重做Escape/复制/404，不动React、核心接口、CSS/tokens或依赖。

- 真实DOM RED：编码#%64oc-tabs目标已获焦，但React框架href仍为/docs.html，丢失#doc-tabs上下文；1失败13跳过，源/测试SHA前后不变。
- 既有用例增强后14项GREEN、本轮20文件190项全量通过；先同步AI索引再全量，未增加用例数量。编码组件初始装载与示例hashchange、原地址保留、异常/未知/空hash无操作及普通hash恢复均按DOM边界验证，旧示例状态和Escape断言保留。
- 本轮651模块本地构建、元数据复建、check:ai及{finalhttp['checks']}项限定HTTP通过，包含{finalhttp['canonicalSources']}份规范源码镜像。原5199未重启，无外部部署。
- 11:09:45 HKT Main唯一观察在输出/页面/进度前绑定超时；无导航/重载/截图/resync，原因未知。MCP独立停步骤2、未启动。DOM导航模型不等于浏览器滚动/历史导航、视觉或跨平台通过；type=search默认行为、真实IME等仍缺现场。≤820/821仍仅受控matchMedia回归。
- 成功result/RELEASED前，8项白名单、{len(frozen)}份历史和{len(round_frozen)}份本轮冻结SHA、源/测试绑定、历史数组、契约仅来源SHA、diff与原进程门禁均通过。

本轮Main实读参考：https://developer.mozilla.org/en-US/docs/Web/API/Location/hash 、https://developer.mozilla.org/en-US/docs/Web/API/URL/hash 、https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent 。只支持解码/异常边界，不替代本项目运行证据。

本轮记录前缀`research/validation/visual-refresh/{P}`。1037及更早成果不重发。本轮由定时任务“{TRIGGER}”触发，11:37前交还。

'''+history
control.update({'status':'RELEASED','updatedAt':released,'releasedAt':released,'releaseReason':'11:07已接受编码深链上下文真实RED后一行修正，14/190回归、本地来源同步和释放前门禁通过；视觉仍阻塞','currentGoal':'本轮已结束；新版页面真实环境仍待验证','sourceWritesAllowed':False,'testsAllowed':False,'buildsAllowed':False,'dependencyChangesAllowed':False,'latestEvidence':logpath('result.json'),'nextRequiredAction':'等待新现场条件或明确新反例；不重跑本轮，不扩大导航接受范围。'})
control['completedScopes'].append('11:07：Vue已接受编码深链上下文一致性，14/190回归与本地来源同步，释放前门禁通过')
control['preview']['indexRevision']=finalhttp['indexRevision']; control['preview']['verifiedEvidence']=[logpath('full-tests.log'),logpath('metadata-build.log'),logpath('production-http.json')]; control['preview']['evidenceScope']='11:07 decoded known-hash DOM context; actual browser navigation and visual still blocked'
payloads={'research/validation/results.json':encoded(summary),'PROGRESS.md':progress.encode(),'.maintenance/active-work.json':encoded(control)}
final_hashes={p:digest(payloads[p]) if p in payloads else actual[p] for p in actual}
final_changed=[p for p,h in final_hashes.items() if h!=baseline_hashes[p]]; assert set(final_changed)<=allowed
result_bytes=encoded(result)
evidence_files={p.name:sha(p) for p in sorted(V.glob(P+'*')) if p.is_file()}; evidence_files[P+'result.json']=digest(result_bytes)
proof={'capturedAt':released,'sourceFiles':final_hashes,'indexRevision':finalhttp['indexRevision'],'changedAgainstPreviousRelease':final_changed,'runtimeChanges':[SOURCE],'preReleaseGate':logpath('pre-release-gate.json'),'historicalFrozenFilesMatched':len(frozen),'currentRoundFrozenFilesMatched':len(round_frozen),'evidenceFiles':evidence_files}
proof_bytes=encoded(proof); archive=V/(P+'vue-hash-context-update.zip')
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
    assert all(sha(V/p)==h for p,h in frozen.items()),'Historical evidence changed during preparation'
    assert all(sha(V/p)==h for p,h in round_frozen.items()),'Current round evidence changed during preparation'
    for rel,raw in payloads.items():
        if rel!='.maintenance/active-work.json': (R/rel).write_bytes(raw)
    with (V/(P+'result.json')).open('xb') as out: out.write(result_bytes)
    with (V/(P+'fingerprints.json')).open('xb') as out: out.write(proof_bytes)
    f.seek(0); f.write(payloads['.maintenance/active-work.json']); f.truncate(); f.flush(); os.fsync(f.fileno())
print(json.dumps({'releasedAt':released,'gateCompletedAt':gate['checkedAt'],'status':'RELEASED','changed':final_changed,'focused':focused,'tests':tests,'modules':modules,'http':finalhttp['checks'],'archive':str(archive)},ensure_ascii=False),flush=True)
