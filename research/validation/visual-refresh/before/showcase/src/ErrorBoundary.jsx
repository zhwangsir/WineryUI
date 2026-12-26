import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "24px", textAlign: "center" }}>
          <h1 style={{ fontSize: "24px", marginBottom: "16px" }}>出错了</h1>
          <p style={{ fontSize: "16px", marginBottom: "24px" }}>页面加载时发生了错误，请刷新重试。</p>
          <button onClick={() => window.location.reload()} style={{ padding: "8px 16px", cursor: "pointer" }}>
            刷新页面
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}