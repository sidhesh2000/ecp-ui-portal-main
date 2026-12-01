import React from 'react'
import { BrowserRouter as Router } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
// Removed legacy Analytics and EnhancedAnalytics components
import DetailedAnalytics from './components/DetailedAnalytics'
import Dashboard from './components/Dashboard'
import Footer from './components/Footer'
import './App.css'
import './components/ui/theme-dropdown.css'
import EcpPulseHeader from './components/EcpPulseHeader'

// Navigation moved to components/EcpPulseHeader.tsx

const AppContent: React.FC = () => {
  // Compute a basename so the router works when the app is served under a subpath
  const computedBase = (() => {
    try {
      // If Vite provided a base, prefer it when it starts with '/'
      const viteBase = (import.meta as any).env?.BASE_URL
      if (typeof viteBase === 'string' && viteBase.startsWith('/') && viteBase !== '/') return viteBase.replace(/\/$/, '')
    } catch {}

    // Fallback: use the first path segment from the current location (e.g. '/ecp-analytics')
    const parts = window.location.pathname.split('/').filter(Boolean)
    return parts.length > 0 ? `/${parts[0]}` : '/'
  })()

  console.debug('Router basename set to', computedBase)

  const [activeView, setActiveView] = React.useState<string>(() => {
    try {
      const v = localStorage.getItem('ecp_activeView')
      if (v) {
        localStorage.removeItem('ecp_activeView')
        return v
      }
    } catch (err) {}
    return 'dashboard'
  })

  return (
    <Router basename={computedBase}>
      <div className="app">
        <ProtectedRoute>
          <EcpPulseHeader activeView={activeView} setActiveView={setActiveView} />

          <main className="main">
            {activeView === 'dashboard' && <Dashboard />}
            {/* Legacy routes removed */}
            {activeView === 'detailed' && <DetailedAnalytics />}
          </main>

          <Footer />
        </ProtectedRoute>
      </div>
    </Router>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App