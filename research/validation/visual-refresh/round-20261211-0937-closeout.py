from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.request import urlopen
from html.parser import HTMLParser
import json, hashlib, re, subprocess, time, fcntl, os, zipfile, copy
R=Path('/Volumes/NAS/WineryUI'); V=R/'research/validation/visual-refresh'; P='round-20261211-0937-'
SOURCE='showcase/src/vue/App.vue'; SOURCE_SHA='d120a895f9aabf62b3dbfb2724b958a38496f5bdf741116ab5ecf0867cfce0d8'
TEST='tests/vue-docs.test.js'; TEST_SHA='882d09440c99fe62b1181308d44aafdbc9cb7a90ee6db86387a9383c8341a376'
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
for stage in ['directory-green','full-tests','production-build']: execution(stage)
red=load(V/(P+'directory-red-execution.json'))
assert red['exitCode']==1 and red['runtimeSourceBefore']==red['runtimeSourceAfter']
assert 'aria-expanded="true"' in text('directory-red') and '1 failed | 13 skipped' in text('directory-red')
reg=text('full-tests'); green=text('directory-green'); built=text('production-build')
files=int(re.search(r'Test Files\s+(\d+) passed',reg).group(1)); tests=int(re.search(r'Tests\s+(\d+) passed',reg).group(1))
focused=int(re.search(r'Tests\s+(\d+) passed',green).group(1)); modules=int(re.search(r'(\d+) modules transformed',built).group(1))
assert (files,tests,focused,modules)==(20,190,14,651)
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
    for url,rel in [('/ai/index.json','docs/ai/index.json'),('/ai/contracts/vue-core.json','docs/ai/contracts/vue-core.json'),('/ai/verification.json','docs/ai/verification.json')]: check(url,R/rel,'application/json')
    index=load(R/'docs/ai/index.json')
    for item in index['sources']:
        assert sha(R/item['path'])==item['sha256'],item['path']; check(item['url'],R/item['path'],'text/plain')
    data={'checkedAt':now(),'indexRevision':index['revision'],'checks':len(records),'canonicalSources':len(index['sources']),'directAssets':len(assets),'records':records,'scope':'三页HTML与直接资产、AI index/Vue契约/verification、全部规范源码镜像字节与类型；不含兼容alias/404专项，不是页面执行。'}
    save(V/(P+suffix+'.json'),data,True); return data
pre=http('http-before-metadata')
regression={'command':'npm test -- --no-cache /Volumes/NAS/WineryUI/tests','files':files,'tests':tests,'exitCode':0,'durationSeconds':float(re.search(r'Duration\s+([0-9.]+)s',reg).group(1)),'wallDurationSeconds':execution('full-tests')['wallSeconds'],'log':logpath('full-tests.log'),'scope':'09:37本轮实际重跑190项；增强既有Vue目录用例，不新增用例数量，不是原生浏览器证明。'}
build={'command':'npm run build','modules':modules,'htmlEntries':13,'additionalStaticPublicHtml':1,'exitCode':0,'durationSeconds':float(re.search(r'built in ([0-9.]+)s',built).group(1)),'wallDurationSeconds':execution('production-build')['wallSeconds'],'log':logpath('production-build.log'),'note':'09:37实际运行源构建；后续只验收元数据复建，单列证据。'}
fix={'status':'bounded-dom-verified-browser-blocked','runtimeFiles':[SOURCE],'testFiles':[TEST],'newTestsAdded':0,'red':{'failed':1,'skipped':13,'observed':'Escape后aria-expanded仍true','log':logpath('directory-red.log'),'sourceUnchanged':True},'green':{'files':1,'tests':focused,'exitCode':0,'log':logpath('directory-green.log')},'sourceSha':SOURCE_SHA,'testSha':TEST_SHA,'reference':reference,'fullRegression':regression,'codeBuild':build,'verifiedScope':['受控matchMedia在820px条件，展开目录内链接Escape关闭并还焦','同一路径转821px后不折叠/不抢焦','已关闭目录不消费Escape','目录外搜索Escape仍独立清空还焦','原hash导航、关闭与目标焦点保留'],'limits':['matchMedia是受控边界，不是真实视口/像素验收','程序化KeyboardEvent不证明原生键盘、读屏或触控','保留nav/a，不新增menu角色、箭头/Home/End或全局Escape，不据此断言WCAG1.4.13违规']}
vpath=R/'docs/ai/verification.json'; verification=load(vpath)
assert 'historicalCodeEvidence0907' not in verification
verification['historicalCodeEvidence0907']={key:copy.deepcopy(verification[key]) for key in ['currentRegression','currentCodeBuild','publicationEvidence','metadataSynchronization']}
verification.update({'scope':'09:37仅Vue文档折叠目录的Escape关闭/还焦；宽屏和目录外不抢焦，保留正常hash导航；新版视觉仍阻塞。','currentRegression':regression,'currentCodeBuild':build,'boundedDirectoryMaintenance0937':fix})
verification['currentAiDirectedRegression']['log']=logpath('full-tests.log'); verification['currentAiDirectedRegression']['note']='16项属于本轮实际190项，不相加；未做新的AI生成实验。'
verification['deviceEvidence']['currentBuild']['continuations'].append({'round':'2026-12-11 09:37','status':'blocked-before-page-observation','attempts':1,'returnedObservations':0,'screenshots':[],'resyncAttempted':False,'record':logpath('main-browser-blocker.json'),'note':'09:43:52 HKT校时，根因未知；MCP独立停步骤2，未重试。'})
verification['publicationEvidence']={'record':logpath('http-before-metadata.json'),'checks':pre['checks'],'note':'运行源构建后字节/类型检查；后续元数据复建与最终HTTP另列独立0937证据，非页面执行。'}
verification['metadataSynchronization']={'updatedAt':now(),'phase':'09:37 Vue directory Escape repair','record':logpath('result.json'),'priorRecord':logpath('before-docs__ai__verification.json.snapshot')}
save(vpath,verification)
for stage,args in [('metadata-build',['npm','run','build']),('check-ai',['npm','run','check:ai'])]:
    started=now(); t=time.monotonic()
    with (V/(P+stage+'.log')).open('x') as log: done=subprocess.run(args,cwd=R,stdout=log,stderr=subprocess.STDOUT,timeout=150)
    data={'stage':stage,'startedAt':started,'completedAt':now(),'command':args,'exitCode':done.returncode,'wallSeconds':round(time.monotonic()-t,2)}
    save(V/(P+stage+'-execution.json'),data,True); print(json.dumps(data),flush=True); assert done.returncode==0,data
finalhttp=http('production-http')
# ALL integrity/release gates below precede success result, release records and archive delivery.
baseline=load(V/'round-20261211-0907-fingerprints.json'); actual={p:sha(R/p) for p in baseline['sourceFiles']}
allowed={'PROGRESS.md','.maintenance/active-work.json',SOURCE,TEST,'docs/ai/contracts/vue-core.json','docs/ai/index.json','docs/ai/verification.json','research/validation/results.json'}
changed=[p for p,h in actual.items() if h!=baseline['sourceFiles'][p]]; assert set(changed)<=allowed,changed
frozen=load(V/(P+'frozen-evidence-baseline.json'))['protectedFiles']
assert all(sha(V/p)==h for p,h in frozen.items()),'Frozen evidence changed'
assert sha(R/SOURCE)==SOURCE_SHA and sha(R/TEST)==TEST_SHA
assert isinstance(load(R/'research/validation/results.json')['historicalPublications'],list)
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
assert control['status']=='ACTIVE' and control['owner']=='vue-directory-escape-fix'
gate={'checkedAt':now(),'checksCompletedBeforeSuccessAndRelease':True,'sourceFingerprintCount':len(actual),'observedChangesBeforeRelease':changed,'allowedChanges':sorted(allowed),'unexpectedChanges':[],'frozenFilesMatched':len(frozen),'diffCheckExit':0,'historicalPublicationsRemainsArray':True,'runtimeAndTestShaMatched':True,'processMetadata':processes}
save(V/(P+'pre-release-gate.json'),gate,True)
released=now(); summary=load(R/'research/validation/results.json'); summary['historicalCodeEvidence0907Snapshot']=logpath('before-research__validation__results.json.snapshot')
summary.update({'updatedAt':released,'status':'bounded-vue-directory-escape-verified-browser-blocked','scope':verification['scope'],'tests':regression,'build':{**build,'metadataPublication':execution('metadata-build')},'deviceEvidence':verification['deviceEvidence'],'integrity':'visual-refresh/'+P+'fingerprints.json','boundedDirectoryMaintenance0937':fix,'metadataSynchronization':verification['metadataSynchronization'],'aiDirectedRegression':verification['currentAiDirectedRegression']})
summary['preview']={'mode':'retained-local-production-preview','url':'http://127.0.0.1:5199/','restarted':False,'httpChecksPassed':finalhttp['checks'],'canonicalTextSources':finalhttp['canonicalSources'],'entryAssetChecksPassed':finalhttp['directAssets'],'evidence':'visual-refresh/'+P+'production-http.json','indexRevision':finalhttp['indexRevision'],'note':'09:37限定HTTP实跑；不重复计算旧491或0907证据。'}
summary['handoff']={'status':'RELEASED','releasedAt':released,'owner':'vue-directory-escape-fix','next':'本轮结束；新版视觉、原生键盘/读屏触控仍待真实观察。'}
result={'releasedAt':released,'trigger':TRIGGER,'scheduledRound':'2026-12-11 09:37','status':'bounded-vue-directory-escape-verified-browser-blocked','occupation':'RELEASED','engineering':fix,'metadataPublication':execution('metadata-build'),'checkAi':execution('check-ai'),'http':{key:finalhttp[key] for key in ['indexRevision','checks','canonicalSources','directAssets','scope']},'preReleaseGate':logpath('pre-release-gate.json'),'gateCompletedAt':gate['checkedAt'],'browserRecord':logpath('main-browser-blocker.json'),'mainBaseline':logpath('main-baseline.json'),'mcp':'独立停步骤2，未重试；不是本轮绑定失败根因结论','runtimeSourceChanges':[SOURCE],'testChanges':[TEST],'dependenciesChanged':False,'visualValidated':False,'fingerprints':logpath('fingerprints.json')}
old=(R/'PROGRESS.md').read_text(); marker='## 上轮交接与历史（以下非当前占用）'; history=old[old.index(marker):]
progress=f'''# 当前交接：09:37 Vue目录Escape小项已收口，RELEASED（{released}）

仅Vue文档折叠目录：事件限制在目录aside内，展开且受控媒体条件≤820时Escape关闭并还焦原控制按钮；宽屏不抢焦，目录外搜索Escape与正常hash导航保持。保留原生nav/a，不改CSS、tokens、核心接口或依赖，不新增可选按键/全局导航逻辑。

- 真实DOM RED：展开后聚焦链接并派发Escape，aria-expanded仍true；1失败13跳过，源SHA前后不变。同断言GREEN：Vue单文件14项；本轮全量20文件190项通过，均为实际重跑，增强原用例未增加数量。
- 820/821是受控matchMedia边界测试，不是真实视口或像素通过；程序化KeyboardEvent不替代原生键盘、读屏或触控。本轮未声明WCAG1.4.13违规或完整可访问性通过。
- 实际651模块/13编译入口＋静态404构建、元数据复建、check:ai通过；最终限定HTTP {finalhttp['checks']}项，含{finalhttp['canonicalSources']}规范源码镜像。Vue App唯一来源SHA已绑定，React清空还焦和旧冻结证据保留。
- Main唯一观察在任何输出/页面前绑定超时，09:43:52 HKT校时；无导航/重载/截图/resync，根因未知。MCP独立停步骤2，不重试、不归因或另建控制链。
- 在成功result和RELEASED写入之前已完成变更白名单、冻结证据SHA、历史数组形状、diff check和原仓进程门禁；见`{P}pre-release-gate.json`。

参考为Main本轮完整实读：https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ 。记录为`research/validation/visual-refresh/{P}result.json`、`{P}production-http.json`与`{P}fingerprints.json`。原5199服务不重启，不重发0907包。本轮由定时任务“{TRIGGER}”触发，10:07前交还。

'''+history
control.update({'status':'RELEASED','updatedAt':released,'releasedAt':released,'releaseReason':'09:37 Vue窄屏目录Escape真实RED后最小修复，14/190回归、构建/公开同步及释放前门禁通过，视觉仍阻塞','currentGoal':'本轮已结束；新版页面真实环境仍待验证','sourceWritesAllowed':False,'buildsAllowed':False,'dependencyChangesAllowed':False,'latestEvidence':logpath('result.json'),'nextRequiredAction':'等待新的可观察条件或明确新反例；不重跑本轮，不扩大其他导航。'})
control['completedScopes'].append('09:37：Vue目录Escape在受控820/821边界验证，14/190回归与公开同步；释放前完整性门禁通过')
control['preview']['indexRevision']=finalhttp['indexRevision']; control['preview']['verifiedEvidence']=[logpath('full-tests.log'),logpath('metadata-build.log'),logpath('production-http.json')]; control['preview']['evidenceScope']='09:37 Vue directory DOM/source evidence; current visual still blocked'
payloads={'research/validation/results.json':encoded(summary),'PROGRESS.md':progress.encode(),'.maintenance/active-work.json':encoded(control)}
final_hashes={p:digest(payloads[p]) if p in payloads else actual[p] for p in actual}
final_changed=[p for p,h in final_hashes.items() if h!=baseline['sourceFiles'][p]]; assert set(final_changed)<=allowed
result_bytes=encoded(result)
evidence_files={p.name:sha(p) for p in sorted(V.glob(P+'*')) if p.is_file()}; evidence_files[P+'result.json']=digest(result_bytes)
proof={'capturedAt':released,'sourceFiles':final_hashes,'indexRevision':finalhttp['indexRevision'],'changedAgainstPreviousRelease':final_changed,'runtimeChanges':[SOURCE],'preReleaseGate':logpath('pre-release-gate.json'),'frozenFilesMatched':len(frozen),'evidenceFiles':evidence_files}
proof_bytes=encoded(proof); archive=V/(P+'vue-directory-update.zip')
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
