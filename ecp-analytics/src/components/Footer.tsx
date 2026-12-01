import React, { useState } from 'react'
import { clearAllData } from '../services/api'

const Footer: React.FC = () => {
  const [showClearModal, setShowClearModal] = useState(false)
  const [password, setPassword] = useState('')
  const [clearing, setClearing] = useState(false)

  const handleClearData = async () => {
    if (password !== 'Tcs@12345') {
      alert('Incorrect password!')
      return
    }

    try {
      setClearing(true)
      await clearAllData(password)
      alert('All analytics data has been cleared successfully!')
      window.location.reload()
    } catch (err) {
      alert('Error clearing data. Please try again.')
    } finally {
      setClearing(false)
      setShowClearModal(false)
      setPassword('')
    }
  }

  const currentVersion = '1.0.0'
  const lastUpdated = new Date().toLocaleString()
  const todayParam = (() => {
    const d = new Date()
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${dd}`
  })()

  return (
    <>
      <footer className="app-footer">
        <div className="footer-container">
          <div className="footer-section">
            <h4>ECP Pulse Dashboard</h4>
            <p>Version: {currentVersion}</p>
            <p>Last Updated: {lastUpdated}</p>
            <p>Real-time analytics for ECP platform monitoring and insights.</p>
          </div>
          
          <div className="footer-section">
            <h4>API Endpoints</h4>
            <ul className="footer-links">
              {(() => {
                // Build base URL for footer links:
                // - If API_BASE_URL or vite/process env provided, prefer that
                // - Otherwise derive from the current window location:
                //   * For localhost use `${origin}/api`
                //   * For other hosts use `${origin}/${firstPathPart}/ecp-gateway/mock` (if app served under a path include the first segment)
                // Simplified base URL logic: localhost -> /api, otherwise -> /ecp-gateway/mock
                let baseHref = ''
                try {
                  const origin = window.location.origin
                  const hostname = window.location.hostname || ''
                  const isLocal = hostname.includes('localhost') || hostname === '127.0.0.1' || hostname === ''
                  baseHref = isLocal ? `${origin}/api` : `${origin}/ecp-gateway/mock`
                } catch (err) {
                  baseHref = '/api'
                }

                const mk = (p: string) => {
                  const cleanBase = String(baseHref).replace(/\/$/, '')
                  return `${cleanBase}${p.startsWith('/') ? p : '/' + p}`
                }
                return (
                  <>
                    <li><a href={mk('/analytics/summary')} target="_blank" rel="noopener noreferrer">{'/api/analytics/summary'}</a></li>
                    <li><a href={mk(`/analytics/charts/timeline?date=${todayParam}`)} target="_blank" rel="noopener noreferrer">{'/api/analytics/charts/timeline'}</a></li>
                    <li><a href={mk('/analytics/detailed/events')} target="_blank" rel="noopener noreferrer">{'/api/analytics/detailed/events (POST)'}</a></li>
                    <li><a href={mk('/analytics/daily-stats?days=7')} target="_blank" rel="noopener noreferrer">{'/api/analytics/daily-stats'}</a></li>
                    <li><a href={mk(`/analytics/daily-stats/download?date=${todayParam}`)} target="_blank" rel="noopener noreferrer">{'/api/analytics/daily-stats/download'}</a></li>
                    <li><a href={mk('/analytics/config')} target="_blank" rel="noopener noreferrer">{'/api/analytics/config'}</a></li>
                    <li><a href={mk('/analytics/storage')} target="_blank" rel="noopener noreferrer">{'/api/analytics/storage'}</a></li>
                  </>
                )
              })()}
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Documentation</h4>
            <ul className="footer-links">
              <li><a href="user-guide-api.html" target="_blank" rel="noopener noreferrer">API Documentation</a></li>
              <li>
                <a
                  href={`user-guide.html`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  User Guide
                </a>
              </li>
              <li><a href="/#" target="_blank" rel="noopener noreferrer">Changelog</a></li>
            </ul>
          </div>
          
          <div className="footer-section">
            <h4>Data Management</h4>
            <p>Manage your analytics data and configuration settings.</p>
            <button 
              className="clear-data-btn"
              onClick={() => setShowClearModal(true)}
            >
              🗑️ Clear All Data
            </button>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2026 ECP Pulse Dashboard. Built with React + TypeScript.</p>
        </div>
      </footer>

      {/* Clear Data Modal */}
      {showClearModal && (
        <div className="clear-data-modal">
          <div className="clear-data-modal-content">
            <h3>⚠️ Clear All Analytics Data</h3>
            <p>
              This action will permanently delete all analytics data including:
            </p>
            <ul>
              <li>• All event records</li>
              <li>• Page view statistics</li>
              <li>• Click tracking data</li>
              <li>• Login statistics</li>
            </ul>
            <p>
              <strong>This action cannot be undone!</strong>
            </p>
            <p>
              Please enter the admin password to confirm:
            </p>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password..."
              onKeyPress={(e) => e.key === 'Enter' && handleClearData()}
            />
            
            <div className="clear-data-modal-actions">
              <button 
                className="btn btn-cancel"
                onClick={() => {
                  setShowClearModal(false)
                  setPassword('')
                }}
                disabled={clearing}
              >
                Cancel
              </button>
              <button 
                className="btn btn-confirm"
                onClick={handleClearData}
                disabled={clearing || !password}
              >
                {clearing ? 'Clearing...' : 'Clear All Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Footer