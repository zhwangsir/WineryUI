import "./theme-init.js";
import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "./showcase.css";
import "./sidebar.css";
import App from "./App.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

// The homepage is local content, not an asynchronous request. Render immediately
// rather than imposing an artificial loading delay or spinner animation.
createRoot(document.getElementById("root")).render(<ErrorBoundary><App /></ErrorBoundary>);
