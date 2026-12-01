import { useState } from 'react'

type Filters = {
  id?: string
  mfe?: string
  type?: string
  session_id?: string
  user_id?: string
  client_ip?: string
  datetime_from?: string
  datetime_to?: string
  combineInteractionEvents?: boolean
}

type FieldDef = {
  key: keyof Filters
  label?: string
  type?: 'text' | 'select' | 'date' | 'checkbox'
  options?: string[]
}

type Props = {
  initial?: Filters
  onApply: (f: Filters, force?: boolean) => void
  onReset?: () => void
  fields?: FieldDef[]
}

const defaultFields: FieldDef[] = [
  { key: 'id', label: 'Event ID', type: 'text' },
  { key: 'mfe', label: 'MFE', type: 'select', options: ['all', 'portal', 'compute', 'storage', 'network', 'identity'] },
  // User requested visible values: all, page_views, interaction, error
  { key: 'type', label: 'Type', type: 'select', options: ['All', 'Page Views', 'Interaction', 'Error', 'Login'] },
  { key: 'session_id', label: 'Session ID', type: 'text' },
  { key: 'client_ip', label: 'IP Address', type: 'text' },
  { key: 'datetime_from', label: 'From Date', type: 'date' },
  { key: 'datetime_to', label: 'To Date', type: 'date' },
  { key: 'combineInteractionEvents', label: 'Combine Click & Interaction', type: 'checkbox' }
]

export default function AdvancedSearch({ initial = {}, onApply, onReset, fields }: Props) {
  const [filters, setFilters] = useState<Filters>(initial)

  const apply = (e?: any) => { e && e.stopPropagation(); onApply(filters, true) }
  const reset = (e?: any) => { e && e.stopPropagation(); setFilters({} as Filters); if (onReset) onReset(); onReset && onReset() }

  const fieldDefs = fields && fields.length ? fields : defaultFields

  const renderField = (f: FieldDef) => {
    const val = (filters as any)[f.key]
    switch (f.type) {
      case 'select':
        // For the `type` field we present user-facing values (e.g. 'page_views') but map to server API values ('page_view')
        if (f.key === 'type') {
          const current = (val === 'page_view') ? 'Page Views' : (val || 'all')
          return (
            <select className="adv-select" value={current} onChange={e => {
              const v = e.target.value
              if (v === 'All') return setFilters({ ...filters, [f.key]: undefined })
              if (v === 'Page Views') return setFilters({ ...filters, [f.key]: 'page_view' })
              return setFilters({ ...filters, [f.key]: v })
            }}>
              {(f.options || []).map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          )
        }
        return (
          <select className="adv-select" value={val ?? (f.options && f.options[0]) ?? ''} onChange={e => setFilters({ ...filters, [f.key]: e.target.value === 'all' ? undefined : e.target.value })}>
            {(f.options || []).map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        )
      case 'date':
        return <input className="adv-input" type="date" value={val || ''} onChange={e => setFilters({ ...filters, [f.key]: e.target.value })} />
      case 'checkbox':
        return <label className="checkbox-row"><input type="checkbox" checked={!!val} onChange={e => setFilters({ ...filters, [f.key]: e.target.checked })} /> <span>{f.label}</span></label>
      default:
        return <input className="adv-input" value={val || ''} onChange={e => setFilters({ ...filters, [f.key]: e.target.value })} />
    }
  }

  return (
    <div className="advanced-search-panel">
      <div className="advanced-grid">
        {fieldDefs.map(fd => (
          fd.type === 'checkbox' ? (
            <div key={String(fd.key)} className="adv-checkbox">{renderField(fd)}</div>
          ) : (
            <label key={String(fd.key)} className="adv-label">{fd.label || String(fd.key)}
              {renderField(fd)}
            </label>
          )
        ))}
      </div>

      <div className="advanced-actions">
        <button className="btn btn-primary" onClick={(e) => apply(e)}>Apply</button>
        <button className="btn btn-outline" onClick={(e) => reset(e)} style={{ marginLeft: 8 }}>Reset</button>
      </div>
    </div>
  )
}

