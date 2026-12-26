from pathlib import Path
import json, re, hashlib
from datetime import datetime
from zoneinfo import ZoneInfo
ROOT = Path('/Volumes/NAS/WineryUI')
OUT = ROOT / 'research/validation/visual-refresh'
NOW = datetime.now(ZoneInfo('Asia/Shanghai')).isoformat(timespec='seconds')
NAMES = ['button', 'text-field', 'switch', 'modal', 'tabs']
reviewed_changes = {
    'README.md', 'tokens/dist/wineryui.css', 'showcase/src/App.jsx',
    'showcase/src/CoreExamples.jsx', 'showcase/src/core-docs.css',
    *[f'components/css/{name}.css' for name in NAMES],
}
new_sources = {
    'react-core': ['showcase/src/Docs.jsx', 'showcase/src/docs-refresh.css', 'showcase/src/Sidebar.jsx', 'showcase/src/sidebar.css', 'showcase/src/showcase.css', 'showcase/src/docs.css', 'showcase/src/ErrorBoundary.jsx'],
    'vue-core': ['showcase/src/vue/App.vue', 'showcase/src/vue/SourceExample.vue', 'showcase/src/vue/LegacyExamples.vue', 'showcase/src/vue/vue-docs.css', 'showcase/src/showcase.css', 'showcase/src/theme-init.js', 'showcase/src/sidebar.css'],
    'effects': ['showcase/src/home-refresh.css', 'showcase/src/Sidebar.jsx', 'showcase/src/sidebar.css', 'showcase/src/ErrorBoundary.jsx', 'showcase/src/theme-init.js'],
}
replacements = {
 '沿用 editorial 直角、描边与 solid/outline 配方': '采用 Product Studio 圆角与 solid/outline 主次配方',
 'editorial基准中最小高与最小宽': '两个兼容主题中最小高与最小宽',
 '不要因按钮有圆角token名称就宣称本配方使用它；当前border-radius直接为0，未使用--winery-radius-control。': 'Button圆角使用--winery-radius-control；默认8px，不再沿用旧直角规则。',
 '有标签、底线边界及即时hint/error描述关联': '有标签、完整边框输入面及即时hint/error描述关联',
 '共享直接label/input/p结构；底线使用text-secondary，键盘焦点是2px token轮廓，error有独立文字与危险色。没有React专属label缩放或底线Motion层。': '共享直接label/input/p结构；全边框使用border-strong，键盘焦点是2px focus轮廓，error有独立文字与危险色。没有React专属label缩放或Motion层。',
 '透明未选轨道、选中text背景/contrast滑块；共享CSS处理颜色和位置。具体宽高使用token计算与固定14px方钮/20px行程混合，不允许仅改base-unit就承诺几何仍正确。': '未选轨道使用surface-alt，选中使用accent背景/contrast圆形滑块；轨道固定44×26px、旋钮18px、位移18px。wrapper触点仍由base-unit×5.5约束；任意改尺寸必须重新核验几何。',
 '共享CSS固定遮罩及直角发丝边框；dialog的max-height': '共享CSS固定遮罩、radius-card圆角、border边界及shadow-overlay；dialog的max-height',
 '当前tab文字采用body-lg而非全大写label；active下划线直接由共享CSS即时显示，无Motion覆盖。': '当前tab文字采用body-lg；tablist使用surface-alt分段容器，选中项使用surface、accent下划线及shadow-card，状态即时显示，无Motion覆盖。',
 'hover 前景/背景即时反色，CSS transition:none；不是旧文档所述 200ms 渐变。': '主按钮使用accent/contrast，hover为即时brightness(0.93)；outline使用surface与strong边界，hover切surface-alt/accent边界。CSS transition:none，无颜色淡入。',
 '圆角直接为0，不受 --winery-radius-control 驱动。': '圆角使用 --winery-radius-control，当前两个主题均为8px。',
 '默认输入边界使用text-secondary而非低对比装饰border。': '默认输入使用surface背景、border-strong全边框及radius-input，不使用装饰border作为必要边界。',
 '仅边界色反馈过渡，prefers-reduced-motion禁用该过渡；placeholder为text色乘0.7透明度，不再叠加muted。': '输入边界即时切换，transition:none；placeholder为text-muted、opacity:1，不叠加透明度。',
 'translateX(20px)': 'translateX(18px)',
 'track为5倍×2.5倍（40×20px），knob为固定14px、位移固定20px。': 'track固定44×26px，knob为固定18px圆形、位移18px。',
}
usage = {
 'button': {
  '--winery-text':'outline文字', '--winery-accent':'solid背景/默认边界与outline hover边界',
  '--winery-accent-contrast':'solid文字', '--winery-surface':'outline背景', '--winery-surface-alt':'outline hover背景',
  '--winery-border-strong':'outline默认边界', '--winery-radius-control':'控件圆角（当前8px）', '--winery-focus':'2px独立焦点轮廓',
 },
 'text-field': {
  '--winery-text':'label/input/hint文字及focus后备值', '--winery-text-muted':'placeholder实色文字，opacity:1',
  '--winery-border-strong':'完整输入边框', '--winery-surface':'输入表面', '--winery-radius-input':'输入圆角（当前8px）',
  '--winery-danger':'错误边框和错误文字', '--winery-focus':'焦点边界与独立键盘轮廓',
 },
 'switch': {
  '--winery-layout-base-unit':'wrapper最小尺寸×5.5与label间距；轨道/旋钮为独立固定px几何',
  '--winery-text':'label文字', '--winery-text-secondary':'未选圆形旋钮', '--winery-surface-alt':'未选轨道',
  '--winery-border-strong':'未选轨道边界', '--winery-accent':'选中轨道与边界', '--winery-focus':'键盘轮廓',
  '--winery-motion-feedback-duration':'仅knob transform位移时长，轨道/旋钮颜色即时切换；reduce为none',
 },
 'modal': {
  '--winery-border':'对话框边界', '--winery-radius-card':'对话框圆角（当前12px）', '--winery-shadow-overlay':'对话框层次阴影',
  '--winery-font-display':'标题字体；当前两主题与body同为系统无衬线', '--winery-text-subheading-size':'紧凑标题字号（当前20px）',
  '--winery-text':'标题与关闭按钮hover文字', '--winery-focus':'关闭按钮独立键盘轮廓',
 },
 'tabs': {
  '--winery-border':'分段容器与选中项边界', '--winery-radius-card':'tablist圆角', '--winery-radius-control':'tab按钮圆角',
  '--winery-surface-alt':'tablist背景', '--winery-surface':'选中/hover背景', '--winery-shadow-card':'选中项轻阴影',
  '--winery-accent':'选中项文字与下边线', '--winery-text':'普通tab/panel文字', '--winery-focus':'独立键盘轮廓',
  '--winery-font-body':'root与tab button字体',
 },
}
def rewrite(v):
 if isinstance(v, str):
  for old, new in replacements.items(): v=v.replace(old,new)
  return v
 if isinstance(v, list): return [rewrite(x) for x in v]
 if isinstance(v, dict): return {k:rewrite(x) for k,x in v.items()}
 return v
reports={}
for bundle_name in ['react-core','vue-core','effects','other-platforms']:
 path=ROOT/f'docs/ai/contracts/{bundle_name}.json'
 original=json.loads(path.read_text()); data=rewrite(original) if bundle_name in ['react-core','vue-core'] else original
 if bundle_name in ['react-core','vue-core']:
  for entry in data['entries']:
   name=entry['id'].replace('component.','')
   css=(ROOT/f'components/css/{name}.css').read_text()
   actual=list(dict.fromkeys(re.findall(r'var\((--(?:winery|wui)-[\w-]+)',css)))
   if bundle_name=='react-core':
    old_tokens={t['name']:t for t in entry['tokens']}
    entry['tokens']=[dict(old_tokens.get(k,{'name':k,'usage':'共享CSS实际引用'}), usage=usage[name].get(k,old_tokens.get(k,{}).get('usage','共享CSS实际引用'))) for k in actual]
   else: entry['tokens']=actual
   for source in new_sources[bundle_name]:
    if source not in entry['sourceFiles']: entry['sourceFiles'].append(source)
   note='主题slug editorial/dark-console仅为兼容，当前对应Studio浅/深；自研tokens和共享配方已演进，旧直角/纸墨规则不再适用。视觉设备范围须查当前verification，不能从源码审阅推断。'
   if note not in entry['requiredContext']: entry['requiredContext'].append(note)
  data['reviewedAt']=NOW
  data['visualRefresh']={'name':'Product Studio','scope':'五核心配方与文档壳；组件JS/SFC行为接口未改','evidence':'research/validation/visual-refresh','browser':'待最终构建后独立核验','contractImportNote':'文档壳引用的契约JSON由/ai/contracts/*.json提供，不在reviewedSourceHashes中自我哈希。'}
 if bundle_name=='effects':
  entry=next(e for e in data['entries'] if 'showcase/src/App.jsx' in e['sourceFiles'])
  for source in new_sources[bundle_name]:
   if source not in entry['sourceFiles']: entry['sourceFiles'].append(source)
  entry['imports'].append({'path':'showcase/src/home-refresh.css','syntax':'import "./home-refresh.css";','relativeTo':'showcase/src','notes':'Product Studio首页限定样式；实际由App导入'})
  entry['composition'].append('新产品型双栏首页保留原入场/hover/reduce行为；真实工作台不处于motion.header或其他transform/contain/filter祖先内。')
 if bundle_name=='other-platforms':
  for e in data['entries']:
   if e.get('framework')=='vanilla' and e['id']=='component.text-field':
    e['tokens']=[t.replace('--winery-text-secondary（必要输入底线）','--winery-border-strong（完整输入边界）、--winery-radius-input、--winery-surface') for t in e['tokens']]
    e['customization']=[t.replace('保持默认底线','保持完整输入边框') for t in e['customization']]
   if e.get('framework')=='flutter' and e['id']=='component.text-field':
    e['avoidWhen']=[t.replace('hint、底线与主题语义','hint、输入配方与主题语义') for t in e['avoidWhen']]
 hashes=data['reviewedSourceHashes'];changed=[]
 for source,expected in list(hashes.items()):
  actual=hashlib.sha256((ROOT/source).read_bytes()).hexdigest()
  if expected!=actual:
   assert source in reviewed_changes, f'未经本轮审阅的来源变化：{bundle_name} {source}'
   changed.append({'path':source,'before':expected,'after':actual});hashes[source]=actual
 for source in new_sources.get(bundle_name,[]): hashes[source]=hashlib.sha256((ROOT/source).read_bytes()).hexdigest()
 data['reviewedSourceHashes']=hashes
 path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 reports[bundle_name]={'changedReviewedSources':changed,'addedPublicDependencies':new_sources.get(bundle_name,[])}
(OUT/'contract-review.json').write_text(json.dumps({'reviewedAt':NOW,'reports':reports,'API':'React/Vue props/events/slots unchanged','note':'仅绑定已审阅的视觉来源；不把SHA刷新当测试或浏览器证据。'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:{'changed':len(v['changedReviewedSources']),'addedDependencies':len(v['addedPublicDependencies'])} for k,v in reports.items()},ensure_ascii=False))
