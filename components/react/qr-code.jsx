import { useMemo } from "react";
import { generateQRCode } from "../qr-code-generator.js";
import "../css/qr-code.css";

/**
 * WineryUI · QR-code — 二维码：将文本编码为 QR 码 SVG。
 * 对标 antd QRCode / Element Plus el-qr-code。
 * props: value（默认空串）, size（默认 128）, level（L/M/Q/H，默认 M）, margin（静区，默认 4）, bgColor, fgColor。
 * 内容超出版本 1–10 的容量时降级为错误占位，不抛出异常打断渲染。
 */
const LEVEL_MAP = { L: 0, M: 1, Q: 2, H: 3 };

export function QRCode({
  value = "",
  size = 128,
  level = "M",
  margin = 4,
  bgColor = "#ffffff",
  fgColor = "#000000",
  className,
  style,
  ...rest
}) {
  const { cells, total, failed } = useMemo(() => {
    try {
      const matrix = generateQRCode(value, { level: LEVEL_MAP[level] ?? 1 });
      const filled = [];
      matrix.forEach((row, r) => row.forEach((cell, c) => {
        if (cell) filled.push({ r, c });
      }));
      return { cells: filled, total: matrix.length + margin * 2, failed: false };
    } catch {
      return { cells: [], total: 0, failed: true };
    }
  }, [value, level, margin]);

  const cls = ["wui-qr-code", className].filter(Boolean).join(" ");

  if (failed) {
    return (
      <div {...rest} className={`${cls} wui-qr-code--error`} style={style} role="img" aria-label="二维码生成失败">
        <span className="wui-qr-code__error">内容过长，无法生成二维码</span>
      </div>
    );
  }

  return (
    <div {...rest} className={cls} style={style}>
      <svg width={size} height={size} viewBox={`0 0 ${total} ${total}`} role="img" aria-label={`QR code: ${value}`}>
        <rect width={total} height={total} fill={bgColor} />
        {cells.map((cell) => (
          <rect key={`${cell.r}-${cell.c}`} x={cell.c + margin} y={cell.r + margin} width={1} height={1} fill={fgColor} />
        ))}
      </svg>
    </div>
  );
}

export default QRCode;
