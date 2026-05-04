import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

class StartupBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('ImageFX Loop Studio failed to start:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <main className="startupError">
          <h1>ImageFX Loop Studio</h1>
          <p>The app crashed during startup.</p>
          <pre>{this.state.error.message}</pre>
        </main>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('ImageFX Loop Studio could not start: missing #root element in index.html.');
}

rootElement.innerHTML = '<div class="bootText">Starting ImageFX Loop Studio...</div>';

createRoot(rootElement).render(
  <React.StrictMode>
    <StartupBoundary>
      <App />
    </StartupBoundary>
  </React.StrictMode>
);
