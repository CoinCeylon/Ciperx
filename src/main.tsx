import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

class Boundary extends React.Component<React.PropsWithChildren, { error?: string }> {
  state: { error?: string } = {};
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    if (this.state.error)
      return (
        <main className="loading">
          <h1>AidPass couldn’t start</h1>
          <p>{this.state.error}</p>
          <button
            className="button"
            onClick={() => {
              localStorage.removeItem('aidpass:sandbox:v1');
              location.reload();
            }}
          >
            Reset local demonstration
          </button>
        </main>
      );
    return this.props.children;
  }
}
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Boundary>
      <App />
    </Boundary>
  </React.StrictMode>,
);
