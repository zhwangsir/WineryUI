import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "../../components/css/button.css";
import "../../components/css/link.css";
import "../../components/css/section-label.css";
import "../../components/css/checkbox.css";
import "../../components/css/switch.css";
import "../../components/css/hairline-card.css";
import "../../components/css/tooltip.css";
import "./showcase.css";
import "./sidebar.css";
import "./motion.css";
import "./motion-extra.css";
import "./motion-extra-page.css";
import Motion from "./Motion.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

const stored = localStorage.getItem("winery-theme");
if (stored) document.documentElement.setAttribute("data-winery-theme", stored);

createRoot(document.getElementById("root")).render(<ErrorBoundary><Motion /></ErrorBoundary>);
