import React from 'react'

interface MetricCardProps {
  icon: React.ReactNode
  value: string | number
  label: string
  onClick?: () => void
  className?: string
}

const MetricCard: React.FC<MetricCardProps> = ({ icon, value, label, onClick, className }) => {
  return (
    <div className={`metric-card ${className || ''}`} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
      <div className="metric-badge">
        <div className="metric-icon">{icon}</div>
      </div>
      <div className="metric-content">
        <div className="metric-count">{value}</div>
        <div className="metric-label">{label}</div>
      </div>
    </div>
  )
}

export default MetricCard
