import React from 'react'
import './logo.css'

interface LogoProps {
  size?: number
  className?: string
}

const Logo: React.FC<LogoProps> = ({ size = 56, className = '' }) => {
  const s = Math.max(24, size)
  return (
    <div className={`branding-logo-wrapper ${className}`} style={{ display: 'inline-flex', alignItems: 'center' }} aria-hidden>
      <img src="logos/tcs-logo.svg" alt="ECP Pulse logo" style={{ height: s, width: 'auto', display: 'block' }} />
    </div>
  )
}

export default Logo
