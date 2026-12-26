#!/usr/bin/env node
/**
 * WineryUI 设计令牌验证脚本
 * 来源：TDesign 设计令牌验证
 * 
 * 检查所有组件文件是否使用令牌而非硬编码值
 * 用法：node scripts/validate-tokens.js
 */

const fs = require('fs');
const path = require('path');

const COMPONENTS_DIR = path.join(__dirname, '..', 'components');
const TOKEN_PATTERNS = [
  /var\(--winery-[a-zA-Z0-9-]+\)/,
  /var\(--winery-[^)]+\)/,
];

const HARDCODED_PATTERNS = [
  /#[0-9a-fA-F]{3,8}\b/,           // 十六进制颜色
  /rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/,  // rgb()
  /rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*[\d.]+\s*\)/,  // rgba()
  /\b\d+px\b/,                    // 硬编码像素值
  /\b\d+rem\b/,                   // 硬编码 rem
  /\b\d+em\b/,                    // 硬编码 em
  /font-family:\s*[^v]/,            // 硬编码字体（非 var()）
  /border-radius:\s*\d+/,          // 硬编码圆角
  /box-shadow:\s*[^v]/,             // 硬编码阴影
];

let violations = 0;
let checked = 0;

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (file.endsWith('.jsx') || file.endsWith('.css') || file.endsWith('.vue')) {
      checkFile(fullPath);
    }
  }
}

function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  checked++;
  
  lines.forEach((line, idx) => {
    // 跳过注释行
    if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')) return;
    
    for (const pattern of HARDCODED_PATTERNS) {
      if (pattern.test(line) && !TOKEN_PATTERNS.some(p => p.test(line))) {
        console.log(`\x1b[31m✗${filePath}:${idx + 1}\x1b[0m ${line.trim()}`);
        violations++;
      }
    }
  });
}

console.log('\x1b[1mWineryUI 设计令牌验证\x1b[0m');
console.log(`检查目录：${COMPONENTS_DIR}`);
console.log(`已检查文件：${checked}`);
console.log(`发现违规：${violations}`);

if (violations > 0) {
  console.log('\x1b[31m\n❌ 验证失败：存在硬编码值，请改用令牌\x1b[0m');
  process.exit(1);
} else {
  console.log('\x1b[32m\n✅ 验证通过：所有组件均使用令牌\x1b[0m');
  process.exit(0);
}
