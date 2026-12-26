#!/usr/bin/env node
// 从 CHANGELOG.md 的「组件变更日志」段生成 showcase/public/changelog.xml（RSS 2.0）。
// changelog.html 的 head 与正文都声明了 /changelog.xml 订阅源，但仓库里从来没有这个文件（一直是 404）。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'CHANGELOG.md');
const target = join(root, 'showcase', 'public', 'changelog.xml');

const markdown = readFileSync(source, 'utf8');
const sectionStart = markdown.indexOf('## 组件变更日志');
const section = sectionStart >= 0 ? markdown.slice(sectionStart) : markdown;

const items = [];
let component = null;
for (const line of section.split('\n')) {
  const heading = line.match(/^###\s+(.+?)\s*$/);
  if (heading) {
    component = heading[1];
    continue;
  }
  const entry = line.match(/^-\s+\*\*([^*]+)\*\*\s+\[(\d{4}-\d{2}-\d{2})\]\s+(.+?)\s*$/);
  if (entry && component) {
    items.push({ component, version: entry[1], date: entry[2], desc: entry[3] });
  }
}

if (items.length === 0) {
  throw new Error('CHANGELOG.md 中没有解析到组件变更条目，RSS 源未生成');
}

items.sort((a, b) => b.date.localeCompare(a.date) || a.component.localeCompare(b.component));

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pubDate = (date) => new Date(date + 'T00:00:00Z').toUTCString();

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0">',
  '  <channel>',
  '    <title>WineryUI Changelog</title>',
  '    <link>https://wineryui.com/changelog.html</link>',
  '    <description>WineryUI 组件变更日志</description>',
  '    <language>zh-CN</language>',
  `    <lastBuildDate>${pubDate(items[0].date)}</lastBuildDate>`,
  ...items.map((item) => [
    '    <item>',
    `      <title>${escape(item.component)} ${escape(item.version)}</title>`,
    '      <link>https://wineryui.com/changelog.html</link>',
    `      <guid isPermaLink="false">wineryui-${escape(item.component)}-${escape(item.version)}-${item.date}</guid>`,
    `      <pubDate>${pubDate(item.date)}</pubDate>`,
    `      <description>${escape(item.desc)}</description>`,
    '    </item>',
  ].join('\n')),
  '  </channel>',
  '</rss>',
  '',
].join('\n');

writeFileSync(target, xml, 'utf8');
console.log(`changelog.xml: ${items.length} 条变更`);
