import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const repo = process.cwd();
const R = (p) => path.join(repo, "research", p);
const readTxt = (n) => fs.readFileSync(R(n + ".txt"), "utf8").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

const libs = {
  EP: readTxt("element-components").map((s) => s.split("/").pop()),
  AN: readTxt("ant-components"),
  AR: readTxt("arco-components"),
  TD: readTxt("tdesign-components"),
};

const cands = [process.argv[2], process.env.DUMPS, "C:/tmp", os.tmpdir(), "/tmp"].filter(Boolean);
let dumpDir = null;
for (const c of cands) { try { if (fs.existsSync(path.join(c, "ant.html"))) { dumpDir = c; break; } } catch {} }
if (!dumpDir) { console.log("NO_DUMP_DIR: " + cands.join(" | ")); process.exit(1); }

const stripTags = (s) => s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const CAT_KEYS = [
  [/通用|^General$/i, "通用"], [/布局|^Layout$/i, "布局"], [/导航|^Navigation$/i, "导航"],
  [/数据录入|^Data Entry$/i, "数据录入"], [/数据展示|^Data Display$/i, "数据展示"], [/反馈|^Feedback$/i, "反馈"],
  [/其他/, "其他"], [/重型组件/, "重型组件"],
];
const matchCat = (t) => { for (const [re, cn] of CAT_KEYS) if (re.test(t)) return cn; return null; };

const parseMap = (file, hRe, lRe, lG) => {
  const html = fs.readFileSync(path.join(dumpDir, file), "utf8");
  const evs = []; let m;
  const hr = new RegExp(hRe, "g"), lr = new RegExp(lRe, "g");
  while ((m = hr.exec(html))) { const cn = matchCat(stripTags(m[1])); evs.push([m.index, "h", cn || null]); }
  while ((m = lr.exec(html))) evs.push([m.index, "l", m[lG]]);
  evs.sort((a, b) => a[0] - b[0]);
  const map = {}; let cur = null; const found = [];
  for (const e of evs) { if (e[1] === "h") { cur = e[2]; if (cur) found.push(cur); } else if (cur) { (map[cur] ||= new Set()).add(e[2]); } }
  return { map, found };
};

const antd = parseMap("ant.html", "<h2[^>]*>([\\s\\S]{0,4000}?)</h2>", "components/([a-z-]+?)-cn", 1);
console.log("antd category headings found: " + JSON.stringify(antd.found));
for (const [h, s] of Object.entries(antd.map)) console.log("  " + h + "(" + s.size + "): " + [...s].slice(0, 8).join(","));

const ALIAS = {
  autocomplete: "auto-complete", mentions: "mention", transfers: "transfer",
  dialog: "modal", "message-box": "message", "color-picker-panel": "color-picker",
  treeselect: "tree-select", datepicker: "date-picker", timepicker: "time-picker",
  "radio-button": "radio", "radio-group": "radio", "tab-item": "tabs", "qrcode": "qr-code",
};
const canon = (s) => { let k = String(s).toLowerCase().replace(/-cn$/, "").replace(/-v$/, ""); return ALIAS[k] || k; };

const catMap = {};
for (const [h, set] of Object.entries(antd.map)) for (const n of set) { const c = canon(n); if (c !== "overview" && !(c in catMap)) catMap[c] = h; }

const HEUR = [
  [/verification-code|input|select|checkbox|radio|upload|form|mention|rate|slider|transfer|picker|cascader|auto-|otp|adornment|^color$/],
  [/alert|modal|message|notification|drawer|spin|popconfirm|result|tour|guide|loading|float-button|trigger|popup/],
  [/menu|tab|pagination|breadcrumb|steps|anchor|dropdown|segments|back-?top|affix|nav|link$/],
  [/table|list|card|carousel|collapse|descriptions|empty|image|avatar|badge|tag|timeline|tooltip|popover|statistic|comment|qr-code|tree|calendar|icon|chart|masonry|scrollbar|swiper|watermark|infinite-scroll/],
  [/divider|space|grid|flex|splitter|layout|border$|container|page-header|resize-box/],
  [/typography|text|config-provider|^app$/],
];
const HEUR_CAT = ["数据录入", "反馈", "导航", "数据展示", "布局", "通用"];
const guess = (c) => { for (let i = 0; i < HEUR.length; i++) { if (HEUR[i][0].test(c)) return HEUR_CAT[i]; } return "未归类"; };

const exist = new Set(["button", "divider", "checkbox", "switch", "badge", "card", "input"]);
const wineryHas = (c) => exist.has(c) || c === "text-link" || c === "pull-quote" || c === "textarea";
const first = ["radio", "select", "tooltip", "modal", "message", "alert", "progress", "tabs", "skeleton", "empty"];

const sets = { EP: new Set(libs.EP.map(canon)), AN: new Set(libs.AN.map(canon)), AR: new Set(libs.AR.map(canon)), TD: new Set(libs.TD.map(canon)) };
for (const s of Object.values(sets)) s.delete("overview");
const all = new Set(); for (const s of Object.values(sets)) for (const c of s) all.add(c);

const prio = (n) => (n === 4 ? "P0" : n === 3 ? "P1" : n === 2 ? "P2" : "P3");
const rows = [];
for (const c of [...all].sort()) {
  const inLibs = ["EP", "AN", "AR", "TD"].filter((k) => sets[k].has(c));
  rows.push({ c, inLibs, n: inLibs.length, prio: prio(inLibs.length), cat: catMap[c] || guess(c), w: wineryHas(c), f: first.includes(c) });
};

const cats = ["通用", "布局", "导航", "数据录入", "数据展示", "反馈", "其他", "重型组件", "未归类"];
const L = [];
L.push("# WineryUI 组件总清单（PLAN P0.1）");
L.push("");
L.push("> 生成：`research/build-master-list.mjs`（单一真源，可重跑）· 源：research/{element,ant,arco,tdesign}-components.txt + " + dumpDir + "/ant.html 分类标题 · 2026-12-09");
L.push("");
const byP = (p) => rows.filter((r) => r.prio === p).length;
L.push("- 四库并集（规范名去重）：**" + all.size + "** 个 · P0(四库全有)=" + byP("P0") + " · P1(三库)=" + byP("P1") + " · P2(两库)=" + byP("P2") + " · P3(单库)=" + byP("P3") + " · 未归类=" + rows.filter((r) => r.cat === "未归类").length);
L.push("- 列标记：✓=该库收录 · ★已有=WineryUI 已有（含近似映射）· ●第一批=PLAN §4 P0 · 优先级 = 收录库数（P0=4 P1=3 P2=2 P3=1）");
L.push("- 规范名规则：小写 kebab；去 -cn/-v 后缀；别名合并（dialog→modal、message-box→message、radio-button/radio-group→radio、mentions→mention、transfers→transfer、color-picker-panel→color-picker、autocomplete→auto-complete、qrcode→qr-code）；分类取自 antd 概览页六类标题（实测），缺者按名称启发式");

for (const cat of cats) {
  const rs = rows.filter((r) => r.cat === cat);
  if (!rs.length) continue;
  L.push("");
  L.push("## " + cat + "（" + rs.length + "）");
  L.push("");
  L.push("| 组件 | EP | AN | AR | TD | 优先级 | 状态 |");
  L.push("|---|---|---|---|---|---|---|");
  for (const r of rs) {
    const marks = ["EP", "AN", "AR", "TD"].map((k) => (r.inLibs.includes(k) ? "✓" : ""));
    const st = [r.w ? "★已有" : "", r.f ? "●第一批" : ""].filter(Boolean).join(" ");
    L.push("| " + r.c + " | " + marks.join(" | ") + " | " + r.prio + (st ? " | " + st : " |") );
  }
}

L.push("");
L.push("## 第一批核对（PLAN §4：10 个）");
L.push("");
L.push("| 组件 | 并集内 | 收录库数 | 分类 |");
L.push("|---|---|---|---|");
for (const f of first) { const r = rows.find((x) => x.c === f); L.push("| " + f + " | " + (r ? "✓" : "✗ 缺") + " | " + (r ? r.n : "-") + " | " + (r ? r.cat : "-") + " |"); }

fs.writeFileSync(R("COMPONENT-MASTER-LIST.md"), L.join("\n") + "\n", "utf8");
console.log("UNION=" + all.size);
console.log("P0=" + rows.filter((r) => r.prio === "P0").map((r) => r.c).join(","));
console.log("UNCLASSIFIED=" + rows.filter((r) => r.cat === "未归类").map((r) => r.c).join(","));
console.log("CATCOUNTS=" + JSON.stringify(cats.map((c) => [c, rows.filter((r) => r.cat === c).length])));
console.log("WROTE research/COMPONENT-MASTER-LIST.md lines=" + L.length);
