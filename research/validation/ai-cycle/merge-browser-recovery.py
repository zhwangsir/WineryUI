#!/usr/bin/env python3
"""Merge supplied, bounded browser evidence; do not operate the browser or rerun tests."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import json,hashlib,struct,copy
r=Path(__file__).resolve().parents[3]; e=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text(encoding='utf-8'))
save=lambda p,v:p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
source=e/'browser-recovery-20261211.json'; evidence=load(source)
assert evidence['status']=='bounded-browser-validation-completed'
base=load(e/'closeout-source-before.json')
assert all(hashlib.sha256((r/p).read_bytes()).hexdigest()==h for p,h in base.items())
rows=evidence['viewportMatrix']; assert len(rows)==9
assert {(x['page'],x['viewportCss'][0]) for x in rows}=={(p,w) for p in ['ai','react','vue'] for w in [375,768,1440]}
images=[]
for x in rows:
 p=e/x['screenshot']; b=p.read_bytes()
 assert b[:8]==b'\x89PNG\r\n\x1a\n' and list(struct.unpack('>II',b[16:24]))==x['pixels']
 assert hashlib.sha256(b).hexdigest()==x['sha256']
 assert x['documentClientWidth']==x['documentScrollWidth']
 assert (x['theme'],x['reducedMotion'])==(('dark',True) if x['viewportCss'][0]==375 else ('light',False))
 images.append({'file':p.name,'sha256':x['sha256'],'pixels':x['pixels']})
assert evidence['visualEvidenceReview']['allNineImagesReadVisually']
afile=r/'.maintenance/active-work.json'; a=load(afile)
assert a['status']=='RELEASED' and a['owner'] is None,'Another owner has claimed the repository'
now=datetime.now(ZoneInfo('Asia/Hong_Kong')).isoformat(timespec='seconds')
a['previousRelease']={'releasedAt':a['releasedAt'],'releaseReason':a['releaseReason']}
a.update({'status':'ACTIVE','owner':'current-interactive-development','startedAt':now,'releasedAt':None,'currentGoal':'仅合并既有浏览器补验证据、同步公开元数据与本机预览；不操作浏览器或重跑全量测试','scopes':['AI浏览器证据记录与公开元数据同步']})
a['preview']['editing']=True; save(afile,a)
old_browser=load(e/'closeout-browser.json')
current={'status':'passed-bounded','scope':evidence['scope'],'evidenceRecord':'research/validation/ai-cycle/browser-recovery-20261211.json','evidenceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),
 'provenance':'Supplied browser interaction/pixel-review record; this sync rechecked image SHA/dimensions and source hashes without repeating browser operations.',
 'interactions':evidence['interactions'],'viewportMatrix':copy.deepcopy(rows),'visualEvidenceReview':evidence['visualEvidenceReview'],
 'captureBoundary':'CSS viewport and media state are independent DOM observations. PNG sizes alone are not viewport proof. Only the nine reviewed full viewport-content captures are accepted; native scrollbars are excluded. Observed raster scale is not asserted to be devicePixelRatio.',
 'excludedImages':evidence['excludedImages'],'auxiliaryImage':evidence['auxiliaryImage'],'restoredBrowserState':evidence['restoredBrowserState'],
 'remaining':evidence['remaining'],'timeoutCause':'Earlier timeout cause remains unconfirmed; no causal attribution to permissions or service changes.'}
browser={'status':'passed-bounded','current':current,'historicalTimeout':old_browser,'note':'Previous blocked state is historical, superseded by the supplied recovery evidence. Not a complete viewport/theme/media matrix or real-device claim.'}
save(e/'closeout-browser.json',browser)
v=load(r/'docs/ai/verification.json')
v['deviceEvidence']['historicalTimeoutBeforeRecovery']=v['deviceEvidence']['currentBuild']
v['deviceEvidence']['currentBuild']=current
v['deviceEvidence']['status']='bounded-browser-validation-completed'
v['notValidated']=evidence['remaining']+['真实设备/操作系统媒体偏好切换：本轮为浏览器媒体模拟','跨平台像素等价']
v['status']='bounded-execution-and-browser-evidence-recorded'
v['metadataSynchronization']={'round':'2026-12-11 browser recovery','scope':'Only validation metadata and generated publication change. No runtime source/dependency changes, no full regression rerun, no browser operations during synchronization.','sourceSnapshot':'research/validation/ai-cycle/closeout-source-before.json','sourceFilesUnchanged':len(base),'buildEvidence':'research/validation/ai-cycle/browser-recovery-metadata-build.log'}
v['publicationEvidence']={'path':'research/validation/ai-cycle/browser-recovery-http.json','note':'Byte/MIME checks after metadata-only production rebuild. Behavior evidence belongs to unchanged runtime sources; no new screenshot is claimed for the metadata rebuild.'}
save(r/'docs/ai/verification.json',v)
result=load(r/'research/validation/results.json')
result['updatedAt']=now; result['scope']='AI阶段有界执行与三页浏览器补验已完成；不是全站、完整状态矩阵或跨平台成熟验收'
result['deviceEvidence']=copy.deepcopy(v['deviceEvidence']); result['notValidated']=v['notValidated']+['旧public/404开发样式引用仍未修复或作运行验收']
result['metadataSynchronization']=v['metadataSynchronization']; result['handoff']='原Task #4的三页浏览器补验已闭环。元数据重新发布后检查HTTP内容并恢复RELEASED；其余未验收范围保持明确。'
result['browserRecovery']={'source':'ai-cycle/browser-recovery-20261211.json','acceptedScenarios':9,'imageHashesVerified':9,'excludedImages':evidence['excludedImages'],'testsRerun':False}
save(r/'research/validation/results.json',result)
save(e/'browser-recovery-sync.json',{'status':'metadata-updated-awaiting-build-http','updatedAt':now,'evidenceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourceFilesUnchanged':len(base),'imageHashesAndDimensionsVerified':images,'visualReviewBasis':'The supplied record states all nine full images were read visually; no duplicate visual review or browser operation performed by this synchronization.','testsRerun':False,'browserOperated':False,'newArchiveCreated':False})
print(json.dumps({'metadataUpdated':True,'sourceFilesStable':len(base),'imageHashesVerified':len(images),'ownership':'ACTIVE for metadata synchronization only'},ensure_ascii=False))
