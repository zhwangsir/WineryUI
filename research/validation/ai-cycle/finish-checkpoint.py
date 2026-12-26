#!/usr/bin/env python3
"""Close the observed AI checkpoint; release only after all writes and evidence checks."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import hashlib,json,re,socket,subprocess,zipfile
r=Path(__file__).resolve().parents[3]; e=Path(__file__).resolve().parent
read=lambda p: json.loads(p.read_text(encoding='utf-8'))
write=lambda p,v: p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
active=read(r/'.maintenance/active-work.json')
assert active['status']=='ACTIVE' and active['owner']=='current-interactive-development', 'Ownership changed; do not release'
for name in ['closeout-full-tests.log','closeout-directed-02.log','closeout-build.log','closeout-publish-build.log']:
 b=(e/name).read_bytes(); assert b'\x00' not in b
 s=b.decode('utf-8'); assert 'PROCESS_EXIT_CODE=0' in s,name
before=read(e/'closeout-source-before.json')
after={p:hashlib.sha256((r/p).read_bytes()).hexdigest() for p in before}
assert before==after,'Source changed during closeout'
processes=subprocess.check_output(['ps','-axo','pid=,comm=,args='])
writers=[line for line in processes.splitlines() if b'exec 9>' not in line and b'python3 -' not in line and b'/Volumes/NAS/WineryUI' in line and any(t in line for t in [b'vitest',b'build-ai-index',b'build-docs-manifest',b'vite build'])]
assert not writers, 'A repository test/build process remains'
def listening(port):
 try:
  c=socket.create_connection(('127.0.0.1',port),timeout=2); c.close(); return True
 except OSError: return False
assert listening(5199), 'Retained production preview is unavailable'
assert not listening(5200), 'Temporary service still listening; do not stop an unconfirmed owner'
http=read(e/'production-http-final.json'); index=read(r/'docs/ai/index.json'); verification=read(r/'docs/ai/verification.json')
assert http['revision']==index['revision'] and http['htmlEntries']==13 and http['staticPublicHtmlFiles']==1
assert http['canonicalSources']==181 and http['compatibilitySources']==181 and http['checksPassed']==421
assert (r/'docs/ai/verification.json').read_bytes()==(r/'showcase/dist/ai/verification.json').read_bytes()
assert index['verification']==verification and verification['aiGenerated']['status']=='passed-bounded'
for resource in read(e/'public-intake/intake-manifest.json')['resources']:
 p=e/'public-intake'/resource['path'].lstrip('/')
 assert hashlib.sha256(p.read_bytes()).hexdigest()==resource['sha256'], 'Frozen generation input changed'
review={}
for p in sorted((r/'docs/ai/contracts').glob('*.json')):
 b=read(p)
 for source,expected in b['reviewedSourceHashes'].items(): assert hashlib.sha256((r/source).read_bytes()).hexdigest()==expected
 review[p.stem]={'entries':len(b['entries']),'reviewedSources':len(b['reviewedSourceHashes'])}
now=datetime.now(ZoneInfo('Asia/Hong_Kong')).isoformat(timespec='seconds')
write(e/'closeout-source-after.json',after)
write(e/'closeout-integrity.json',{'checkedAt':now,'sourceFilesStable':len(after),'changed':[],'contracts':review,'frozenPublicInputsUnchanged':8,'tokenCssSha256':after['tokens/dist/wineryui.css'],'packageLockSha256':after['package-lock.json'],'repositoryTestBuildProcessesObserved':0,'production5199Listening':True,'temporary5200Listening':False})
old=read(r/'research/validation/results.json')
history=old.get('historicalCycles',{'cycle2':old})
publication=(e/'closeout-publish-build.log').read_text(encoding='utf-8')
modules=int(re.search(r'(\d+) modules transformed',publication)[1]); entries=len(set(re.findall(r'^dist/([^ /]+\.html)\s',publication,re.M)))
assert modules==648 and entries==13
results={'date':now[:10],'updatedAt':now,'timezone':'Asia/Hong_Kong','baselineCommit':'779c10b','scope':'AI阶段有界执行验证与接力；当前构建浏览器现场补验受阻，不宣称全库完成',
 'tests':verification['currentRegression'],'aiDirectedRegression':verification['currentAiDirectedRegression'],
 'build':{'command':'npm run build','modules':modules,'htmlEntries':entries,'additionalStaticPublicHtml':1,'exitCode':0,'log':'ai-cycle/closeout-publish-build.log','note':'13 Rollup入口；public/404.html拷贝及source镜像HTML均不计为编译入口。全量测试后只同步验证元数据，235份代码/配置/测试来源指纹未变。'},
 'preview':{'mode':'retained-local-production-preview','url':'http://127.0.0.1:5199/','restarted':False,'httpChecksPassed':421,'canonicalTextSources':181,'compatibilitySources':181,'compatibilityWithoutMime':len(http['compatibilityWithoutMime']),'evidence':'ai-cycle/production-http-final.json','indexRevision':index['revision'],'note':'规范.txt类型/内容/源码+dist字节通过；旧alias只保证当前字节，62个无MIME不冒称修复。不是远端发布。'},
 'aiGenerated':verification['aiGenerated'],'deviceEvidence':verification['deviceEvidence'],
 'integrity':'ai-cycle/closeout-integrity.json','coverage':{'components':22,'reactVueContractComponents':5,'legacyAwaitingContract':17,'effects':24,'effectEntriesWithContract':8,'distinctEffectContracts':5,'metadataOnlyEffects':16,'recipesAndPages':31,'note':'库存分类，不是库级完成比例。Vanilla/Flutter实际能力与未运行项保持原边界。'},
 'notValidated':verification['notValidated']+['旧版静态public/404.html仍引用开发样式路径，本轮仅核对拷贝字节，不作为页面运行通过'],
 'excludedLogs':verification['counterexamples']['excluded'],
 'counterexamples':verification['counterexamples'],
 'countingRule':verification['countingRule'],
 'preliminaryHttpCorrection':'production-http-before-metadata.json曾将public/404静态拷贝并入14个HTML；最终报告已区分13编译入口+1静态拷贝。',
 'temporaryDocumentationService':{'port':5200,'status':'stopped-after-use','frozenInputsRetained':True},
 'handoff':'本轮可执行门禁已关闭。Task #4保留当前构建浏览器补验续接点；原开发占用在全部写入结束后释放。',
 'historicalCycles':history}
write(r/'research/validation/results.json',results)
p=r/'research/validation/ai-cycle/integration-notes.md'
s=p.read_text(encoding='utf-8').replace('本次两次浏览器连接均超时','本次三次浏览器连接均超时（含复建后重试）')
s=s.split('\n\n## 本轮最终接力')[0]
s+='\n\n## 本轮最终接力\n\n最终全量20文件174项、定向3文件14项均exit0；最终复建648模块/13编译入口exit0。5199的421项内容、类型与字节断言通过，181个规范.txt均text/plain；181个旧alias字节一致，其中62个无MIME，保留为兼容而非规范入口。额外public/404.html只是静态拷贝；第一次HTTP汇总将其计入14，最终已纠正为13+1。check:ai与git diff --check通过，235份代码/配置/测试来源稳定，冻结8份生成输入未改。自有临时5200已停止，5199未重启。当前浏览器三次连接超时，最新样式无新截图，Task #4保留此精确续接点；不扩组件、不改API、不修改调度。\n'
p.write_text(s,encoding='utf-8')
p=r/'PROGRESS.md'; old_progress=p.read_text(encoding='utf-8'); body=old_progress[old_progress.index('## 最新定位：'):]
body=body.replace('## 当前 Mac 运行方式','## 历史本机运行参考（最新状态见顶部）').replace('## 最终验证证据','## 首轮历史验证证据（不替代本次AI阶段）').replace('### 浏览器已观察','### 首轮浏览器历史观察').replace('## 下一轮有界目标（依序）','## 历史规划（当前续接以顶部清单为准）')
header=f'''# WineryUI 库级重制 · 持续接力

更新：{now}；原Mac仓库 `/Volumes/NAS/WineryUI`，main / 779c10b。保留所有未提交成果；未stash/reset/commit/push/发布，未新增或修改调度。

## 当前结论与占用

**本轮AI执行、回归、构建与公开资料一致性门禁已收口；当前构建浏览器现场仍受阻，不宣称全库或四端完成。**

开发占用：**RELEASED（本轮写入结束后释放；以 `.maintenance/active-work.json` 为准）**。占用只是防冲突声明，不代表任务持续运行。原生产预览5199保留且未重启；自有临时资料服务5200已停止。Task #4保留下面的浏览器续接点，不把旧截图当最新验收。

- 完整回归：`npm test -- --no-cache --maxWorkers 2`，**20文件174项，exit0**；closeout-full-tests.log。
- AI定向：索引6＋新生成组合6＋入口2，本次**3文件14项，exit0**；closeout-directed-02.log。各历史快照不相加。
- 最终复建：根 `npm run build`，**648模块、13编译入口，exit0**；closeout-publish-build.log。另有public/404静态拷贝，不是第14个编译入口；源码镜像HTML也不计入口。
- 5199最终核对：**421项**，含181个规范.txt与181个旧alias。规范路径text/plain、源码/dist/HTTP字节一致；旧alias字节一致但62项无MIME，故仅保留兼容。llms、README、index、verification和AI页面均核对实际内容，不只HTTP200。
- 新生成React/Vue组合已实跑，不再写not-run；保留5200取得的8份冻结公开资料，作者参与过实现，**不是独立第三方盲测**。没有为迁就生成代码改变组件API。
- 搜索反例-02真实命中预期0项/实际13项，1 failed+1 skipped/exit1；初次缺manifest是收集失败，不计RED。索引反例另列。
- `check:ai`、`git diff --check`通过；235份代码/配置/测试来源指纹稳定；运行token CSS仍fdea4513…b06e；锁文件本轮未变。

当前覆盖：22组件中5个有双端契约，另17个旧版待补；24效果中8条映射5份契约，另16条metadata-only；31项示例/页面组合。以上是库存分类，不是完成比例。

## 精确续接点（不扩本轮范围）

浏览器三次连接超时，含复建后重试，未取得当前页面观察，未请求登录/接管。恢复后只复验当前5199的 `/ai.html`、`/ai-react.html`、`/ai-vue.html`：搜索/类型/复核筛选、空态恢复、规范源码链接；两端输入/开关/主题、Modal首焦点/双向Tab/Escape还焦/确认一次、Tabs跳禁用及草稿保留，并补新截图。此前AI页449×626图与第二轮1280×960图分别属于旧构建区域证据，不替代最新padding、skip-link或指定尺寸矩阵。

仍未验证375/768/1440、现场reduce、触屏、读屏、跨浏览器、GPU与Flutter；旧public/404开发样式引用也未在本轮修复。完整事实见 `docs/ai/verification.json`、`research/validation/results.json` 及 `research/validation/ai-cycle/production-http-final.json`。

既有香港07/37分巡检保持原调度，本轮没有新建团队、仓库、服务调度或组件/效果。

---

以下保留原设计方向、既有实现与历史记录；旧测试/页面观察仅适用于其对应阶段。

'''
p.write_text(header+body,encoding='utf-8')
archive=e/'ai-stage-evidence.zip'
paths=[p for p in e.rglob('*') if p.is_file() and p.suffix not in ['.zip','.pyc'] and '__pycache__' not in p.parts]
paths += [p for p in (r/'docs/ai').rglob('*') if p.is_file()]
paths += [r/'PROGRESS.md',r/'research/validation/results.json',r/'research/p2-evidence-audit.md',r/'llms.txt']
paths += [r/p for p in ['showcase/src/AI.jsx','showcase/src/ai.css','showcase/src/ai-generated-react.jsx','showcase/src/AiGeneratedVue.vue','tests/ai-index.test.js','tests/ai-hub.test.jsx','tests/ai-generated.test.jsx','scripts/build-ai-index.mjs','scripts/ai-public-assets.mjs']]
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(set(paths)): z.write(p,p.relative_to(r).as_posix())
with zipfile.ZipFile(archive) as z: assert z.testzip() is None; count=len(z.namelist())
write(e/'delivery-manifest.json',{'archive':'ai-stage-evidence.zip','files':count,'bytes':archive.stat().st_size,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'note':'Evidence and selected sources, not a standalone installation. No fresh current-build screenshot is claimed.'})
assert read(r/'.maintenance/active-work.json')==active,'Ownership changed before release'
assert all(hashlib.sha256((r/p).read_bytes()).hexdigest()==v for p,v in before.items()),'Source changed before release'
active.update({'status':'RELEASED','owner':None,'lastOwner':'current-interactive-development','releasedAt':datetime.now(ZoneInfo('Asia/Hong_Kong')).isoformat(timespec='seconds'),'releaseReason':'本轮测试/构建/公开资料与接力写入完成；浏览器现场受阻已明确交接，不宣称全库完成','currentGoal':'现有AI阶段已关闭可执行门禁；Task #4等待当前构建三页浏览器补验','remaining':['当前构建AI入口及两端组合真实浏览器补验和新截图','375/768/1440及现场reduce矩阵','17组件/16效果的后续契约与独立运行验收','Flutter/GPU/读屏/触屏及旧静态404等未验收项']})
active['preview'].update({'editing':False,'verifiedEvidence':'research/validation/ai-cycle/production-http-final.json'})
active['completedScopes'] += ['五核心与有界效果来源绑定AI契约','React/Vue公开资料新生成组合真实构建与行为验证','20文件174项完整回归及648模块13入口最终复建','181规范文本镜像与兼容路径内容核对','验收分层、研究、接力与证据包同步']
active['temporaryDocumentationService']={'port':5200,'status':'stopped','frozenInputsRetained':True}
write(r/'.maintenance/active-work.json',active) # Last repository write: ownership release.
print(json.dumps({'status':'RELEASED','fullTests':174,'testFiles':20,'modules':648,'compiledEntries':13,'httpChecks':421,'sourceStable':235,'browser':'blocked','archiveFiles':count,'archive':str(archive)},ensure_ascii=False))
