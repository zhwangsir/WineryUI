import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "./showcase.css";
import "./sidebar.css";
import "./theme-editor.css";
import ThemeEditor from "./ThemeEditor.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

// 读取定制配置（独立键 winery-theme-custom：{ base, overrides }）
const initial = (() => {
  try {
    return JSON.parse(localStorage.getItem("winery-theme-custom") || "null");
  } catch {
    return null;
  }
})();
if (initial && initial.base) document.documentElement.setAttribute("data-winery-theme", initial.base);

createRoot(document.getElementById("root")).render(<ErrorBoundary><ThemeEditor initial={initial} /></ErrorBoundary>);
