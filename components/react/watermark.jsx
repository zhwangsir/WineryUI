import { useEffect, useMemo, useRef, useState } from "react";
import "../css/watermark.css";

const DEFAULT_GAP = [120, 100];

function normalizeGap(gap) {
  const x = Array.isArray(gap) && Number.isFinite(gap[0]) ? gap[0] : DEFAULT_GAP[0];
  const y = Array.isArray(gap) && Number.isFinite(gap[1]) ? gap[1] : DEFAULT_GAP[1];
  return [x, y];
}

/**
 * WineryUI · Watermark — 水印：Canvas 生成重复纹理覆盖层。
 * 对标 antd Watermark。
 * props: content（字符串或字符串数组）, image, width, height, rotate, fontSize, fontColor,
 * fontFamily（缺省读取主题 --winery-font-body）, zIndex, gap（[x, y]）, onRemove（覆盖层被移除时回调）。
 * content 与 image 都为空时不生成纹理；图片加载失败降级为无水印。
 */
export function Watermark({
  content = "",
  image,
  width = 120,
  height = 60,
  rotate = -22,
  fontSize = 16,
  fontColor = "rgba(0,0,0,0.15)",
  fontFamily,
  zIndex = 10,
  gap = [120, 100],
  onRemove,
  children,
  className,
  style,
  ...rest
}) {
  const [dataUrl, setDataUrl] = useState("");
  const overlayRef = useRef(null);
  const containerRef = useRef(null);
  const onRemoveRef = useRef(onRemove);
  onRemoveRef.current = onRemove;
  const [gapX, gapY] = normalizeGap(gap);

  const contentKey = useMemo(
    () => (Array.isArray(content) ? content.join("\n") : String(content ?? "")),
    [content]
  );

  useEffect(() => {
    if (!contentKey && !image) {
      setDataUrl("");
      return undefined;
    }
    let active = true;
    const canvas = document.createElement("canvas");
    const totalW = width + gapX;
    const totalH = height + gapY;
    canvas.width = totalW;
    canvas.height = totalH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setDataUrl("");
      return undefined;
    }
    ctx.translate(totalW / 2, totalH / 2);
    ctx.rotate((rotate * Math.PI) / 180);

    if (image) {
      const img = new window.Image();
      img.onload = () => {
        if (!active) return;
        ctx.drawImage(img, -width / 2, -height / 2, width, height);
        setDataUrl(canvas.toDataURL());
      };
      img.onerror = () => {
        if (!active) return;
        setDataUrl("");
      };
      img.src = image;
    } else {
      const themeFont = containerRef.current
        ? getComputedStyle(containerRef.current).getPropertyValue("--winery-font-body").trim()
        : "";
      ctx.font = `${fontSize}px ${fontFamily || themeFont || "sans-serif"}`;
      ctx.fillStyle = fontColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lines = contentKey ? contentKey.split("\n") : [];
      const lineHeight = fontSize * 1.5;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, index) => {
        ctx.fillText(line, 0, startY + index * lineHeight);
      });
      setDataUrl(canvas.toDataURL());
    }
    return () => {
      active = false;
    };
  }, [contentKey, image, width, height, rotate, fontSize, fontColor, fontFamily, gapX, gapY]);

  useEffect(() => {
    if (!onRemoveRef.current || !containerRef.current) return undefined;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.removedNodes) {
          if (node === overlayRef.current) {
            onRemoveRef.current?.();
            return;
          }
        }
      }
    });
    observer.observe(containerRef.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [onRemove]);

  const cls = ["wui-watermark", className].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={containerRef} className={cls} style={style}>
      {children}
      {dataUrl && (
        <div
          ref={overlayRef}
          className="wui-watermark__overlay"
          style={{ zIndex, backgroundImage: `url(${dataUrl})` }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default Watermark;
