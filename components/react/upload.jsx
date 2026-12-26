import { useRef, useState } from "react";
import "../css/upload.css";

/**
 * WineryUI · Upload — Product Studio。
 * 文件上传：拖拽区域、文件选择、文件列表与移除。
 * accept 支持扩展名与 MIME 规则；不匹配的文件被忽略。
 * multiple 为 false 时新选择替换已有列表；onUpload 回传本次接受的文件，onRemove 回传被移除的文件。
 */
const matchesAccept = (file, accept) => {
  if (!accept) return true;
  const rules = accept.split(",").map((rule) => rule.trim().toLowerCase()).filter(Boolean);
  const name = (file.name || "").toLowerCase();
  const type = (file.type || "").toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
};

const formatFileSize = (bytes) => {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return bytes + " B";
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let index = 0;
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024;
    index += 1;
  }
  return Math.round(value * 10) / 10 + " " + units[index];
};

export function Upload({
  accept, multiple = false, disabled = false, onUpload, onRemove,
  hint = "点击或拖拽文件到此处上传", className = "", children, ...rest
}) {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const addFiles = (list) => {
    if (!list) return;
    const accepted = Array.from(list).filter((file) => matchesAccept(file, accept));
    if (!accepted.length) return;
    setFiles((previous) => (multiple ? [...previous, ...accepted] : accepted));
    onUpload?.(accepted);
  };

  const removeFile = (file) => {
    setFiles((previous) => previous.filter((item) => item !== file));
    onRemove?.(file);
  };

  const openPicker = () => {
    if (disabled) return;
    inputRef.current?.click();
  };

  return (
    <div
      {...rest}
      className={[
        "wui-upload",
        dragging ? "wui-upload--dragging" : "",
        disabled ? "wui-upload--disabled" : "",
        className
      ].filter(Boolean).join(" ")}
    >
      <div
        className="wui-upload__dropzone"
        onDragOver={(event) => { event.preventDefault(); if (!disabled) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (disabled) return;
          addFiles(event.dataTransfer?.files);
        }}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openPicker(); }
        }}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
      >
        {children || <span className="wui-upload__hint">{hint}</span>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => { if (disabled) return; addFiles(event.target.files); event.target.value = ""; }}
        style={{ display: "none" }}
      />
      {files.length > 0 ? (
        <ul className="wui-upload__list">
          {files.map((file, index) => (
            <li key={file.name + "-" + index} className="wui-upload__file">
              <span className="wui-upload__file-name">{file.name}</span>
              {file.size !== undefined && file.size !== null ? (
                <span className="wui-upload__file-size">{formatFileSize(file.size)}</span>
              ) : null}
              <button
                type="button"
                className="wui-upload__remove"
                onClick={() => removeFile(file)}
                aria-label={"移除 " + file.name}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
