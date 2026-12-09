import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "./showcase.css";
import "./sidebar.css";
import "./docs.css";
import Docs from "./Docs.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

// 跟随 Showcase 已选主题（同一 localStorage 键）
const stored = localStorage.getItem("winery-theme");
if (stored) document.documentElement.setAttribute("data-winery-theme", stored);

createRoot(document.getElementById("root")).render(<ErrorBoundary><Docs /></ErrorBoundary>);
