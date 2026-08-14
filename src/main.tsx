import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

type ErrorBoundaryState = {
  hasError: boolean
}

class AppErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    console.error('App crashed:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#F3F4F6', fontFamily: 'Inter, -apple-system, sans-serif', padding: '24px' }}>
          <div style={{ maxWidth: '420px', width: '100%', background: '#fff', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '20px', textAlign: 'center' }}>
            <h1 style={{ margin: 0, fontSize: '18px', color: '#111827' }}>Something went wrong</h1>
            <p style={{ margin: '8px 0 0', color: '#6B7280', fontSize: '14px' }}>Please reload the app. If this continues, contact support.</p>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
)
