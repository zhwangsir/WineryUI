import { useState, useEffect, useRef, useCallback } from "react";
import "../css/image.css";

/**
 * WineryUI · Image — 图片：加载占位 / 错误回退 / 点击预览（缩放、旋转、关闭）。
 * 对标 antd Image / Element Plus el-image。
 * 预览可由点击或键盘（Enter / Space）打开，Escape 关闭并归还焦点。
 */

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Image({
  src,
  alt = "",
  width,
  height,
  fit = "fill",
  loading = "lazy",
  preview = true,
  placeholder,
  fallback,
  onLoad,
  onError,
  onClick,
  className,
  style,
  ...rest
}) {
  const [status, setStatus] = useState("loading");
  const [useFallback, setUseFallback] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const imgRef = useRef(null);
  const closeBtnRef = useRef(null);
  const triggerRef = useRef(null);
  const previewRef = useRef(null);

  const handleLoad = useCallback(
    (e) => {
      setStatus("loaded");
      onLoad?.(e);
    },
    [onLoad]
  );

  const handleError = useCallback(
    (e) => {
      if (fallback && !useFallback) {
        setUseFallback(true);
      } else {
        setStatus("error");
      }
      onError?.(e);
    },
    [fallback, useFallback, onError]
  );

  // 换源后回到加载态；命中缓存时浏览器可能先于监听触发 load，这里补一次完成判定。
  useEffect(() => {
    setStatus("loading");
    setUseFallback(false);
    const node = imgRef.current;
    if (node && node.complete && node.naturalWidth > 0) setStatus("loaded");
  }, [src]);

  const previewable = Boolean(preview) && status === "loaded";

  const openPreview = useCallback(() => {
    if (!previewable) return;
    triggerRef.current = document.activeElement ?? imgRef.current;
    setPreviewOpen(true);
    setScale(1);
    setRotation(0);
  }, [previewable]);

  const closePreview = useCallback(() => {
    setPreviewOpen(false);
    const target = triggerRef.current;
    if (target && typeof target.focus === "function" && document.contains(target)) {
      target.focus();
    } else {
      imgRef.current?.focus?.();
    }
  }, []);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePreview();
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = previewRef.current;
      if (!dialog) return;
      const focusable = Array.from(dialog.querySelectorAll(FOCUSABLE));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    closeBtnRef.current?.focus();
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [previewOpen, closePreview]);

  const zoomIn = () => setScale((s) => Math.min(s * 1.2, 5));
  const zoomOut = () => setScale((s) => Math.max(s / 1.2, 0.2));
  const rotate = () => setRotation((r) => r + 90);
  const reset = () => {
    setScale(1);
    setRotation(0);
  };

  const imgStyle = { width, height, objectFit: fit, ...style };
  const placeholderStyle = { width, height };

  return (
    <>
      <div className={["wui-image", className].filter(Boolean).join(" ")}>
        <img
          {...rest}
          ref={imgRef}
          className={["wui-image__img", previewable && "wui-image__img--previewable"].filter(Boolean).join(" ")}
          src={useFallback ? fallback : src}
          alt={alt}
          loading={loading}
          style={imgStyle}
          onLoad={handleLoad}
          onError={handleError}
          onClick={(event) => {
            onClick?.(event);
            if (previewable) openPreview();
          }}
          onKeyDown={(event) => {
            if (!previewable) return;
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openPreview();
            }
          }}
          role={previewable ? "button" : undefined}
          tabIndex={previewable ? 0 : undefined}
          aria-haspopup={previewable ? "dialog" : undefined}
        />
        {status === "loading" && (
          <div className="wui-image__placeholder" style={placeholderStyle}>
            {placeholder}
          </div>
        )}
        {status === "error" && (
          <div className="wui-image__placeholder wui-image__placeholder--error" style={placeholderStyle}>
            {placeholder || "加载失败"}
          </div>
        )}
      </div>
      {previewOpen && (
        <div
          ref={previewRef}
          className="wui-image__preview"
          role="dialog"
          aria-modal="true"
          aria-label="图片预览"
          onClick={closePreview}
        >
          <div
            className="wui-image__preview-content"
            style={{ transform: `scale(${scale}) rotate(${rotation}deg)` }}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={src} alt={alt} />
          </div>
          <div className="wui-image__preview-toolbar" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="wui-image__preview-btn" onClick={zoomOut} aria-label="缩小">
              −
            </button>
            <button type="button" className="wui-image__preview-btn" onClick={zoomIn} aria-label="放大">
              +
            </button>
            <button type="button" className="wui-image__preview-btn" onClick={rotate} aria-label="旋转">
              ↻
            </button>
            <button type="button" className="wui-image__preview-btn" onClick={reset} aria-label="重置">
              ⟲
            </button>
            <button
              type="button"
              ref={closeBtnRef}
              className="wui-image__preview-btn"
              onClick={closePreview}
              aria-label="关闭"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Image;
