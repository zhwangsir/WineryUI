#!/usr/bin/env python3
"""Finish the bounded metadata handoff after a successful build and HTTP audit."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
from html.parser import HTMLParser
from urllib.request import urlopen,Request
import json,hashlib,re,subprocess
r=Path(__file__).resolve().parents[3]; e=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text(encoding='utf-8'))
save=lambda p,v:p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
afile=r/'.maintenance/active-work.json'; a=load(afile)
assert a['status']=='ACTIVE' and a['owner']=='current-interactive-development'
base=load(e/'closeout-source-before.json')
assert all(sha(r/p)==h for p,h in base.items())
intake=load(e/'public-intake/intake-manifest.json')
assert all(sha(e/'public-intake'/x['path'].lstrip('/'))==x['sha256'] for x in intake['resources'])
old_integrity=load(e/'closeout-integrity.json')
assert sha(r/'package-lock.json')==old_integrity['packageLockSha256']
assert sha(r/'tokens/dist/wineryui.css')==old_integrity['tokenCssSha256']
log_integrity=[]
for name in ['browser-recovery-metadata-build.log','browser-recovery-check-ai.log']:
 p=e/name; before=p.stat(); b=p.read_bytes(); text=b.decode('utf-8',errors='strict'); after=p.stat()
 assert b'\0' not in b and (before.st_size,before.st_mtime_ns)==(after.st_size,after.st_mtime_ns)
 log_integrity.append({'file':name,'sha256':hashlib.sha256(b).hexdigest(),'strictUtf8':True,'zeroNul':True,'stableDuringRead':True})
 if 'metadata-build' in name:
  assert re.search(r'648 modules transformed',text) and text.rstrip().endswith('PROCESS_EXIT_CODE=0')
http=load(e/'browser-recovery-http.json'); index=load(r/'docs/ai/index.json'); v=load(r/'docs/ai/verification.json')
assert http['revision']==index['revision'] and index['verification']==v
assert http['checksPassed']==421 and http['htmlEntries']==13 and http['staticPublicHtmlFiles']==1
assert v['deviceEvidence']['currentBuild']['status']=='passed-bounded'
assert v['aiGenerated']['status']=='passed-bounded'
class Assets(HTMLParser):
 def __init__(self): super().__init__(); self.urls=set()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs); u=a.get('src') if tag=='script' else a.get('href') if tag=='link' else None
  if u and u.startswith('/assets/'): self.urls.add(u)
urls=set()
for page in ['ai.html','ai-react.html','ai-vue.html']:
 parser=Assets(); parser.feed((r/'showcase/dist'/page).read_text(encoding='utf-8')); urls.update(parser.urls)
assets=[]
for u in sorted(urls):
 expected=(r/'showcase/dist'/u.lstrip('/')).read_bytes()
 with urlopen(Request('http://127.0.0.1:5199'+u,headers={'Cache-Control':'no-cache'}),timeout=30) as response:
  actual=response.read(); mime=response.headers.get('Content-Type','').split(';')[0]
  assert response.status==200 and actual==expected
 actual.decode('utf-8',errors='strict'); assert b'\0' not in actual
 assert mime in (['text/css'] if u.endswith('.css') else ['application/javascript','text/javascript'])
 assets.append({'url':u,'bytes':len(actual),'sha256':hashlib.sha256(actual).hexdigest(),'contentType':mime,'matchesDist':True})
assert assets
http['aiPageReferencedAssets']={'checksPassed':len(assets),'results':assets,'scope':'Three AI pages only; separate from the 421 public resource and entry checks.'}; save(e/'browser-recovery-http.json',http)
sync=load(e/'browser-recovery-sync.json'); evidence=load(e/'browser-recovery-20261211.json')
assert sync['evidenceSha256']==sha(e/'browser-recovery-20261211.json')
assert all(sha(e/x['file'])==x['sha256'] for x in sync['imageHashesAndDimensionsVerified'])
now=datetime.now(ZoneInfo('Asia/Hong_Kong')).isoformat(timespec='seconds')
result=load(r/'research/validation/results.json')
if result['preview']['indexRevision']!=index['revision']:
 result.setdefault('historicalPublications',[]).append({'scope':'05:44 checkpoint before browser recovery metadata','build':result['build'],'preview':result['preview'],'integrity':result['integrity']})
result['updatedAt']=now
result['build']={'command':'npm run build','modules':648,'htmlEntries':13,'additionalStaticPublicHtml':1,'exitCode':0,'log':'ai-cycle/browser-recovery-metadata-build.log','note':'仅同步验证元数据；运行源码未变，未重跑174项全量。13为编译入口，不含静态404与镜像HTML。浏览器交互与视觉来自此前相同运行源码的复建，不声称本次另有截图。'}
result['preview'].update({'evidence':'ai-cycle/browser-recovery-http.json','indexRevision':index['revision'],'aiPageAssetChecksPassed':len(assets),'restarted':False})
result['deviceEvidence']=v['deviceEvidence']; result['integrity']='ai-cycle/browser-recovery-sync.json'
result['handoff']='原Task #4与浏览器阻塞Task #6已完成本轮有界收口；开发占用RELEASED，无活跃写入。全站/完整矩阵/真实设备等仍未验收，不作全库完成宣称。'
save(r/'research/validation/results.json',result)
progress=r/'PROGRESS.md'; history=progress.read_text(encoding='utf-8').split('\n---\n',1)[1]
intro=f'''# WineryUI 库级重制 · 持续接力

更新：{now}；原Mac仓库 `/Volumes/NAS/WineryUI`，main / 779c10b。保留所有未提交成果；未stash/reset/commit/push/远端部署，未改依赖或调度。

## 当前结论与占用

**AI阶段执行与三页浏览器补验已完成有界收口。此前浏览器超时已成为历史，不再写作当前无法连接；不宣称全库或四端完成。**

开发占用：**RELEASED**（以 `.maintenance/active-work.json` 为准），本轮写入结束。Task #4和阻塞Task #6的本轮范围已闭环；剩余平台/全站边界不是等待浏览器的占用理由。5199保留且未重启，5200仍停止，其他项目服务未动。

- 既有完整回归：20文件174项exit0，`closeout-full-tests.log`；既有AI定向3文件14项exit0，`closeout-directed-02.log`。本次没有重跑这些测试，历史快照不相加。
- 本次仅公开元数据复建：`npm run build`，648模块、13编译入口exit0，`browser-recovery-metadata-build.log`；public/404与镜像HTML不计编译入口。
- 新公开资料核对：5199的421个入口/资料URL及另{len(assets)}个三页引用资源，内容/字节/适用MIME通过；181个规范.txt为text/plain。旧alias仍有62个无MIME，仅兼容字节，不冒称已修复。`browser-recovery-http.json`。
- 当前索引revision：`{index['revision']}`。verification与索引一致，生成和浏览器证据均为passed-bounded；不改写8份冻结输入、不声称独立第三方盲测。
- `check:ai`、`git diff --check`通过；235份代码/配置/测试来源、锁文件及运行token CSS未变。9张新主图SHA/尺寸已核对，逐图视觉审阅及真实交互来自恢复输入，本次未重复操作浏览器或发图、未创建新证据包。
- 搜索反例-02的0项/13项行为RED仍有效；初次manifest收集失败不计RED。原产品未被变异。

## 三页浏览器补验（2026-12-11 06:07 HKT，有界完成）

权威输入：`research/validation/ai-cycle/browser-recovery-20261211.json`；汇总：`closeout-browser.json`、`docs/ai/verification.json`与`research/validation/results.json`。三次历史超时完整保留，原因未确认。

- AI、React、Vue各覆盖375×812深色+reduce、768×1024浅色+normal、1440×1000浅色+normal，共9场景，document水平溢出均0；**不是完整尺寸×主题×媒体矩阵**。CSS视口与截图像素独立记录；9张-full图是完整视口内容，非长截图。7张旧内存/外壳/clip裁切图排除，Vue初态图只作辅助。
- AI真实重载后main padding=24px；搜索0→Modal组件过滤1→全部77→复核13；窄屏菜单Escape还焦，规范Modal源码链接读到真源码。
- 两端必填、输入/开关、Modal关闭初焦/双向Tab/Escape还焦/取消0→确认1、Tabs跳禁用及草稿保留均有实际操作。React关键交互在reduce下；Vue必填在normal、Modal/Tabs在reduce下。React768/1440截图是重新导航后取消0次，Vue对应图为确认1次，不混淆阶段。
- 最后清除模拟，回到AI入口449×626、浅色、reduce=false、菜单收起。元数据同步没有再操作浏览器，也不宣称对这次纯元数据复建另做了视觉回归。

## 保留边界（不扩本轮范围）

全站首页/详情的本轮视觉回归、完整状态矩阵、真实移动设备/触控/读屏、跨浏览器、GPU、Flutter与跨平台像素等价仍未验收。媒体模拟信号不等于所有动画停止或无障碍通过；Modal未因此获得背景inert、滚动锁、Portal/Teleport。旧public/404开发样式引用未修复。

当前库存仍22组件（5个双端契约、17个待补）、24效果（8条映射5份契约、16条metadata-only）、31示例/页面项；不是完成率。研究新增Motion accessibility来源及采用边界见 `research/p2-evidence-audit.md` 第11节。旧108文件包是05:44阶段历史快照，本轮不重复打包或交付截图。

既有香港07/37分巡检保持原调度，本轮没有新建团队、服务调度、组件或效果。

---
'''
progress.write_text(intro+history,encoding='utf-8')
sync.update({'status':'completed','updatedAt':now,'indexRevision':index['revision'],'sourceFilesUnchanged':len(base),'frozenPublicInputsUnchanged':len(intake['resources']),'packageLockSha256':old_integrity['packageLockSha256'],'tokenCssSha256':old_integrity['tokenCssSha256'],'build':result['build'],'httpChecksPassed':421,'aiPageAssetChecksPassed':len(assets),'httpEvidence':'browser-recovery-http.json','logIntegrity':log_integrity,'checkAiExitCode':0,'diffCheckExitCode':0,'browserStateUnmodifiedBySync':True,'leaseStatus':'RELEASED'})
save(e/'browser-recovery-sync.json',sync)
a.update({'date':now[:10],'status':'RELEASED','owner':None,'releasedAt':now,'releaseReason':'已合并三页9场景浏览器恢复事实并同步公开元数据；必要复建、HTTP和来源一致性通过，无活跃写入','currentGoal':'本轮有界记录收口完成；不再等待浏览器，不扩展剩余平台或效果','remaining':evidence['remaining']+['旧public/404开发样式引用未修复或验收']})
a['preview'].update({'editing':False,'verifiedEvidence':'research/validation/ai-cycle/browser-recovery-http.json'})
a['completedScopes'] += ['三页9场景浏览器恢复证据、主图SHA与排除清单合并','浏览器恢复公开元数据复建及421项HTTP与三页引用资源核对']
# Validate all modified/generated JSON and formatting before releasing the lease.
for p in [r/'docs/ai/verification.json',r/'docs/ai/index.json',r/'research/validation/results.json',e/'closeout-browser.json',e/'browser-recovery-sync.json',e/'browser-recovery-http.json']:
 b=p.read_bytes(); assert b'\0' not in b; json.loads(b.decode('utf-8',errors='strict'))
subprocess.run(['git','diff','--check'],cwd=r,check=True)
assert all(sha(r/p)==h for p,h in base.items())
save(afile,a)
print(json.dumps({'status':'completed','releasedAt':now,'revision':index['revision'],'publicHttpChecks':421,'aiPageAssets':len(assets),'sourceFilesUnchanged':len(base),'frozenInputsUnchanged':len(intake['resources']),'browserOperations':0,'testsRerun':False,'newArchiveCreated':False},ensure_ascii=False))
