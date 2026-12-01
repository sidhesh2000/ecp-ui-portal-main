import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import '../styles/login.css'

const Login: React.FC = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  React.useEffect(() => {
    try {
      const stored = Number(localStorage.getItem('ecp_theme')) || 1
      // remove any existing theme-* classes
      const classes = Array.from(document.body.classList).filter(c => c.startsWith('theme-'))
      classes.forEach(c => document.body.classList.remove(c))

      if (stored === 0) {
        // apply custom inline variables if present
        const p = localStorage.getItem('ecp_theme_custom_primary') || '#3b82f6'
        const s = localStorage.getItem('ecp_theme_custom_secondary') || '#60a5fa'
        document.body.style.setProperty('--primary', p)
        document.body.style.setProperty('--secondary', s)
        document.body.style.setProperty('--accent', p)
        document.body.style.setProperty('--accent-gradient', `linear-gradient(135deg, ${p}, ${s})`)
        document.body.style.setProperty('--header-bg', `linear-gradient(135deg, ${p}, ${s})`)
        document.body.style.setProperty('--footer-bg', `linear-gradient(135deg, ${s}, ${p})`)
        document.body.style.setProperty('--header-text', '#ffffff')
        document.body.style.setProperty('--footer-text', '#f3f4f6')
        // apply extended vars used across the app
        document.body.style.setProperty('--card-bg', '#ffffff')
        document.body.style.setProperty('--card-bg-2', '#f8fafc')
        document.body.style.setProperty('--metric-text', '#062031')
        document.body.style.setProperty('--metric-subtext', '#4b6670')
        document.body.style.setProperty('--page-bg', `linear-gradient(135deg,#ffffff, ${s})`)
        document.body.style.setProperty('--card-border', 'rgba(2,6,23,0.04)')
        document.body.style.setProperty('--brand-color', '#062031')
        document.body.style.setProperty('--text-muted', '#4b6670')
        document.body.style.setProperty('--input-border', '#e6eef8')
        document.body.style.setProperty('--input-bg', '#ffffff')
        document.body.style.setProperty('--sidebar-bg', `linear-gradient(180deg, ${p}10, ${s}10)`) 
        document.body.style.setProperty('--sidebar-text', '#e6eef8')
        document.body.style.setProperty('--sidebar-icon', s)
        document.body.style.setProperty('--sidebar-accent', p)
      } else {
        document.body.classList.add(`theme-${stored}`)
        // clear inline custom vars if any
        document.body.style.removeProperty('--primary')
        document.body.style.removeProperty('--secondary')
        document.body.style.removeProperty('--accent')
        document.body.style.removeProperty('--accent-gradient')
        document.body.style.removeProperty('--header-bg')
        document.body.style.removeProperty('--footer-bg')
        document.body.style.removeProperty('--header-text')
        document.body.style.removeProperty('--footer-text')
      }
    } catch {}
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Simulate a small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500))

    const success = login(username, password)
    
    if (!success) {
      setError('Invalid username or password')
      setPassword('')
    }
    
    setLoading(false)
  }

  return (
    <div className="ecp-login-page">
      <div className="ecp-login-wrap">
        <div className="ecp-login-card">
          <div className="ecp-login-left">
            <div className="ecp-login-brand">
              <h2 className="ecp-login-title">ECP Pulse</h2>
              <p className="ecp-login-sub" style={{ color: 'var(--brand-color, #062031)' }}>
                Sign in to access your ECP Portal analytics dashboard
              </p>
            </div>

            <div className="ecp-form-panel">
              <form onSubmit={handleSubmit} className="ecp-login-form">
                {error && <div className="ecp-login-error">{error}</div>}

                <label className="ecp-label">Username</label>
                <input
                  className="ecp-input"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  disabled={loading}
                  required
                />

                <label className="ecp-label">Password</label>
                <input
                  className="ecp-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  required
                />

                <button type="submit" className={`ecp-submit ${loading ? 'loading' : ''}`} disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            </div>
          </div>

          <div className="ecp-login-right">
            <div className="ecp-login-visual">
              <img src="logos/login-full-logo.jpg" alt="ECP Pulse" className="ecp-right-logo" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login