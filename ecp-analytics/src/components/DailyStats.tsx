import React, { useEffect, useState } from 'react'
import { fetchNewDailyStats, downloadDailyStatsCsvUrl } from '../services/api'
import DataTable from './ui/DataTable'
import PageHeader from './ui/PageHeader'
import Button from './ui/Button'

const DAYS_OPTIONS = [7, 15, 30]

const DailyStats: React.FC = () => {
  const [days, setDays] = useState<number>(7)
  const [loading, setLoading] = useState<boolean>(false)
  const [daily, setDaily] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = async (d = days) => {
    try {
      setLoading(true)
      setError(null)
      const resp = await fetchNewDailyStats(d)
      // resp.daily_stats expected
      setDaily(resp.daily_stats || null)
    } catch (err: any) {
      setError(err?.message || 'Failed to load daily stats')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(days) }, [days])

  const rows = daily ? Object.entries(daily).map(([date, vals]) => ({ date, ...vals })) : []

  const columns = [
    { key: 'date', label: 'Date', render: (r:any) => r.date },
    { key: 'total_events', label: 'Total\u00A0Events', render: (r:any) => r.total_events, width: '140px' },
    { key: 'page_views', label: 'Page Views', render: (r:any) => r.page_views, width: '120px' },
    { key: 'interactions', label: 'Interactions', render: (r:any) => r.interactions, width: '120px' },
    { key: 'logins', label: 'Logins', render: (r:any) => r.logins, width: '100px' },
    { key: 'actions', label: 'Actions', render: (r:any) => (
        <div style={{ display: 'flex', gap: 8 }}>
        <Button variant="primary" className="btn-sm" onClick={() => { window.open(downloadDailyStatsCsvUrl(r.date), '_blank') }}>Download CSV</Button>
      </div>
    ), width: '160px' }
  ]

  return (
    <div className="daily-stats">
      <PageHeader
        title={<><span className="title-icon">📅</span>Daily Stats</>}
        subtitle={<>Date-wise summary for the selected range</>}
        actions={(
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <select className="days-select" value={days} onChange={(e) => setDays(parseInt(e.target.value || '7', 10))}>
                {DAYS_OPTIONS.map(d => <option key={d} value={d}>Last {d} days</option>)}
              </select>
            </div>
        )}
      />

      <div style={{ marginTop: 12 }} />

      {loading ? (
        <div className="modern-loading">Loading daily stats...</div>
      ) : error ? (
        <div className="modern-error"><div className="error-icon">⚠️</div><h3>Error</h3><p>{error}</p></div>
      ) : (
        <div className="enhanced-table">
          <DataTable
            columns={columns as any}
            data={rows}
            pagination
            searchable={false}
            sortable
            initialPageSize={15}
            emptyMessage={'No daily stats available.'}
          />
        </div>
      )}
    </div>
  )
}

export default DailyStats
