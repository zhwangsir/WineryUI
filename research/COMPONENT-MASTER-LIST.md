# WineryUI 组件总清单（PLAN P0.1）

> 生成：`research/build-master-list.mjs`（单一真源，可重跑）· 源：research/{element,ant,arco,tdesign}-components.txt + C:\Users\white\AppData\Local\Temp/ant.html 分类标题 · 2026-12-09

- 四库并集（规范名去重）：**101** 个 · P0(四库全有)=52 · P1(三库)=10 · P2(两库)=9 · P3(单库)=30 · 未归类=0
- 列标记：✓=该库收录 · ★已有=WineryUI 已有（含近似映射）· ●第一批=PLAN §4 P0 · 优先级 = 收录库数（P0=4 P1=3 P2=2 P3=1）
- 规范名规则：小写 kebab；去 -cn/-v 后缀；别名合并（dialog→modal、message-box→message、radio-button/radio-group→radio、mentions→mention、transfers→transfer、color-picker-panel→color-picker、autocomplete→auto-complete、qrcode→qr-code）；分类取自 antd 概览页六类标题（实测），缺者按名称启发式

## 通用（6）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| button | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| float-button |  | ✓ |  |  | P3 |
| icon | ✓ | ✓ | ✓ | ✓ | P0 |
| text | ✓ |  |  |  | P3 |
| textarea |  |  |  | ✓ | P3 | ★已有
| typography | ✓ | ✓ | ✓ | ✓ | P0 |

## 布局（11）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| border | ✓ |  |  |  | P3 |
| container | ✓ |  |  |  | P3 |
| divider | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| flex |  | ✓ |  |  | P3 |
| grid |  | ✓ | ✓ | ✓ | P1 |
| layout | ✓ | ✓ | ✓ | ✓ | P0 |
| masonry |  | ✓ |  |  | P3 |
| page-header | ✓ |  | ✓ |  | P2 |
| resize-box |  |  | ✓ |  | P3 |
| space | ✓ | ✓ | ✓ | ✓ | P0 |
| splitter | ✓ | ✓ |  |  | P2 |

## 导航（10）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| anchor | ✓ | ✓ | ✓ | ✓ | P0 |
| back-top |  |  | ✓ |  | P3 |
| backtop | ✓ |  |  |  | P3 |
| breadcrumb | ✓ | ✓ | ✓ | ✓ | P0 |
| dropdown | ✓ | ✓ | ✓ | ✓ | P0 |
| link | ✓ |  | ✓ | ✓ | P1 |
| menu | ✓ | ✓ | ✓ | ✓ | P0 |
| pagination | ✓ | ✓ | ✓ | ✓ | P0 |
| steps | ✓ | ✓ | ✓ | ✓ | P0 |
| tabs | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批

## 数据录入（29）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| auto-complete | ✓ | ✓ | ✓ |  | P1 |
| cascader | ✓ | ✓ | ✓ | ✓ | P0 |
| checkbox | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| color | ✓ |  |  |  | P3 |
| color-picker | ✓ | ✓ | ✓ | ✓ | P0 |
| date-picker | ✓ | ✓ | ✓ | ✓ | P0 |
| date-picker-panel | ✓ |  |  |  | P3 |
| datetime-picker | ✓ |  |  |  | P3 |
| form | ✓ | ✓ | ✓ | ✓ | P0 |
| input | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| input-adornment |  |  |  | ✓ | P3 |
| input-number | ✓ | ✓ | ✓ | ✓ | P0 |
| input-otp | ✓ |  |  |  | P3 |
| input-tag | ✓ |  | ✓ |  | P2 |
| mention | ✓ | ✓ | ✓ |  | P1 |
| radio | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| range-input |  |  |  | ✓ | P3 |
| rate | ✓ | ✓ | ✓ | ✓ | P0 |
| select | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| select-input |  |  |  | ✓ | P3 |
| slider | ✓ | ✓ | ✓ | ✓ | P0 |
| switch | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| tag-input |  |  |  | ✓ | P3 |
| time-picker | ✓ | ✓ | ✓ | ✓ | P0 |
| time-select | ✓ |  |  |  | P3 |
| transfer | ✓ | ✓ | ✓ | ✓ | P0 |
| tree-select | ✓ | ✓ | ✓ | ✓ | P0 |
| upload | ✓ | ✓ | ✓ | ✓ | P0 |
| verification-code |  |  | ✓ |  | P3 |

## 数据展示（26）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| avatar | ✓ | ✓ | ✓ | ✓ | P0 |
| badge | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| calendar | ✓ | ✓ | ✓ | ✓ | P0 |
| card | ✓ | ✓ | ✓ | ✓ | P0 | ★已有
| carousel | ✓ | ✓ | ✓ |  | P1 |
| collapse | ✓ | ✓ | ✓ | ✓ | P0 |
| comment |  |  | ✓ | ✓ | P2 |
| descriptions | ✓ | ✓ | ✓ | ✓ | P0 |
| empty | ✓ | ✓ | ✓ |  | P1 | ●第一批
| image | ✓ | ✓ | ✓ | ✓ | P0 |
| image-viewer |  |  |  | ✓ | P3 |
| infinite-scroll | ✓ |  |  |  | P3 |
| list |  | ✓ | ✓ | ✓ | P1 |
| listy |  | ✓ |  |  | P3 |
| popover | ✓ | ✓ | ✓ |  | P1 |
| qr-code |  | ✓ |  | ✓ | P2 |
| scrollbar | ✓ |  |  |  | P3 |
| segmented | ✓ | ✓ |  |  | P2 |
| statistic | ✓ | ✓ | ✓ | ✓ | P0 |
| swiper |  |  |  | ✓ | P3 |
| table | ✓ | ✓ | ✓ | ✓ | P0 |
| tag | ✓ | ✓ | ✓ | ✓ | P0 |
| timeline | ✓ | ✓ | ✓ | ✓ | P0 |
| tooltip | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| tour | ✓ | ✓ |  |  | P2 |
| tree | ✓ | ✓ | ✓ | ✓ | P0 |

## 反馈（15）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| alert | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| drawer | ✓ | ✓ | ✓ | ✓ | P0 |
| guide |  |  |  | ✓ | P3 |
| loading | ✓ |  |  | ✓ | P2 |
| message | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| modal | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| notification | ✓ | ✓ | ✓ | ✓ | P0 |
| popconfirm | ✓ | ✓ | ✓ | ✓ | P0 |
| popup |  |  |  | ✓ | P3 |
| progress | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| result | ✓ | ✓ | ✓ |  | P1 |
| skeleton | ✓ | ✓ | ✓ | ✓ | P0 | ●第一批
| spin |  | ✓ | ✓ |  | P2 |
| trigger |  |  | ✓ |  | P3 |
| watermark | ✓ | ✓ | ✓ | ✓ | P0 |

## 其他（4）

| 组件 | EP | AN | AR | TD | 优先级 | 状态 |
|---|---|---|---|---|---|---|
| affix | ✓ | ✓ | ✓ | ✓ | P0 |
| app |  | ✓ |  |  | P3 |
| border-beam |  | ✓ |  |  | P3 |
| config-provider | ✓ | ✓ | ✓ |  | P1 |

## 第一批核对（PLAN §4：10 个）

| 组件 | 并集内 | 收录库数 | 分类 |
|---|---|---|---|
| radio | ✓ | 4 | 数据录入 |
| select | ✓ | 4 | 数据录入 |
| tooltip | ✓ | 4 | 数据展示 |
| modal | ✓ | 4 | 反馈 |
| message | ✓ | 4 | 反馈 |
| alert | ✓ | 4 | 反馈 |
| progress | ✓ | 4 | 反馈 |
| tabs | ✓ | 4 | 导航 |
| skeleton | ✓ | 4 | 反馈 |
| empty | ✓ | 3 | 数据展示 |
