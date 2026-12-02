import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error(error, info);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container" style={{ padding: "3rem 0", textAlign: "center" }}>
        <h2>Something went wrong</h2>
        <p>Please refresh the page. If it keeps happening, contact us.</p>
        <button className="btn" onClick={() => window.location.reload()}>Refresh</button>
      </div>
    );
  }
}
