import { useNavigate } from 'react-router-dom'
import type { FallbackProps } from 'react-error-boundary'
import './error-fallback.scss'
import type { JSX } from 'react'

const ErrorFallback = ({
  error,
  resetErrorBoundary
}: FallbackProps): JSX.Element => {
  const navigate = useNavigate()

  return (
    <div className="error-page">
      <div className="error-card" style={{ maxWidth: '850px', width: '90%', textAlign: 'left' }}>
        <div className="error-icon" style={{ textAlign: 'center' }}>⚠️</div>

        <h1 className="error-title" style={{ textAlign: 'center' }}>Something went wrong</h1>

        <div style={{ margin: '16px 0', padding: '12px', background: '#fff1f0', border: '1px solid #ffa39e', borderRadius: '4px' }}>
          <strong style={{ color: '#cf1322' }}>Error Details:</strong>
          <p style={{ margin: '8px 0 0', color: '#cf1322', wordBreak: 'break-word', fontFamily: 'monospace' }}>
            {(error as any)?.message || String(error)}
          </p>
        </div>

        {(error as any)?.stack && (
          <pre style={{ maxHeight: '250px', overflow: 'auto', background: '#f5f5f5', padding: '10px', fontSize: '11px', whiteSpace: 'pre-wrap', borderRadius: '4px' }}>
            {(error as any).stack}
          </pre>
        )}

        <div className="error-actions" style={{ justifyContent: 'center' }}>
          <button
            className="btn primary"
            onClick={resetErrorBoundary}
          >
            Try Again
          </button>

          <button
            className="btn secondary"
            onClick={() => navigate('/dashboard')}
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}

export default ErrorFallback
