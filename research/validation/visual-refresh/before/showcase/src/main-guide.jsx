import { createRoot } from "react-dom/client";
import Guide from "./Guide.jsx";
import "./showcase.css";
import "./guide.css";
import "../../tokens/dist/wineryui.css";

createRoot(document.getElementById("root")).render(<Guide />);
