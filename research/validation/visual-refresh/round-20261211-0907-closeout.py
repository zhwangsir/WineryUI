from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from urllib.request import urlopen
from html.parser import HTMLParser
import json, hashlib, re, subprocess, time, fcntl, os, zipfile, copy
R=Path('/Volumes/NAS/WineryUI'); V=R/'research/validation/visual-refresh'; P='round-20261211-0907-'
def now(): return datetime.now(ZoneInfo('Asia/Hong_Kong')).isoformat(timespec='seconds')
def load(p): return json.loads(p.read_text())
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def save(p,d,exclusive=False):
    with p.open('x' if exclusive else 'w',encoding='utf8') as f: json.dump(d,f,ensure_ascii=False,indent=2); f.write('\n')
def clean(name): return re.sub(r'\x1b\[[0-9;]*m','',(V/(P+name+'.log')).read_text())
def evidence(name):
    d=load(V/(P+name+'-execution.json')); assert d['exitCode']==0,(name,d); return d
def logpath(name): return 'research/validation/visual-refresh/'+P+name
for stage in ['focus-green','full-tests','production-build']: evidence(stage)
red=load(V/(P+'focus-red-execution.json')); assert red['exitCode']==1 and red['runtimeSourceBefore']==red['runtimeSourceAfter']
assert 'Received element with focus:' in clean('focus-red') and '<body>' in clean('focus-red')
reg=clean('full-tests'); directed=clean('focus-green'); buildlog=clean('production-build')
tests=int(re.search(r'Tests\s+(\d+) passed',reg).group(1)); files=int(re.search(r'Test Files\s+(\d+) passed',reg).group(1)); modules=int(re.search(r'(\d+) modules transformed',buildlog).group(1)); focused=int(re.search(r'Tests\s+(\d+) passed',directed).group(1)); assert (tests,files,modules,focused)==(190,20,651,11)
# Correct the authority's reading scope, without changing its finding.
leasepath=V/(P+'engineering-lease.json'); lease=load(leasepath); lease['reference']['readBy']='Main定向读取Persistence of focus相关段落，非整页完整实读'; save(leasepath,lease)
class Assets(HTMLParser):
    def __init__(self): super().__init__(); self.urls=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);u=a.get('src') if tag=='script' else a.get('href') if tag=='link' and a.get('rel') in ['stylesheet','modulepreload'] else None
        if u and u.startswith('/assets/'):self.urls.add(u)
def http(suffix):
    records=[]
    def check(route,path,kind=None):
        with urlopen('http://127.0.0.1:5199'+route,timeout=15) as response: body=response.read(); code=response.status; mime=response.headers.get('Content-Type','')
        assert code==200 and body==path.read_bytes(),route
        if kind: assert kind in mime,(route,mime)
        records.append({'route':route,'status':code,'bytes':len(body),'sha256':hashlib.sha256(body).hexdigest(),'contentType':mime,'matches':str(path.relative_to(R))});return body
    assets=set()
    for route,file in [('/','index.html'),('/docs.html','docs.html'),('/vue.html','vue.html')]:
        parser=Assets();parser.feed(check(route,R/'showcase/dist'/file,'text/html').decode());assets.update(parser.urls)
    for u in sorted(assets): check(u,R/'showcase/dist'/u.lstrip('/'))
    for u,rel in [('/ai/index.json','docs/ai/index.json'),('/ai/contracts/react-core.json','docs/ai/contracts/react-core.json'),('/ai/verification.json','docs/ai/verification.json')]:check(u,R/rel,'application/json')
    index=load(R/'docs/ai/index.json')
    for s in index['sources']:
        assert sha(R/s['path'])==s['sha256'],s['path'];check(s['url'],R/s['path'],'text/plain')
    d={'checkedAt':now(),'indexRevision':index['revision'],'checks':len(records),'canonicalSources':len(index['sources']),'directAssets':len(assets),'records':records,'scope':'三页HTML与直接资产、AI index/React契约/verification及全部规范源码镜像字节与类型；不包含本轮未重跑的兼容alias/404专项，不是页面执行。'}
    save(V/(P+suffix+'.json'),d,True);return d
pre=http('http-before-metadata')
regression={'command':'npm test -- --no-cache /Volumes/NAS/WineryUI/tests','files':files,'tests':tests,'exitCode':0,'durationSeconds':float(re.search(r'Duration\s+([0-9.]+)s',reg).group(1)),'wallDurationSeconds':evidence('full-tests')['wallSeconds'],'log':logpath('full-tests.log'),'scope':'09:07实际重跑；同一190项，增强既有搜索恢复用例的焦点断言，不新增用例数量；非浏览器证明'}
build={'command':'npm run build','modules':modules,'htmlEntries':13,'additionalStaticPublicHtml':1,'exitCode':0,'durationSeconds':float(re.search(r'built in ([0-9.]+)s',buildlog).group(1)),'wallDurationSeconds':evidence('production-build')['wallSeconds'],'log':logpath('production-build.log'),'note':'09:07实际运行源构建；后续仅验收元数据复建，另列日志。'}
fix={'status':'dom-regression-verified-browser-blocked','runtimeFiles':['showcase/src/Docs.jsx'],'testFiles':['tests/core-docs.test.jsx'],'newTestsAdded':0,'red':{'log':logpath('focus-red.log'),'failed':1,'skipped':10,'observedFocus':'body','sourceUnchanged':True},'green':{'log':logpath('focus-green.log'),'files':1,'tests':focused,'exitCode':0},'sourceSha':sha(R/'showcase/src/Docs.jsx'),'fullRegression':regression,'codeBuild':build,'reference':lease['reference'],'scope':'聚焦清空按钮再click，删除按钮时通过既有输入ref还焦。不是原生Enter/Space、真实浏览器或读屏证明；未新增Escape或修改TextField接口。'}
vpath=R/'docs/ai/verification.json'; verification=load(vpath)
verification['historicalCodeEvidence0737']={k:copy.deepcopy(verification[k]) for k in ['currentRegression','currentCodeBuild','publicationEvidence','metadataSynchronization']}
verification.update({'scope':'09:07仅修复React目录清空按钮卸载后的焦点丢失；保留自研tokens、接口与既有目录，视觉仍阻塞。','currentRegression':regression,'currentCodeBuild':build,'boundedFocusMaintenance0907':fix})
verification['currentAiDirectedRegression']['log']=logpath('full-tests.log'); verification['currentAiDirectedRegression']['note']='16项属于本轮实跑190项，不相加；未新增AI生成实验。'
verification['deviceEvidence']['currentBuild']['continuations'].append({'round':'2026-12-11 09:07','status':'blocked-before-page-observation','attempts':1,'returnedObservations':0,'screenshots':[],'resyncAttempted':False,'record':logpath('main-browser-blocker.json'),'note':'根因未知；MCP独立停步骤2，不与页面绑定问题混同。'})
verification['publicationEvidence']={'record':logpath('http-before-metadata.json'),'checks':pre['checks'],'note':'本轮运行源构建后的字节/类型核对；随后仅验收元数据复建，最终HTTP另列独立0907记录。不是页面执行。'}
verification['metadataSynchronization']={'updatedAt':now(),'phase':'09:07 React document clear-focus repair','record':logpath('result.json'),'priorRecord':logpath('before-docs__ai__verification.json.snapshot')}
save(vpath,verification)
# The only second build publishes verification metadata. No runtime source changes here.
for name,args in [('metadata-build',['npm','run','build']),('check-ai',['npm','run','check:ai'])]:
    start=now();t=time.monotonic()
    with (V/(P+name+'.log')).open('x') as f:done=subprocess.run(args,cwd=R,stdout=f,stderr=subprocess.STDOUT,timeout=140)
    d={'stage':name,'startedAt':start,'completedAt':now(),'command':args,'exitCode':done.returncode,'wallSeconds':round(time.monotonic()-t,2)};save(V/(P+name+'-execution.json'),d,True);print(json.dumps(d),flush=True);assert done.returncode==0,d
finalhttp=http('production-http'); resultspath=R/'research/validation/results.json'; summary=load(resultspath)
summary['historicalCodeEvidence0737Snapshot']=logpath('before-research__validation__results.json.snapshot')
summary.update({'updatedAt':now(),'status':'bounded-clear-focus-verified-browser-blocked','scope':verification['scope'],'tests':regression,'build':{**build,'metadataPublication':evidence('metadata-build')},'deviceEvidence':verification['deviceEvidence'],'integrity':'visual-refresh/'+P+'fingerprints.json','boundedFocusMaintenance0907':fix,'metadataSynchronization':verification['metadataSynchronization']})
summary['aiDirectedRegression']=verification['currentAiDirectedRegression'];summary['preview']={'mode':'retained-local-production-preview','url':'http://127.0.0.1:5199/','restarted':False,'httpChecksPassed':finalhttp['checks'],'canonicalTextSources':finalhttp['canonicalSources'],'entryAssetChecksPassed':finalhttp['directAssets'],'evidence':'visual-refresh/'+P+'production-http.json','indexRevision':finalhttp['indexRevision'],'note':'09:07限定HTTP核对；不重复宣称旧491项。'}
released=now();summary['handoff']={'status':'RELEASED','releasedAt':released,'owner':'react-docs-clear-focus-fix','next':'新版视觉仍阻塞；本轮停止，其他未验行为不因DOM修复升级。'};save(resultspath,summary)
result={'releasedAt':released,'trigger':'同一定时任务09:07轮','status':'bounded-clear-focus-verified-browser-blocked','occupation':'RELEASED','engineering':fix,'metadataPublication':evidence('metadata-build'),'checkAi':evidence('check-ai'),'http':{k:finalhttp[k] for k in ['indexRevision','checks','canonicalSources','directAssets','scope']},'browserRecord':logpath('main-browser-blocker.json'),'mainBaseline':logpath('main-baseline.json'),'mcp':'独立停步骤2，未重试；不是页面绑定根因','runtimeSourceChanges':['showcase/src/Docs.jsx'],'testChanges':['tests/core-docs.test.jsx'],'dependenciesChanged':False,'visualValidated':False,'remaining':['新页面像素/尺寸/主题/reduce与真实浏览器焦点','原生Enter/Space、读屏与移动触控','其他目录Escape和全站导航未扩大审查'],'fingerprints':logpath('fingerprints.json')}
save(V/(P+'result.json'),result,True)
p=R/'PROGRESS.md';old=p.read_text();marker='## 上轮交接与历史（以下非当前占用）';history=old[old.index(marker):]
p.write_text(f'''# 当前交接：09:07清空焦点小项已收口，RELEASED（{released}）

由同一定时任务触发。仅修复React文档目录清空按钮卸载后焦点丢到body：既有TextField的React19 ref透传到真实input，Docs用输入ref在清空时还焦；未改TextField接口、CSS、tokens或依赖，未新增Escape功能或测试数量。

- 真实DOM RED：先focus清空按钮再click，期望input而实际body；1失败10跳过，运行源前后SHA不变。同一断言GREEN：单文件11项通过；本轮真实全量20文件190项通过（数量未增加），不是沿用历史通过。
- 实际构建651模块、13编译入口＋静态404；仅Docs来源SHA更新，公开index和源码镜像已同步。最终metadata复建与check:ai exit0；限定HTTP {finalhttp['checks']}项：三页/直接资产/公开入口与{finalhttp['canonicalSources']}规范来源，字节匹配。没有把旧491项当本轮新增。
- Main唯一观察在输出/页面前绑定超时，09:17:42 HKT校时；无导航、重载、截图或resync。根因未知。MCP独立停止步骤2，不与binding问题混同，未重试安装或另建控制链。
- 依据为Main定向读取APG Persistence of focus段落：https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ 。DOM focus→click不是原生Enter/Space、真实浏览器、读屏或移动触控证明；新版视觉矩阵仍缺。

本轮在09:37前交还，无运行中的测试/构建。记录：`research/validation/visual-refresh/{P}result.json`、`{P}production-http.json`及`{P}fingerprints.json`；旧冻结证据不覆盖。未扩展404/alias/reset/复制/CATALOG/inert/Glass或其他目录导航。

'''+history)
p=R/'.maintenance/active-work.json'
with p.open('r+',encoding='utf8') as f:
    fcntl.flock(f,fcntl.LOCK_EX);d=json.load(f);assert d['owner']=='react-docs-clear-focus-fix' and d['status']=='ACTIVE';d.update({'status':'RELEASED','updatedAt':released,'releasedAt':released,'releaseReason':'09:07真实焦点RED后仅最小还焦修复；GREEN/全量/构建/公开同步通过，浏览器仍阻塞','currentGoal':'新版视觉待真实观察，本轮已停止并交还','sourceWritesAllowed':False,'buildsAllowed':False,'dependencyChangesAllowed':False,'latestEvidence':logpath('result.json'),'nextRequiredAction':'无新的观察条件不重复恢复；其他缺口不扩大本轮。'});d['completedScopes'].append('09:07：React目录清空焦点真实RED/GREEN，原190项重跑与来源同步；视觉仍阻塞');d['preview']['indexRevision']=finalhttp['indexRevision'];d['preview']['verifiedEvidence']=[logpath('full-tests.log'),logpath('metadata-build.log'),logpath('production-http.json')];d['preview']['evidenceScope']='09:07 clear-focus code/DOM/source evidence; browser blocked';f.seek(0);json.dump(d,f,ensure_ascii=False,indent=2);f.write('\n');f.truncate();f.flush();os.fsync(f.fileno())
baseline=load(V/'round-20261211-0837-fingerprints.json');hashes={p:sha(R/p) for p in baseline['sourceFiles']};changed=[p for p,h in hashes.items() if h!=baseline['sourceFiles'][p]]
allowed={'PROGRESS.md','.maintenance/active-work.json','showcase/src/Docs.jsx','tests/core-docs.test.jsx','docs/ai/contracts/react-core.json','docs/ai/index.json','docs/ai/verification.json','research/validation/results.json'};assert set(changed)<=allowed,changed
assert sha(V/'wineryui-product-studio-update.zip')=='7216008b79927c5f145f710c5f8e00324af9a968a26774881ec6152426b96966'
proof={'capturedAt':now(),'sourceFiles':hashes,'indexRevision':finalhttp['indexRevision'],'changedAgainstPreviousRelease':changed,'runtimeChanges':['showcase/src/Docs.jsx'],'oldFrozenPackageUnchanged':True,'evidenceFiles':{p.name:sha(p) for p in sorted(V.glob(P+'*')) if p.is_file()}}
save(V/(P+'fingerprints.json'),proof,True)
archive=V/(P+'clear-focus-update.zip'); deliveries=[R/p for p in changed if p not in ['PROGRESS.md','.maintenance/active-work.json']]+[p for p in V.glob(P+'*') if p.is_file() and p.suffix in ['.json','.log']]
with zipfile.ZipFile(archive,'x',zipfile.ZIP_DEFLATED) as z:
    for p in dict.fromkeys(deliveries):z.write(p,'WineryUI-update/'+str(p.relative_to(R)))
print(json.dumps({'releasedAt':released,'status':'RELEASED','changed':changed,'tests':tests,'focused':focused,'modules':modules,'http':finalhttp['checks'],'archive':str(archive)},ensure_ascii=False),flush=True)
