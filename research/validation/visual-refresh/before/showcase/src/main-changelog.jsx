import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "./sidebar.css";
import "./showcase.css";
import "./changelog.css";
import Changelog from "./Changelog.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

const theme = localStorage.getItem("winery-theme") || "editorial";
document.documentElement.setAttribute("data-winery-theme", theme);

createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <Changelog />
  </ErrorBoundary>
);
