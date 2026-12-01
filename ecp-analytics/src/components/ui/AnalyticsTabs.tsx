import React from 'react'

type TabDef = { key: string; label: string; icon?: React.ReactNode }

type Props = {
  tabs: TabDef[]
  active: string
  onChange: (key: string) => void
  className?: string
}

export default function AnalyticsTabs({ tabs, active, onChange, className = '' }: Props) {
  return (
    <div className={`analytics-tabs ${className}`} role="tablist" aria-label="Analytics Tabs">
      {tabs.map((t) => (
        <button
          key={t.key}
          role="tab"
          aria-selected={active === t.key}
          className={`tab-button ${active === t.key ? 'active' : ''}`}
          onClick={(e) => { e.stopPropagation(); onChange(t.key) }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(t.key) } }}
        >
          {t.icon ? <span className="tab-icon">{t.icon}</span> : null}
          <span className="tab-label">{t.label}</span>
        </button>
      ))}
    </div>
  )
}
