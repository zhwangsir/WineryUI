import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "../../components/css/button.css";
import "../../components/css/link.css";
import "../../components/css/section-label.css";
import "../../components/css/badge.css";
import "./showcase.css";
import "./sidebar.css";
import "./ecosystem.css";
import Ecosystem from "./Ecosystem.jsx";

const stored = localStorage.getItem("winery-theme");
if (stored) document.documentElement.setAttribute("data-winery-theme", stored);

createRoot(document.getElementById("root")).render(<Ecosystem />);
