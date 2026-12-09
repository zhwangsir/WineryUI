import { createRoot } from "react-dom/client";
import "../../tokens/dist/wineryui.css";
import "./showcase.css";
import "./sidebar.css";
import App from "./App.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

createRoot(document.getElementById("root")).render(<ErrorBoundary><App /></ErrorBoundary>);
