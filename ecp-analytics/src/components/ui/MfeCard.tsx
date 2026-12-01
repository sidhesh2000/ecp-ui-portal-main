import React from 'react'

interface MfeCardProps {
  name: string
  count: number
  onClick?: () => void
  color?: string
  className?: string
  active?: boolean
}

const MfeCard: React.FC<MfeCardProps> = ({ name, count, onClick, color, className, active }) => {
  return (
    <button
      className={`mfe-filter ${active ? 'active' : ''} ${className || ''}`}
      onClick={onClick}
      style={{ borderColor: color || undefined }}
    >
      <span className="filter-label">{name}</span>
      <span className="filter-count">{count}</span>
    </button>
  )
}

export default MfeCard
