import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import "../../tokens/dist/wineryui.css";
import "./showcase.css";
import "./sidebar.css";
import App from "./App.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

function LoadingScreen() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      gap: "16px"
    }}>
      <div style={{
        width: "40px",
        height: "40px",
        border: "3px solid var(--winery-border)",
        borderTopColor: "var(--winery-accent)",
        borderRadius: "50%",
        animation: "spin 1s linear infinite"
      }}></div>
      <p style={{ color: "var(--winery-text-muted)", fontSize: "14px" }}>加载中...</p>
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

function AppWithLoading() {
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Simulate loading time
    setTimeout(() => setLoading(false), 500);
  }, []);
  
  if (loading) return <LoadingScreen />;
  return <ErrorBoundary><App /></ErrorBoundary>;
}

createRoot(document.getElementById("root")).render(<AppWithLoading />);
