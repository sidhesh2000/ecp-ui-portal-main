import { useEffect } from 'react'
import { createPortal } from 'react-dom'

type ToastProps = {
  message: string
  type?: 'success' | 'error' | 'info'
  duration?: number
  onClose?: () => void
}

export default function Toast({ message, type = 'info', duration = 4000, onClose }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(() => onClose && onClose(), duration)
    return () => clearTimeout(t)
  }, [duration, onClose])

  const node = (
    <div className="toast-root">
      <div className={`toast ${type}`} role="status" aria-live="polite">
        <div className="toast-message">{message}</div>
        <button className="toast-close" onClick={() => onClose && onClose()} aria-label="Close">×</button>
      </div>
    </div>
  )

  if (typeof document !== 'undefined') {
    return createPortal(node, document.body)
  }

  return node
}
