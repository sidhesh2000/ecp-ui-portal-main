import React from 'react'

interface ModalProps {
  title?: React.ReactNode
  children: React.ReactNode
  onClose?: () => void
  show?: boolean
  className?: string
}

const Modal: React.FC<ModalProps> = ({ title, children, onClose, show = true, className = '' }) => {
  if (!show) return null
  return (
    <div className={`modal-overlay show`} onClick={onClose}>
      <div className={`modal-content modern ${className}`} onClick={(e) => e.stopPropagation()}>
        {onClose && (
          <button className="modal-float-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        )}
        <div className="modal-header">
          {title && <h3>{title}</h3>}
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export default Modal
