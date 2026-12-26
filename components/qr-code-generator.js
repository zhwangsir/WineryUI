/**
 * WineryUI · QR-code generator — 字节模式，版本 1–10，纠错 L/M/Q/H。
 * 纯 JS 实现，无外部依赖。输出：二维 0/1 矩阵。
 */

// ---- GF(256) arithmetic (primitive polynomial 0x11D) ----
const GF_EXP = new Array(512);
const GF_LOG = new Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x >= 256) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();
const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];

// ---- Reed-Solomon ----
function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const remainder = new Array(ecLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ remainder[0];
    remainder.shift();
    remainder.push(0);
    for (let i = 0; i < ecLen; i++) remainder[i] ^= gfMul(gen[i + 1], factor);
  }
  return remainder;
}

// ---- ECC block table: [version][level] = { totalDC, ecPerBlock, groups: [[count, dcPerBlock], ...] } ----
// Levels: 0=L, 1=M, 2=Q, 3=H
const ECC = [
  // v1
  [{t:19,e:7,g:[[1,19]]},{t:16,e:10,g:[[1,16]]},{t:13,e:13,g:[[1,13]]},{t:9,e:17,g:[[1,9]]}],
  // v2
  [{t:34,e:10,g:[[1,34]]},{t:28,e:16,g:[[1,28]]},{t:22,e:22,g:[[1,22]]},{t:16,e:28,g:[[1,16]]}],
  // v3
  [{t:55,e:15,g:[[1,55]]},{t:44,e:26,g:[[1,44]]},{t:34,e:18,g:[[2,17]]},{t:26,e:22,g:[[2,13]]}],
  // v4
  [{t:80,e:20,g:[[1,80]]},{t:64,e:18,g:[[2,32]]},{t:48,e:26,g:[[2,24]]},{t:36,e:16,g:[[4,9]]}],
  // v5
  [{t:108,e:26,g:[[1,108]]},{t:86,e:24,g:[[2,43]]},{t:62,e:18,g:[[2,15],[2,16]]},{t:46,e:22,g:[[2,11],[2,12]]}],
  // v6
  [{t:136,e:18,g:[[2,68]]},{t:108,e:16,g:[[4,27]]},{t:76,e:24,g:[[4,19]]},{t:60,e:28,g:[[4,15]]}],
  // v7
  [{t:156,e:20,g:[[2,78]]},{t:124,e:18,g:[[4,31]]},{t:88,e:18,g:[[2,14],[4,15]]},{t:66,e:26,g:[[4,13],[1,14]]}],
  // v8
  [{t:194,e:24,g:[[2,97]]},{t:154,e:22,g:[[2,38],[2,39]]},{t:110,e:22,g:[[4,18],[2,19]]},{t:86,e:26,g:[[4,14],[2,15]]}],
  // v9
  [{t:232,e:30,g:[[2,116]]},{t:182,e:22,g:[[3,36],[2,37]]},{t:132,e:20,g:[[4,16],[4,17]]},{t:100,e:24,g:[[4,12],[4,13]]}],
  // v10
  [{t:274,e:18,g:[[2,68],[2,69]]},{t:216,e:26,g:[[4,43],[1,44]]},{t:154,e:24,g:[[6,19],[2,20]]},{t:122,e:28,g:[[6,15],[2,16]]}],
];

const ALIGNMENT = [
  [], [6,18], [6,22], [6,26], [6,30], [6,34], [6,22,38], [6,24,42], [6,26,46], [6,28,50], [6,30,54]
];

// ---- Data encoding (byte mode) ----
function encodeData(text, version, level) {
  const bytes = new TextEncoder().encode(text);
  const totalDC = ECC[version - 1][level].t;
  const ccBits = version <= 9 ? 8 : 16;
  const bits = [];
  const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  push(0b0100, 4); // byte mode
  push(bytes.length, ccBits);
  for (const b of bytes) push(b, 8);
  // Terminator
  const capacity = totalDC * 8;
  const terminatorLen = Math.min(4, capacity - bits.length);
  push(0, terminatorLen);
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);
  // Pad bytes
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < capacity) { push(padBytes[padIdx % 2], 8); padIdx++; }
  // Convert to bytes
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  return data;
}

// ---- Interleave blocks ----
function interleave(data, version, level) {
  const { e, g } = ECC[version - 1][level];
  const blocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [count, dcPerBlock] of g) {
    for (let i = 0; i < count; i++) {
      const block = data.slice(offset, offset + dcPerBlock);
      offset += dcPerBlock;
      blocks.push(block);
      ecBlocks.push(rsEncode(block, e));
    }
  }
  const result = [];
  const maxDC = Math.max(...blocks.map(b => b.length));
  for (let i = 0; i < maxDC; i++) for (const block of blocks) if (i < block.length) result.push(block[i]);
  for (let i = 0; i < e; i++) for (const block of ecBlocks) result.push(block[i]);
  return result;
}

// ---- Matrix construction ----
function buildMatrix(codewords, version) {
  const size = version * 4 + 17;
  // Modules are 0/1; leftover remainder modules must stay light (0), not null.
  const matrix = Array.from({ length: size }, () => new Array(size).fill(0));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

  // Finder patterns
  const placeFinder = (r, c) => {
    for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
      const inInner = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const inBorder = (dr === 0 || dr === 6 || dc === 0 || dc === 6) && dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      matrix[rr][cc] = (inInner || (inBorder && !inInner)) ? 1 : 0;
      reserved[rr][cc] = true;
    }
  };
  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0 ? 1 : 0;
    reserved[6][i] = true;
    matrix[i][6] = i % 2 === 0 ? 1 : 0;
    reserved[i][6] = true;
  }

  // Alignment patterns — ISO 18004 table E.1 gives the centre coordinates, the
  // pattern is drawn at every combination of them except the three that collide
  // with the finder patterns. Centres sitting on the timing row/column are still
  // drawn: they overwrite the timing pattern, and every module they touch has to
  // stay reserved so no data bit is written into them afterwards.
  const align = ALIGNMENT[version - 1];
  const alignFirst = align[0];
  const alignLast = align[align.length - 1];
  for (const r of align) for (const c of align) {
    if (
      (r === alignFirst && c === alignFirst) ||
      (r === alignFirst && c === alignLast) ||
      (r === alignLast && c === alignFirst)
    ) continue;
    for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      matrix[rr][cc] = (dist === 0 || dist === 2) ? 1 : 0;
      reserved[rr][cc] = true;
    }
  }

  // Dark module
  matrix[size - 8][8] = 1;
  reserved[size - 8][8] = true;

  // Format info reserved areas
  for (let i = 0; i < 9; i++) { reserved[8][i] = true; reserved[i][8] = true; }
  for (let i = 0; i < 8; i++) { reserved[8][size - 1 - i] = true; reserved[size - 1 - i][8] = true; }

  // Version info (v7+) — BCH(18,6). Bit 0 sits in the top-left corner of the
  // top-right block, bit 17 in its bottom-right corner, and the bottom-left copy is
  // its transpose (ISO 18004 fig. 26).
  if (version >= 7) {
    const versionBits = getVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = (versionBits >> i) & 1;
      const r = Math.floor(i / 3), c = size - 11 + (i % 3);
      matrix[r][c] = bit;
      reserved[r][c] = true;
      matrix[c][r] = bit;
      reserved[c][r] = true;
    }
  }

  // Data placement
  let bitIdx = 0;
  const bits = [];
  for (const cw of codewords) for (let i = 7; i >= 0; i--) bits.push((cw >> i) & 1);
  
  let col = size - 1;
  let upward = true;
  while (col > 0) {
    if (col === 6) col--; // skip timing column
    const range = upward ? Array.from({length: size}, (_, i) => size - 1 - i) : Array.from({length: size}, (_, i) => i);
    for (const row of range) {
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!reserved[row][c] && bitIdx < bits.length) {
          matrix[row][c] = bits[bitIdx++];
        }
      }
    }
    upward = !upward;
    col -= 2;
  }

  return { matrix, reserved, size };
}

function getVersionBits(version) {
  // BCH(18,6) for version info
  const data = version;
  let bits = data << 12;
  for (let i = 17; i >= 12; i--) {
    if ((bits >> i) & 1) bits ^= 0x1F25 << (i - 12);
  }
  return (data << 12) | bits;
}

// ---- Masking ----
const MASK_FNS = [
  (r, c) => (r + c) % 2 === 0,
  (r, c) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => (r * c) % 2 + (r * c) % 3 === 0,
  (r, c) => ((r * c) % 2 + (r * c) % 3) % 2 === 0,
  (r, c) => ((r + c) % 2 + (r * c) % 3) % 2 === 0,
];

function applyMask(matrix, reserved, size, maskId) {
  const result = matrix.map(row => [...row]);
  const fn = MASK_FNS[maskId];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) {
    if (!reserved[r][c] && fn(r, c)) result[r][c] ^= 1;
  }
  return result;
}

function penaltyScore(matrix, size) {
  let score = 0;
  // Rule 1: runs of 5+ same color
  for (let r = 0; r < size; r++) {
    let count = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r][c] === matrix[r][c - 1]) count++;
      else { if (count >= 5) score += count - 2; count = 1; }
    }
    if (count >= 5) score += count - 2;
  }
  for (let c = 0; c < size; c++) {
    let count = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r][c] === matrix[r - 1][c]) count++;
      else { if (count >= 5) score += count - 2; count = 1; }
    }
    if (count >= 5) score += count - 2;
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) for (let c = 0; c < size - 1; c++) {
    const v = matrix[r][c];
    if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) score += 3;
  }
  // Rule 3: finder-like patterns
  const pattern1 = [1,0,1,1,1,0,1,0,0,0,0];
  const pattern2 = [0,0,0,0,1,0,1,1,1,0,1];
  for (let r = 0; r < size; r++) for (let c = 0; c <= size - 11; c++) {
    const row = matrix[r].slice(c, c + 11);
    if (row.every((v, i) => v === pattern1[i]) || row.every((v, i) => v === pattern2[i])) score += 40;
  }
  for (let c = 0; c < size; c++) for (let r = 0; r <= size - 11; r++) {
    const col = [];
    for (let i = 0; i < 11; i++) col.push(matrix[r + i][c]);
    if (col.every((v, i) => v === pattern1[i]) || col.every((v, i) => v === pattern2[i])) score += 40;
  }
  // Rule 4: dark/light balance
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (matrix[r][c]) dark++;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}

// ---- Format info ----
function placeFormatInfo(matrix, reserved, size, level, maskId) {
  const levelBits = [1, 0, 3, 2]; // L=01, M=00, Q=11, H=10
  const data = (levelBits[level] << 3) | maskId;
  let bits = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((bits >> i) & 1) bits ^= 0x537 << (i - 10);
  }
  const formatBits = ((data << 10) | bits) ^ 0x5412;
  
  // First copy — around the top-left finder pattern: bit 14 (MSB) in (row 8,
  // col 0) down to bit 0 (LSB) in (row 0, col 8) (ISO 18004 fig. 25).
  const positions = [
    [8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]
  ];
  for (let i = 0; i < 15; i++) {
    const bit = (formatBits >> (14 - i)) & 1;
    const [r, c] = positions[i];
    matrix[r][c] = bit;
  }
  // Second copy — split between the bottom-left column and the top-right row, in the
  // very same bit order, so a reader walking either copy reads identical 15 bits.
  //   column 8, rows size-1 … size-7  → bits 14 … 8
  //   row 8, columns size-8 … size-1  → bits 7 … 0
  for (let i = 0; i < 7; i++) matrix[size - 1 - i][8] = (formatBits >> (14 - i)) & 1;
  for (let i = 7; i < 15; i++) matrix[8][size - 8 + (i - 7)] = (formatBits >> (14 - i)) & 1;
}

// ---- Main ----
const LEVEL_NAMES = ["L", "M", "Q", "H"];

export function generateQRCode(text, { level = 1, version } = {}) {
  if (typeof text !== "string") {
    throw new Error(`QR-code: text must be a string, received ${typeof text}.`);
  }
  if (!Number.isInteger(level) || level < 0 || level > 3) {
    throw new Error(
      `QR-code: level must be an integer between 0 and 3 (0=L, 1=M, 2=Q, 3=H), received ${level}.`
    );
  }
  if (version !== undefined && (!Number.isInteger(version) || version < 1 || version > 10)) {
    throw new Error(
      `QR-code: version must be an integer between 1 and 10, received ${version}.`
    );
  }
  // Auto-select minimum version
  let v = version;
  if (!v) {
    const bytes = new TextEncoder().encode(text).length;
    for (let i = 1; i <= 10; i++) {
      const totalDC = ECC[i - 1][level].t;
      const ccBits = i <= 9 ? 8 : 16;
      const needed = 4 + ccBits + bytes * 8;
      if (needed <= totalDC * 8) { v = i; break; }
    }
    if (!v) throw new Error("QR-code: data too large for versions 1-10");
  }
  const bytes = new TextEncoder().encode(text).length;
  const ccBits = v <= 9 ? 8 : 16;
  const capacityBits = ECC[v - 1][level].t * 8;
  if (4 + ccBits + bytes * 8 > capacityBits) {
    throw new Error(
      `QR-code: ${bytes} byte(s) do not fit version ${v} at level ${LEVEL_NAMES[level]} ` +
        `(capacity ${capacityBits / 8} data codewords). Use a higher version or a lower level.`
    );
  }
  const data = encodeData(text, v, level);
  const codewords = interleave(data, v, level);
  const { matrix, reserved, size } = buildMatrix(codewords, v);
  
  // Try all 8 masks, pick lowest penalty
  let best = null, bestScore = Infinity;
  for (let m = 0; m < 8; m++) {
    const masked = applyMask(matrix, reserved, size, m);
    placeFormatInfo(masked, reserved, size, level, m);
    const score = penaltyScore(masked, size);
    if (score < bestScore) { bestScore = score; best = masked; }
  }
  return best;
}
