import React, { useEffect, useState, useCallback, useRef } from 'react'
import PageHeader from './ui/PageHeader'
import Button from './ui/Button'
import DataTable from './ui/DataTable'
import Modal from './ui/Modal'
import AnalyticsTabs from './ui/AnalyticsTabs'
import DailyStats from './DailyStats'
import AdvancedSearch from './AdvancedSearch'
import { fetchPagedEvents, fetchEventDetails, fetchAnalyticsConfig, updateAnalyticsConfig, EventsQuery, fetchStorageInfo, downloadEventsUrl, downloadAggregatesUrl, downloadSessionsUrl, uploadEventsFile, uploadAggregatesFile, uploadSessionsFile, fetchSummaryData, rotateEventsFile, downloadArchiveUrl, deleteArchiveFile } from '../services/api'
import '../styles/detailed-analytics.css'
import './dashboard.css'
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import Toast from './ui/Toast'

type SSTProps = {
  typeFilter?: string
  mfe?: string
  columns: any[]
  onOpenDetails?: (id: string) => Promise<void>
  filters?: any
  refreshToken?: number
  containerRef?: React.RefObject<HTMLDivElement | null>
}

// Helper to normalize action names (e.g. button_click -> Button Click)
function normalizeAction(action?: string) {
  if (!action) return '—'
  const map: Record<string, string> = {
    'button_click': 'Button Click',
    'form_submit': 'Form Submit'
  }
  const key = String(action).trim()
  if (map[key]) return map[key]
  return key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

function ServerSideTable({ typeFilter, mfe, columns, onOpenDetails, filters, refreshToken, containerRef }: SSTProps) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sortBy, setSortBy] = useState<string>('timestamp')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [loading, setLoading] = useState(false)
  const [events, setEvents] = useState<any[]>([])
  const [metadata, setMetadata] = useState<any>({ page: 1, pageSize, totalRecords: 0 })

  const loadPage = useCallback(async (p = page, ps = pageSize, sb = sortBy, so = sortOrder) => {
    setLoading(true)
    try {
      const body: EventsQuery = { page: p, pageSize: ps, sortBy: sb, sortOrder: so, ...(filters || {}) }
      if (typeFilter) body.type = typeFilter
      // When requesting click or interaction types, by default combine both event types unless filter explicitly sets it
      if ((typeFilter === 'click' || typeFilter === 'interaction') && typeof body.combineInteractionEvents === 'undefined') body.combineInteractionEvents = true
      if (mfe && mfe !== 'all') body.mfe = mfe
      const resp = await fetchPagedEvents(body)
      if (resp && resp.events) {
        setEvents(resp.events)
        setMetadata(resp.metadata || { page: resp.page || p, pageSize: resp.pageSize || ps, totalRecords: resp.totalRecords || 0 })
      } else {
        setEvents([])
        setMetadata({ page: p, pageSize: ps, totalRecords: 0 })
      }
    } catch (err) {
      console.error('Failed to load paged events', err)
      setEvents([])
      setMetadata({ page: p, pageSize: ps, totalRecords: 0 })
    } finally {
      setLoading(false)
    }
  }, [sortBy, sortOrder, typeFilter, mfe, page, pageSize, JSON.stringify(filters || {}), refreshToken])

  useEffect(() => { loadPage(1, pageSize, sortBy, sortOrder) }, [typeFilter, mfe, pageSize, sortBy, sortOrder, JSON.stringify(filters || {}), refreshToken])

  const totalPages = metadata.totalPages ?? Math.max(1, Math.ceil((metadata.totalRecords || 0) / (metadata.pageSize || pageSize)))
  const currentPage = metadata.page || page

  return (
    <div ref={containerRef as any}>
      <DataTable
        columns={[...columns, { key: 'actions', label: 'Actions', render: (r: any) => (
          <button
            className="btn btn-sm btn-primary"
            onClick={async (e) => {
              e.stopPropagation()
              try { (e.nativeEvent as any)?.stopImmediatePropagation() } catch {}
              if (onOpenDetails) {
                const id = r.event_id || r.eventId || r.id
                await onOpenDetails(String(id))
              }
            }}
          >View Details</button>
        ), width: '140px' }]}
        data={events}
        totalRecords={metadata.totalRecords}
        serverSide
        pagination
        currentPage={currentPage}
        totalPages={totalPages}
        searchable={false}
        sortable
        initialPageSize={pageSize}
        pageSizeOptions={[10,20,50]}
        onPageChange={(p, ps) => { setPage(p); setPageSize(ps); loadPage(p, ps, sortBy, sortOrder) }}
        onSortChange={(k, order) => { if (k && order) { setSortBy(k); setSortOrder(order); loadPage(1, pageSize, k, order) } }}
        emptyMessage={loading ? 'Loading...' : 'No records found.'}
      />
    </div>
  )
}

function EventDetailModal({ show, event, loading, onClose }: { show: boolean; event: any; loading: boolean; onClose: () => void }) {
  if (!show) return null
  return (
    <Modal show={show} onClose={onClose} title="Event Details">
      {event ? (
        <div className="event-detail-grid">
          <div className="detail-item">
            <label>Event ID</label>
            <div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <code>{event.event_id || event.eventId || event.id || '—'}</code>
              <button className="btn btn-sm btn-outline copy-btn" onClick={(e) => { e.stopPropagation(); const eid = String(event.event_id || event.eventId || event.id || ''); try { navigator.clipboard.writeText(eid); alert('Event ID copied to clipboard'); } catch (err) { const ta = document.createElement('textarea'); ta.value = eid; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); alert('Event ID copied'); } }}>Copy</button>
            </div>
          </div>
          <div className="detail-item"><label>Timestamp</label><div className="detail-value">{event.timestamp ? new Date(event.timestamp).toLocaleString() : '—'}</div></div>
          <div className="detail-item"><label>Type</label><div className="detail-value"><span style={{ background: '#eef2ff', padding: '4px 8px', borderRadius: 8 }}>{event.type || event.eventType || '—'}</span></div></div>
          <div className="detail-item"><label>Path</label><div className="detail-value">{event.path || '—'}</div></div>
          <div className="detail-item"><label>MFE</label><div className="detail-value"><span style={{ background: '#eef6f1', padding: '4px 8px', borderRadius: 12 }}>{event.mfe || '—'}</span></div></div>
          <div className="detail-item"><label>Session ID</label><div className="detail-value" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{event.session_id || event.sessionId || '—'}<button className="btn btn-sm btn-outline copy-btn" onClick={(e) => { e.stopPropagation(); const sid = String(event.session_id || event.sessionId || ''); try { navigator.clipboard.writeText(sid); alert('Session ID copied to clipboard'); } catch (err) { const ta = document.createElement('textarea'); ta.value = sid; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); alert('Session ID copied'); } }}>Copy</button></div></div>
          <div className="detail-item"><label>IP Address</label><div className="detail-value">{event.clientIp || event.client_ip || '—'}</div></div>
          {('pageTitle' in event) && (
            <div className="detail-item"><label>Page Title</label><div className="detail-value">{event.pageTitle}</div></div>
          )}
          {/* Load Time removed per request */}

          {/* Type-specific fields */}
          {((event.type === 'login') || (event.eventType && /login/i.test(String(event.eventType)))) && (
            <>
              <div className="detail-item"><label>Username</label><div className="detail-value">{event.username || event.user || event.metadata?.username || '—'}</div></div>
              <div className="detail-item"><label>Login Status</label><div className="detail-value">{(event.login_status === true || event.metadata?.success === true) ? 'Success' : (event.login_status === false || event.metadata?.success === false) ? 'Failed' : (event.status || event.result) || '—'}</div></div>
            </>
          )}

          {((event.type === 'click' || event.type === 'interaction') || (event.eventType && /click|interaction/i.test(String(event.eventType)))) && (
            <>
              {'action' in event && <div className="detail-item"><label>Action</label><div className="detail-value">{normalizeAction(event.action || event.metadata?.action)}</div></div>}
              {'label' in event && <div className="detail-item"><label>Label</label><div className="detail-value">{event.label || event.metadata?.label || '—'}</div></div>}
              {'elementId' in event && <div className="detail-item"><label>Element ID</label><div className="detail-value">{event.elementId}</div></div>}
              {'elementClass' in event && <div className="detail-item"><label>Element Class</label><div className="detail-value">{String(event.elementClass)}</div></div>}
              {'elementText' in event && <div className="detail-item"><label>Element Text</label><div className="detail-value">{event.elementText}</div></div>}
              {'coordinates' in event && event.coordinates && (('x' in event.coordinates) || ('y' in event.coordinates)) && (
                <div className="detail-item"><label>Coordinates</label><div className="detail-value">{`${event.coordinates.x ?? ''}${(event.coordinates.x !== undefined && event.coordinates.y !== undefined) ? ',' : ''}${event.coordinates.y ?? ''}`}</div></div>
              )}
            </>
          )}

          {((event.type === 'page_view') || (event.eventType && /page[_-]?view/i.test(String(event.eventType)))) && (
            <>
              {'loadTime' in event && <div className="detail-item"><label>Load Time</label><div className="detail-value">{event.loadTime}</div></div>}
              {'referrer' in event && <div className="detail-item"><label>Referrer</label><div className="detail-value">{event.referrer}</div></div>}
            </>
          )}

          {event.metadata && (
            <div className="detail-item full-width">
              <label>Metadata</label>
              <div className="metadata-display">
                {Object.entries(event.metadata).map(([k, v]) => (
                  <div key={k} style={{ marginBottom: 6 }}><strong style={{ color: '#374151' }}>{k}:</strong> <span style={{ color: '#111827' }}>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span></div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="modern-loading"><p>{loading ? 'Loading...' : 'No details available'}</p></div>
      )}
    </Modal>
  )
}

const DetailedAnalytics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'eventTracker'|'pageviews'|'clicks'|'logins'|'disk'|'daily'|'config'>('eventTracker')
  const [mfeFilter, _setMfeFilter] = useState<string>('all')

  // Event details modal
  const [showModal, setShowModal] = useState(false)
  const [modalEvent, setModalEvent] = useState<any>(null)
  const [modalLoading, setModalLoading] = useState(false)

  // Configuration
  const [config, setConfig] = useState<any>(null)
  const [configLoading, setConfigLoading] = useState(false)
  const [configSaving, setConfigSaving] = useState(false)
  const [formConfig, setFormConfig] = useState<any>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success'|'error'|'info' } | null>(null)
  const [filtersByTab, setFiltersByTab] = useState<Record<string, any>>({})
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [refreshCounters, setRefreshCounters] = useState<Record<string, number>>({})
  
  // Rotation modal
  const [showRotateModal, setShowRotateModal] = useState(false)
  const [rotatePassword, setRotatePassword] = useState('')
  const [rotating, setRotating] = useState(false)
  
  // Delete archive modal
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [archiveToDelete, setArchiveToDelete] = useState<string | null>(null)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleting, setDeleting] = useState(false)
  
  const pageviewsRef = useRef<HTMLDivElement>(null)
  const clicksRef = useRef<HTMLDivElement>(null)
  const loginsRef = useRef<HTMLDivElement>(null)
  const [storageData, setStorageData] = useState<any>(null)
  const [storageLoading, setStorageLoading] = useState(false)
  const [selectedEventsFile, setSelectedEventsFile] = useState<File | null>(null)
  const [selectedAggregatesFile, setSelectedAggregatesFile] = useState<File | null>(null)
  const [selectedSessionsFile, setSelectedSessionsFile] = useState<File | null>(null)
  const [uploadingEvents, setUploadingEvents] = useState(false)
  const [uploadingAggregates, setUploadingAggregates] = useState(false)
  const [uploadingSessions, setUploadingSessions] = useState(false)
  const [loginSummary, setLoginSummary] = useState<any>(null)
  const [loginSummaryLoading, setLoginSummaryLoading] = useState(false)

  const DEFAULT_CONFIG = {
    trackingSettings: {
      enableTracking: true,
      trackPageViews: true,
      trackClicks: false,
      trackInteractions: true,
      trackLogins: true,
      eventFlushInterval: 30000,
      maxEventBufferSize: 10
    },
    dataSettings: {
      maxEvents: 2000,
      maxSessionEvents: 10000,
      autoCleanup: true,
      retentionDays: 30,
      saveLocalHostEvent: false,
      rotationThresholdMB: 10
    },
    displaySettings: {
      autoRefresh: true,
      refreshInterval: 60000
    }
  }

  const normalizeConfig = (c: any) => {
    if (!c) return DEFAULT_CONFIG
    if (c.trackingSettings && c.dataSettings && c.displaySettings) return c
    return {
      trackingSettings: {
        enableTracking: c.trackingSettings?.enableTracking ?? c.enableTracking ?? true,
        trackPageViews: c.trackPageViews !== false,
        trackClicks: c.trackClicks !== false,
        trackInteractions: c.trackInteractions !== undefined ? c.trackInteractions : true,
        trackLogins: c.trackLogins !== false,
        eventFlushInterval: c.trackingSettings?.eventFlushInterval ?? c.eventFlushInterval ?? 30000,
        maxEventBufferSize: c.trackingSettings?.maxEventBufferSize ?? c.maxEventBufferSize ?? 10
      },
      dataSettings: {
        maxEvents: c.maxEvents || 2000,
        maxSessionEvents: c.maxSessionEvents || 10000,
        autoCleanup: c.autoCleanup !== false,
        retentionDays: c.retentionDays || 30,
        saveLocalHostEvent: (c.dataSettings && typeof c.dataSettings.saveLocalHostEvent !== 'undefined') ? c.dataSettings.saveLocalHostEvent : (typeof c.saveLocalHostEvent !== 'undefined' ? c.saveLocalHostEvent : false),
        rotationThresholdMB: (c.dataSettings && typeof c.dataSettings.rotationThresholdMB !== 'undefined') ? c.dataSettings.rotationThresholdMB : (typeof c.rotationThresholdMB !== 'undefined' ? c.rotationThresholdMB : 10)
      },
      displaySettings: {
        autoRefresh: c.autoRefresh !== false,
        refreshInterval: c.refreshInterval || 60000
      }
    }
  }

  const loadConfig = async () => {
    try {
      setConfigLoading(true)
      const c = await fetchAnalyticsConfig()
      const raw = ((c as any)?.config ?? (c as any)?.data ?? c)
      const normalized = normalizeConfig(raw as any)
      const merged = {
        trackingSettings: { ...(DEFAULT_CONFIG.trackingSettings), ...(normalized.trackingSettings || {}) },
        dataSettings: { ...(DEFAULT_CONFIG.dataSettings), ...(normalized.dataSettings || {}) },
        displaySettings: { ...(DEFAULT_CONFIG.displaySettings), ...(normalized.displaySettings || {}) }
      }
      // merged config ready
      setConfig(merged)
      setFormConfig(merged)
    } catch (err) {
      console.error('Failed to load config', err)
      setConfig(null)
      // leave formConfig as defaults on error
    } finally {
      setConfigLoading(false)
    }
  }
  useEffect(() => { loadConfig() }, [])

  // If the user clicked Refresh which requested landing on the first tab,
  // the parent will set a localStorage flag before reloading. Read it on
  // mount and switch to the first tab (`eventTracker`), then clear the flag.
  useEffect(() => {
    try {
      const v = localStorage.getItem('detailedRefreshToFirstTab')
      if (v) {
        setActiveTab('eventTracker')
        localStorage.removeItem('detailedRefreshToFirstTab')
      }
    } catch (err) {
      // ignore storage errors
    }
  }, [])

  

  useEffect(() => {
    setFormConfig(config ? normalizeConfig(config) : DEFAULT_CONFIG)
  }, [config])

  const handleOpenDetails = async (id: string) => {
    if (modalLoading) return
    try {
      setModalLoading(true)
      const details = await fetchEventDetails(String(id))
      setModalEvent(details)
      setShowModal(true)
    } catch (err) {
      console.error('Failed to load event details', err)
      alert('Failed to load event details')
    } finally {
      setModalLoading(false)
    }
  }

  const doRefreshStorage = async () => {
    try {
      setStorageLoading(true)
      const d = await fetchStorageInfo()
      setStorageData(d)
    } catch (err) {
      console.error('Failed to refresh storage info', err)
    } finally {
      setStorageLoading(false)
    }
  }

  const handleUpload = async (type: 'events' | 'aggregates' | 'sessions') => {
    try {
      if (type === 'events' && !selectedEventsFile) return setToast({ message: 'Please select a file to upload', type: 'error' })
      if (type === 'aggregates' && !selectedAggregatesFile) return setToast({ message: 'Please select a file to upload', type: 'error' })
      if (type === 'sessions' && !selectedSessionsFile) return setToast({ message: 'Please select a file to upload', type: 'error' })

      if (type === 'events') setUploadingEvents(true)
      if (type === 'aggregates') setUploadingAggregates(true)
      if (type === 'sessions') setUploadingSessions(true)

      let resp: any = null
      if (type === 'events') resp = await uploadEventsFile(selectedEventsFile as File)
      if (type === 'aggregates') resp = await uploadAggregatesFile(selectedAggregatesFile as File)
      if (type === 'sessions') resp = await uploadSessionsFile(selectedSessionsFile as File)

      setToast({ message: `Uploaded ${type} file successfully`, type: 'success' })
      // Refresh storage info
      await doRefreshStorage()
      // clear selection
      if (type === 'events') setSelectedEventsFile(null)
      if (type === 'aggregates') setSelectedAggregatesFile(null)
      if (type === 'sessions') setSelectedSessionsFile(null)
      return resp
    } catch (err: any) {
      console.error('Upload failed', err)
      setToast({ message: `Upload failed: ${err?.message || 'unknown error'}`, type: 'error' })
      return null
    } finally {
      setUploadingEvents(false)
      setUploadingAggregates(false)
      setUploadingSessions(false)
    }
  }

  useEffect(() => {
    if (activeTab !== 'disk') return
    let mounted = true
    ;(async () => {
      setStorageLoading(true)
      try {
        const d = await fetchStorageInfo()
        if (mounted) setStorageData(d)
      } catch (err) {
        console.error('Failed to load storage info', err)
        if (mounted) setStorageData(null)
      } finally {
        if (mounted) setStorageLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [activeTab])

  useEffect(() => {
    if (activeTab !== 'logins') return
    let mounted = true
    ;(async () => {
      setLoginSummaryLoading(true)
      try {
        const resp = await fetchSummaryData()
        if (!mounted) return
        if (resp && resp.success) setLoginSummary(resp.data)
        else setLoginSummary(resp)
      } catch (err) {
        console.error('Failed to load login summary', err)
        if (mounted) setLoginSummary(null)
      } finally {
        if (mounted) setLoginSummaryLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [activeTab])

  const handleRotateEventsFile = async () => {
    if (rotatePassword !== 'Tcs@12345') {
      setToast({ message: 'Incorrect password', type: 'error' });
      return;
    }

    setRotating(true);
    try {
      setToast({ message: 'Rotating events file...', type: 'info' });
      const result = await rotateEventsFile();
      if (result.rotated) {
        setToast({ message: 'Events file rotated successfully', type: 'success' });
        await doRefreshStorage(); // Refresh storage info
      } else {
        setToast({ message: 'No rotation needed (file under 10MB)', type: 'info' });
      }
    } catch (err) {
      setToast({ message: `Rotation failed: ${(err as any)?.message || ''}`, type: 'error' });
    } finally {
      setRotating(false);
      setShowRotateModal(false);
      setRotatePassword('');
    }
  };

  const handleDeleteArchive = async () => {
    if (!archiveToDelete) return;
    
    if (deletePassword !== 'Tcs@12345') {
      setToast({ message: 'Incorrect password', type: 'error' });
      return;
    }
    
    setDeleting(true);
    try {
      await deleteArchiveFile(archiveToDelete);
      setToast({ message: `Archive ${archiveToDelete} deleted successfully`, type: 'success' });
      await doRefreshStorage(); // Refresh to update UI
    } catch (err) {
      setToast({ message: `Failed to delete archive: ${(err as any)?.message || ''}`, type: 'error' });
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
      setArchiveToDelete(null);
      setDeletePassword('');
    }
  };

  return (
    <div className="detailed-analytics-page">
      <PageHeader
        title={<>ECP Portal Event Insights</>}
        subtitle={`Server‑side paginated event logs with user activity, login records, and configuration actions.`}
        actions={(
          <Button
            variant="outline"
            className="btn-refresh"
            onClick={() => {
              try {
                localStorage.setItem('detailedRefreshToFirstTab', '1')
                localStorage.setItem('ecp_activeView', 'detailed')
              } catch (err) {
                // ignore storage errors
              }
              window.location.reload()
            }}
          ><span className="btn-icon">🔄</span>Refresh</Button>
        )}
      />

      <div className="enhanced-tabs">
        <AnalyticsTabs
          tabs={[
            { key: 'eventTracker', label: 'All Events', icon: <>📡</> },
            { key: 'pageviews', label: 'Page View Events', icon: <>📄</> },
            { key: 'clicks', label: 'Interaction Events', icon: <>👆</> },
            { key: 'logins', label: 'Login Events', icon: <>🔐</> },
            { key: 'daily', label: 'Daily Events', icon: <>📅</> },
            { key: 'disk', label: 'Disk Usage', icon: <>🗄️</> },
            { key: 'config', label: 'Configuration', icon: <>⚙️</> }
          ]}
          active={activeTab}
          onChange={(k) => setActiveTab(k as any)}
        />

        <div className="tab-content-container">
          {activeTab === 'eventTracker' && (
            <div>
              <div style={{ marginBottom: 8 }}>
                <button
                  className={`advanced-ribbon ${advancedOpen ? 'open' : ''}`}
                  onClick={() => setAdvancedOpen(!advancedOpen)}
                  aria-expanded={advancedOpen}
                >
                  <span className="ribbon-label">Advanced Search</span>
                  <span className="ribbon-icon">{advancedOpen ? '▴' : '▾'}</span>
                </button>
              </div>
              <div className={`advanced-container ${advancedOpen ? 'open' : 'closed'}`}>
                <AdvancedSearch
                  initial={filtersByTab['eventTracker'] || {}}
                  fields={[
                    { key: 'id', label: 'Event ID', type: 'text' },
                    { key: 'session_id', label: 'Session ID', type: 'text' },
                    { key: 'user_id', label: 'User ID', type: 'text' },
                    { key: 'type', label: 'Event Type', type: 'select', options: ['All', 'Page Views', 'Interaction', 'Error', 'Login'] },
                    { key: 'mfe', label: 'MFE', type: 'select', options: ['All', 'Portal', 'Compute', 'Storage', 'Network', 'Identity'] },
                    { key: 'datetime_from', label: 'From Date', type: 'date' },
                    { key: 'datetime_to', label: 'To Date', type: 'date' },
                  ]}
                  onApply={(f: any) => {
                    setFiltersByTab({ ...filtersByTab, eventTracker: f });
                    setRefreshCounters(prev => ({ ...prev, eventTracker: (prev.eventTracker || 0) + 1 }));
                    setTimeout(() => {
                      pageviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = pageviewsRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                  onReset={() => {
                    setFiltersByTab({ ...filtersByTab, eventTracker: {} });
                    setRefreshCounters(prev => ({ ...prev, eventTracker: (prev.eventTracker || 0) + 1 }));
                    setTimeout(() => {
                      pageviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = pageviewsRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                />
              </div>
              <ServerSideTable
                mfe={mfeFilter}
                filters={filtersByTab['eventTracker']}
                refreshToken={refreshCounters.eventTracker || 0}
                containerRef={pageviewsRef}
                onOpenDetails={handleOpenDetails}
                columns={[
                  { key: 'timestamp', label: 'Timestamp (UTC)', render: (r: any) => (r.timestamp ? new Date(r.timestamp).toISOString().replace('T', ' ').replace('Z', '') : '—'), accessor: 'timestamp', width: '160px' },
                  { key: 'type', label: 'Type', accessor: 'type', className: 'session-cell', render: (r: any) => (<span className="event-type-badge session-badge">{(r.type || r.event_type || '—')}</span>), width: '120px' },
                  { key: 'action', label: 'Action', accessor: 'action', render: (r: any) => {
                      const t = (r.type || r.event_type || '').toLowerCase()
                      if (t === 'page_view' || t === 'page-view') return '—'
                      const a = normalizeAction(r.action || r.metadata?.action || '')
                      const lbl = r.label || r.metadata?.label || ''
                      return lbl ? `${a} → ${lbl}` : a || '—'
                    }, width: '220px' },
                  { key: 'path', label: 'Path', className: 'path-cell', width: '240px' },
                  { key: 'mfe', label: 'MFE', render: (r: any) => (<span className={`mfe-badge mfe-${r.mfe}`}>{r.mfe || '—'}</span>), width: '110px' },
                  { key: 'session_id', label: 'Session ID', render: (r: any) => (
                  <span className="session-badge full" title={String(r.session_id || r.sessionId || '')} style={{ display: 'inline-block' }}>{r.session_id || r.sessionId || '—'}</span>
                  ), className: 'session-cell', width: '150px' },
                  { key: 'userId', label: 'User ID', className: 'path-cell', width: '150px' }
                ]}
              />
            </div>
          )}

          {activeTab === 'pageviews' && (
            <div>
              <div style={{ marginBottom: 8 }}>
                <button
                  className={`advanced-ribbon ${advancedOpen ? 'open' : ''}`}
                  onClick={() => setAdvancedOpen(!advancedOpen)}
                  aria-expanded={advancedOpen}
                >
                  <span className="ribbon-label">Advanced Search</span>
                  <span className="ribbon-icon">{advancedOpen ? '▴' : '▾'}</span>
                </button>
              </div>
              <div className={`advanced-container ${advancedOpen ? 'open' : 'closed'}`}>
                <AdvancedSearch
                  initial={filtersByTab['pageviews'] || {}}
                  fields={[
                    { key: 'id', label: 'Event ID', type: 'text' },
                    { key: 'session_id', label: 'Session ID', type: 'text' },
                    { key: 'mfe', label: 'MFE', type: 'select', options: ['All', 'Portal', 'Compute', 'Storage', 'Network', 'Identity'] },
                    { key: 'user_id', label: 'User ID', type: 'text' },
                    { key: 'datetime_from', label: 'From Date', type: 'date' },
                    { key: 'datetime_to', label: 'To Date', type: 'date' },
                    ]}
                  onApply={(f: any) => {
                    setFiltersByTab({ ...filtersByTab, pageviews: f });
                    setRefreshCounters(prev => ({ ...prev, pageviews: (prev.pageviews || 0) + 1 }));
                    setTimeout(() => {
                      pageviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = pageviewsRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                  onReset={() => {
                    setFiltersByTab({ ...filtersByTab, pageviews: {} });
                    setRefreshCounters(prev => ({ ...prev, pageviews: (prev.pageviews || 0) + 1 }));
                    setTimeout(() => {
                      pageviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = pageviewsRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                />
              </div>
              <ServerSideTable
                typeFilter="page_view"
                mfe={mfeFilter}
                filters={filtersByTab['pageviews']}
                refreshToken={refreshCounters.pageviews || 0}
                containerRef={pageviewsRef}
                onOpenDetails={handleOpenDetails}
                columns={[
                  { key: 'timestamp', label: 'Timestamp (UTC)', render: (r: any) => (r.timestamp ? new Date(r.timestamp).toISOString().replace('T', ' ').replace('Z', '') : '—'), accessor: 'timestamp', width: '160px' },
                  { key: 'path', label: 'Path', className: 'path-cell', width: '240px' },
                  { key: 'mfe', label: 'MFE', render: (r: any) => (<span className={`mfe-badge mfe-${r.mfe}`}>{r.mfe || '—'}</span>), width: '110px' },
                  { key: 'session_id', label: 'Session ID', render: (r: any) => (
                  <span className="session-badge full" title={String(r.session_id || r.sessionId || '')} style={{ display: 'inline-block' }}>{r.session_id || r.sessionId || '—'}</span>
                  ), className: 'session-cell', width: '150px' },
                  { key: 'userId', label: 'User ID', className: 'path-cell', width: '150px' }
                ]}
              />
              
            </div>
          )}

          {activeTab === 'clicks' && (
            <div>
              <div style={{ marginBottom: 8 }}>
                <button
                  className={`advanced-ribbon ${advancedOpen ? 'open' : ''}`}
                  onClick={() => setAdvancedOpen(!advancedOpen)}
                  aria-expanded={advancedOpen}
                >
                  <span className="ribbon-label">Advanced Search</span>
                  <span className="ribbon-icon">{advancedOpen ? '▴' : '▾'}</span>
                </button>
              </div>
              <div className={`advanced-container ${advancedOpen ? 'open' : 'closed'}`}>
                <AdvancedSearch
                  initial={filtersByTab['clicks'] || {}}
                  fields={[
                    { key: 'id', label: 'Event ID', type: 'text' },
                    { key: 'session_id', label: 'Session ID', type: 'text' },
                    { key: 'mfe', label: 'MFE', type: 'select', options: ['All', 'Portal', 'Compute', 'Storage', 'Network', 'Identity'] },
                    { key: 'user_id', label: 'User ID', type: 'text' },
                    { key: 'datetime_from', label: 'From Date', type: 'date' },
                    { key: 'datetime_to', label: 'To Date', type: 'date' },
                    ]}
                  onApply={(f: any) => {
                    setFiltersByTab({ ...filtersByTab, clicks: f });
                    setRefreshCounters(prev => ({ ...prev, clicks: (prev.clicks || 0) + 1 }));
                    setTimeout(() => {
                      clicksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = clicksRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                  onReset={() => {
                    setFiltersByTab({ ...filtersByTab, clicks: {} });
                    setRefreshCounters(prev => ({ ...prev, clicks: (prev.clicks || 0) + 1 }));
                    setTimeout(() => {
                      clicksRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = clicksRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                />
              </div>
              <ServerSideTable
                typeFilter="click"
                mfe={mfeFilter}
                filters={filtersByTab['clicks']}
                refreshToken={refreshCounters.clicks || 0}
                containerRef={clicksRef}
                onOpenDetails={handleOpenDetails}
                columns={[
                  { key: 'timestamp', label: 'Timestamp (UTC)', render: (r: any) => (r.timestamp ? new Date(r.timestamp).toISOString().replace('T', ' ').replace('Z', '') : '—'), accessor: 'timestamp', width: '160px' },
                  { key: 'path', label: 'Path', className: 'path-cell', width: '180px' },
                  { key: 'mfe', label: 'MFE', render: (r: any) => (<span className={`mfe-badge mfe-${r.mfe}`}>{r.mfe || '—'}</span>), width: '90px' },
                  { key: 'action', label: 'Action', render: (r: any) => normalizeAction(r.action || (r.metadata && r.metadata.action) || ''), width: '140px' },
                  { key: 'label', label: 'Label', render: (r: any) => r.label || (r.metadata && r.metadata.label) || '—', width: '140px' },
                  { key: 'session_id', label: 'Session', render: (r: any) => (
                    <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      <span className="session-badge" style={{ display: 'inline-block', maxWidth: '100%' }}>{r.session_id || r.sessionId || '—'}</span>
                    </div>
                  ), className: 'session-cell', width: '40px' }
                ]}
              />
              
            </div>
          )}

          {activeTab === 'logins' && (
            <div>
              {/* Modern login summary card */}
              <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <div style={{ flex: '0 0 320px', padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                  {loginSummaryLoading ? <div>Loading...</div> : (() => {
                    const data = loginSummary || {}
                    const success = Number(data.login_success ?? data.summary?.login_success ?? data.login_stats?.success_count ?? data.successful_logins ?? data.total_success ?? 0)
                    const fail = Number(data.login_fail ?? data.summary?.login_failures ?? data.login_stats?.failure_count ?? data.failed_logins ?? data.total_failed ?? 0)
                    const totalCount = Math.max(0, success + fail)
                    const pct = totalCount > 0 ? Math.round((success / totalCount) * 100) : 0
                    return (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700 }}>Login Summary</div>
                            <div style={{ color: '#6b7280', fontSize: 12 }}>Totals for the selected range</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 18, fontWeight: 800 }}>{pct}%</div>
                            <div style={{ fontSize: 12, color: '#6b7280' }}>Success</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
                          <div style={{ width: 72, height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ResponsiveContainer width={72} height={72}>
                              <PieChart>
                                {(() => {
                                  const pieData = [
                                    { name: 'Success', value: success },
                                    { name: 'Failed', value: fail }
                                  ]
                                  return (
                                    <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={18} outerRadius={24} startAngle={90} endAngle={-270} cornerRadius={6} paddingAngle={0}>
                                      {pieData.map((entry, i) => (
                                        <Cell key={`cell-${i}`} fill={entry.name === 'Success' ? '#10b981' : '#ef4444'} />
                                      ))}
                                    </Pie>
                                  )
                                })()}
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                              <div><strong>Success</strong></div>
                              <div style={{ color: '#374151' }}>{success}</div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <div><strong>Failed</strong></div>
                              <div style={{ color: '#374151' }}>{fail}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })()}
                </div>
                <div style={{ flex: '1 1 0', minWidth: 240 }}>
                  {/* space for potential small timeseries or additional metrics */}
                </div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <button
                  className={`advanced-ribbon ${advancedOpen ? 'open' : ''}`}
                  onClick={() => setAdvancedOpen(!advancedOpen)}
                  aria-expanded={advancedOpen}
                >
                  <span className="ribbon-label">Advanced Search</span>
                  <span className="ribbon-icon">{advancedOpen ? '▴' : '▾'}</span>
                </button>
              </div>
              <div className={`advanced-container ${advancedOpen ? 'open' : 'closed'}`}>
                <AdvancedSearch
                  initial={filtersByTab['logins'] || {}}
                  fields={[
                    { key: 'datetime_from', label: 'From Date', type: 'date' },
                    { key: 'datetime_to', label: 'To Date', type: 'date' },
                    { key: 'session_id', label: 'Session ID', type: 'text' },
                    { key: 'user_id', label: 'User ID', type: 'text' }
                  ]}
                  onApply={(f: any) => {
                    setFiltersByTab({ ...filtersByTab, logins: f });
                    setRefreshCounters(prev => ({ ...prev, logins: (prev.logins || 0) + 1 }));
                    setTimeout(() => {
                      loginsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = loginsRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                  onReset={() => {
                    setFiltersByTab({ ...filtersByTab, logins: {} });
                    setRefreshCounters(prev => ({ ...prev, logins: (prev.logins || 0) + 1 }));
                    setTimeout(() => {
                      loginsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      const btn = loginsRef.current?.querySelector('button'); (btn as HTMLElement | null)?.focus();
                    }, 150);
                  }}
                />
              </div>
              <ServerSideTable
                typeFilter="login"
                mfe={mfeFilter}
                filters={filtersByTab['logins']}
                refreshToken={refreshCounters.logins || 0}
                containerRef={loginsRef}
                onOpenDetails={handleOpenDetails}
                columns={[
                  { key: 'timestamp', label: 'Timestamp (UTC)', render: (r: any) => (r.timestamp ? new Date(r.timestamp).toISOString().replace('T', ' ').replace('Z', '') : '—'), accessor: 'timestamp' },
                  { key: 'status', label: 'Status', render: (r: any) => {
                    const success = r.login_status === true || r.metadata?.success === true || /success|ok|passed/i.test(String(r.status || r.result || ''))
                    const label = success ? 'Success' : 'Failed'
                    return <span className={`status-badge ${success ? 'success' : 'failure'}`}>{label}</span>
                  }},
                  { key: 'userId', label: 'User ID', render: (r: any) => r.username || r.user || r.identity || '—' },
                  { key: 'session_id', label: 'SessionId', render: (r: any) => (
                    <span className="session-badge full" title={String(r.session_id || r.sessionId || '')} style={{ display: 'inline-block' }}>{r.session_id || r.sessionId || '—'}</span>
                  ), width: '320px' }
                ]}
              />
              
            </div>
          )}



          {activeTab === 'daily' && (
            <div className="tab-content">
              <DailyStats />
            </div>
          )}

          {activeTab === 'disk' && (
            <div className="tab-content disk-usage-tab">
              <h3>Disk Usage</h3>
              <p className="muted">This page shows disk space utilization for analytics tracking data (events.json, sessions.json, aggregates.json). If storage is high, download the files for archival and use the Clear Data option to empty analytics storage.</p>
              <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', marginTop: 12 }}>
                <div style={{ flex: '0 0 420px', minWidth: 260, background: '#fff', borderRadius: 8, padding: 16, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
                  {storageLoading ? <div style={{padding:24}}>Loading...</div> : (
                    <>
                      {storageData?.disk && (
                        <div style={{ padding: 8, borderRadius: 8, background: '#fff', marginBottom: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <div><strong>Host Disk</strong><div style={{ color: '#6b7280', fontSize: 12 }}>{storageData.disk.totalHuman || '—'} total</div></div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: 12, fontWeight: 600 }}>{storageData.disk.freeHuman || '—'} free</div>
                            </div>
                          </div>
                          {(() => {
                            const t = storageData.disk.totalBytes || 1
                            const f = storageData.disk.freeBytes || 0
                            const used = Math.max(0, t - f)
                            const pct = Math.round((used / t) * 100)
                            return (
                              <>
                                <div style={{ height: 10, borderRadius: 8, background: '#f3f4f6', overflow: 'hidden' }}>
                                  <div style={{ width: `${pct}%`, height: '100%', background: '#ef4444' }} />
                                </div>
                                <div style={{ marginTop: 6, fontSize: 12, color: '#6b7280' }}>{pct}% used</div>
                              </>
                            )
                          })()}
                        </div>
                      )}
                      <div style={{ marginBottom: 8, fontSize: 13, color: '#374151' }}>Disk usage breakdown</div>
                      {(() => {
                        const files = storageData?.files || {}
                        const ev = files.events?.sizeBytes || 0
                        const ag = files.aggregates?.sizeBytes || 0
                        const ss = files.sessions?.sizeBytes || 0
                        const total = Math.max(1, (storageData?.total?.sizeBytes || ev + ag + ss))
                        const items = [
                          { key: 'events', label: 'events.json', bytes: ev, color: '#007bff', meta: `${files.events?.count ?? '—'} records` },
                          { key: 'aggregates', label: 'aggregates.json', bytes: ag, color: '#ffc107', meta: `${files.aggregates?.keys ?? '—'} keys` },
                          { key: 'sessions', label: 'sessions.json', bytes: ss, color: '#28a745', meta: `${files.sessions?.sessions ?? '—'} sessions` }
                        ]
                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {items.map((it) => (
                              <div key={it.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div style={{ fontWeight: 600 }}>{it.label}</div>
                                  <div style={{ color: '#6b7280', fontSize: 13 }}>{it.meta} · {((it.bytes) ? (storageData?.files?.[it.key]?.sizeHuman || `${it.bytes} B`) : '0 B')}</div>
                                </div>
                                <div style={{ height: 14, borderRadius: 8, background: '#f3f4f6', overflow: 'hidden' }}>
                                  <div style={{ width: `${Math.round((it.bytes / total) * 100)}%`, height: '100%', background: it.color }} />
                                </div>
                              </div>
                            ))}
                            <div style={{ marginTop: 6, textAlign: 'center', fontWeight: 700 }}>{storageData?.total?.sizeHuman || '0 B'} total</div>
                          </div>
                        )
                      })()}
                    </>
                  )}
                </div>

                <div style={{ flex: '1 1 0', minWidth: 320 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }}>
                    
                    {storageLoading ? <div>Loading file details...</div> : (
                      <> 
                        <div style={{ padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600 }}>events.json</div>
                              <div style={{ color: '#6b7280' }}>{storageData?.files?.events?.sizeHuman || '0 B'} · {storageData?.files?.events?.count ?? '—'} records</div>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <a className="btn btn-sm btn-outline" href={downloadEventsUrl()}>Download</a>
                            </div>
                          </div>
                        </div>

                        <div style={{ padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600 }}>aggregates.json</div>
                              <div style={{ color: '#6b7280' }}>{storageData?.files?.aggregates?.sizeHuman || '0 B'} · {storageData?.files?.aggregates?.keys ?? '—'} keys</div>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <a className="btn btn-sm btn-outline" href={downloadAggregatesUrl()}>Download</a>
                            </div>
                          </div>
                        </div>

                        <div style={{ padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600 }}>sessions.json</div>
                              <div style={{ color: '#6b7280' }}>{storageData?.files?.sessions?.sizeHuman || '0 B'} · {storageData?.files?.sessions?.sessions ?? '—'} sessions</div>
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <a className="btn btn-sm btn-outline" href={downloadSessionsUrl()}>Download</a>
                            </div>
                          </div>
                        </div>

                        <div className="file-upload-panel" style={{ marginTop: 12 }}>
                          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Upload Files</div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <div className="file-upload-row">
                              <div style={{ minWidth: 240 }}>
                                <div className="upload-title-plain">Events file</div>
                                <div className="upload-instruction">Upload a JSON array of events (this will replace current events)</div>
                              </div>
                              <input id="upload-events-input" className="file-input-hidden" type="file" accept="application/json" onChange={(e) => setSelectedEventsFile(e.target.files?.[0] || null)} />
                              <label htmlFor="upload-events-input" className="file-upload-label">Choose file</label>
                              <button className="btn btn-sm btn-outline" disabled={uploadingEvents} onClick={() => handleUpload('events')}>{uploadingEvents ? 'Uploading…' : 'Upload'}</button>
                              {selectedEventsFile ? <div className="file-name-badge">{selectedEventsFile.name}</div> : null}
                            </div>

                            <div className="file-upload-row">
                              <div style={{ minWidth: 240 }}>
                                <div className="upload-title-plain">Aggregate file</div>
                                <div className="upload-instruction">Upload a JSON object containing aggregates (keys/counters)</div>
                              </div>
                              <input id="upload-aggregates-input" className="file-input-hidden" type="file" accept="application/json" onChange={(e) => setSelectedAggregatesFile(e.target.files?.[0] || null)} />
                              <label htmlFor="upload-aggregates-input" className="file-upload-label">Choose file</label>
                              <button className="btn btn-sm btn-outline" disabled={uploadingAggregates} onClick={() => handleUpload('aggregates')}>{uploadingAggregates ? 'Uploading…' : 'Upload'}</button>
                              {selectedAggregatesFile ? <div className="file-name-badge">{selectedAggregatesFile.name}</div> : null}
                            </div>

                            <div className="file-upload-row">
                              <div style={{ minWidth: 240 }}>
                                <div className="upload-title-plain">sessions.json</div>
                                <div className="upload-instruction">Upload sessions file (object with `sessions` array and `unique_ips` array). Label set to normal weight.</div>
                              </div>
                              <input id="upload-sessions-input" className="file-input-hidden" type="file" accept="application/json" onChange={(e) => setSelectedSessionsFile(e.target.files?.[0] || null)} />
                              <label htmlFor="upload-sessions-input" className="file-upload-label">Choose file</label>
                              <button className="btn btn-sm btn-outline" disabled={uploadingSessions} onClick={() => handleUpload('sessions')}>{uploadingSessions ? 'Uploading…' : 'Upload'}</button>
                              {selectedSessionsFile ? <div className="file-name-badge">{selectedSessionsFile.name}</div> : null}
                            </div>
                          </div>
                        </div>

                        {/* Archive Files Section */}
                        <div style={{ marginTop: 20, padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 600 }}>Archive Management</div>
                              <div style={{ color: '#6b7280', fontSize: 11, marginTop: 4, fontStyle: 'italic' }}>Manage rotated event archives and manual rotation. <br/> (Archives are created automatically when events file exceeds 10MB or manually via "Rotate Now" button.)</div>
                            </div>
                            <button 
                              className="btn btn-sm btn-primary" 
                              onClick={() => setShowRotateModal(true)}
                              title="Manually rotate events file - PASSWORD REQUIRED (archives current events)"
                            >
                              Rotate Now
                            </button>
                          </div>
                          
                          {storageData?.archives && storageData.archives.length > 0 ? (
                            <div style={{ display: 'grid', gap: 8 }}>
                              {storageData.archives.map((archive: any) => (
                                <div key={archive.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 8, borderRadius: 4, background: '#f8f9fa' }}>
                                  <div>
                                    <div style={{ fontSize: 13, fontWeight: 500 }}>{archive.name}</div>
                                    <div style={{ color: '#6b7280', fontSize: 11 }}>{archive.sizeHuman} • {new Date(archive.created).toLocaleDateString()}</div>
                                  </div>
                                  <div style={{ display: 'flex', gap: 6 }}>
                                    <a 
                                      className="btn btn-xs btn-outline" 
                                      href={downloadArchiveUrl(archive.name)}
                                      title={`Download ${archive.name}`}
                                    >
                                      Download
                                    </a>
                                    <button 
                                      className="btn btn-xs btn-outline-danger"
                                      onClick={() => {
                                        setArchiveToDelete(archive.name);
                                        setShowDeleteModal(true);
                                      }}
                                      title={`Delete ${archive.name}`}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div style={{ textAlign: 'center', color: '#6b7280', fontSize: 13, padding: 8 }}>
                              No archived files yet.
                            </div>
                          )}
                        </div>

                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'config' && (
            <div className="tab-content config-tab">
              <h3>Configuration</h3>
              {configLoading ? <p>Loading configuration...</p> : (
                <>
                <form className="single-config-form" onSubmit={async (e) => { e.preventDefault();
                    try {
                    setConfigSaving(true)
                    await updateAnalyticsConfig(formConfig)
                    setConfig(formConfig)
                    setToast({ message: 'Configuration saved successfully', type: 'success' })
                  } catch (err) {
                    console.error('Failed to save config', err)
                    setToast({ message: `Failed to save: ${(err as any)?.message || ''}`, type: 'error' })
                  } finally { setConfigSaving(false) }
                }}>
                  <section className="config-group">
                    <h4>📊 Tracking Settings</h4>
                    <p className="config-description">Control which event types are tracked.</p>
                    <div className="config-options">
                      <label className="config-option">
                        <input type="checkbox" checked={formConfig?.trackingSettings?.enableTracking === true}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), enableTracking: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Enable Tracking</span><span className="option-desc">Master toggle to enable/disable analytics collection</span></div>
                      </label>

                      <label className="config-option">
                        <input type="checkbox" checked={formConfig?.trackingSettings?.trackPageViews === true}
                          disabled={!formConfig?.trackingSettings?.enableTracking}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), trackPageViews: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Page View Tracking</span><span className="option-desc">Track when users visit different pages</span></div>
                      </label>

                      <label className="config-option" style={{ display: 'none' }}>
                        <input type="checkbox" checked={formConfig?.trackingSettings?.trackClicks === true}
                          disabled={!formConfig?.trackingSettings?.enableTracking}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), trackClicks: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Click Event Tracking</span><span className="option-desc">Track user interactions with UI elements</span></div>
                      </label>

                      <label className="config-option">
                        <input type="checkbox" checked={formConfig?.trackingSettings?.trackInteractions === true}
                          disabled={!formConfig?.trackingSettings?.enableTracking}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), trackInteractions: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Interaction Tracking</span><span className="option-desc">Track complex user interactions</span></div>
                      </label>

                      <label className="config-option">
                        <input type="checkbox" checked={formConfig?.trackingSettings?.trackLogins === true}
                          disabled={!formConfig?.trackingSettings?.enableTracking}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), trackLogins: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Login Event Tracking</span><span className="option-desc">Track successful and failed login attempts</span></div>
                      </label>
                    </div>
                  </section>

                  <section className="config-group">
                    <h4>🗄️ Data Settings</h4>
                    <p className="config-description">Configure data retention and storage-related options.</p>
                    <div className="config-fields">
                      <div className="config-field">
                        <label>Max Events Stored</label>
                        <input type="number" min={100} step={100} value={formConfig?.dataSettings?.maxEvents ?? 2000}
                          onChange={(e) => setFormConfig({ ...formConfig, dataSettings: { ...(formConfig?.dataSettings || {}), maxEvents: parseInt(e.target.value || '0') } })} />
                      </div>

                      <div className="config-field">
                        <label>Max Session Records</label>
                        <input type="number" min={100} step={100} value={formConfig?.dataSettings?.maxSessionEvents ?? 10000}
                          onChange={(e) => setFormConfig({ ...formConfig, dataSettings: { ...(formConfig?.dataSettings || {}), maxSessionEvents: parseInt(e.target.value || '0') } })} />
                      </div>
                      
                      <div className="config-field">
                        <label>Event Flush Interval (ms)</label>
                        <input type="number" min={1000} step={1000} value={formConfig?.trackingSettings?.eventFlushInterval ?? 30000}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), eventFlushInterval: parseInt(e.target.value || '0') } })} />
                      </div>

                      <div className="config-field">
                        <label>Max Event Buffer Size</label>
                        <input type="number" min={1} step={1} value={formConfig?.trackingSettings?.maxEventBufferSize ?? 10}
                          onChange={(e) => setFormConfig({ ...formConfig, trackingSettings: { ...(formConfig?.trackingSettings || {}), maxEventBufferSize: parseInt(e.target.value || '0') } })} />
                      </div>

                      <div className="config-field">
                        <label>Auto-Rotation Threshold (MB)</label>
                        <input type="number" min={1} max={100} step={1} value={formConfig?.dataSettings?.rotationThresholdMB ?? 10}
                          onChange={(e) => setFormConfig({ ...formConfig, dataSettings: { ...(formConfig?.dataSettings || {}), rotationThresholdMB: parseInt(e.target.value || '10') } })} />
                        <small style={{ display: 'block', color: '#6b7280', fontSize: '11px', marginTop: '4px' }}>
                          Events file will be automatically archived when it reaches this size
                        </small>
                      </div>

                      <label className="config-option" style={{ display: 'none' }}>
                        <input type="checkbox" checked={formConfig?.dataSettings?.autoCleanup === true}
                          onChange={(e) => setFormConfig({ ...formConfig, dataSettings: { ...(formConfig?.dataSettings || {}), autoCleanup: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Automatic Cleanup</span><span className="option-desc">Automatically remove old events based on retention period</span></div>
                      </label>

                      <div className="config-field" style={{ display: 'none' }}>
                        <label>Retention Days</label>
                        <select value={formConfig?.dataSettings?.retentionDays ?? 30}
                          onChange={(e) => setFormConfig({ ...formConfig, dataSettings: { ...(formConfig?.dataSettings || {}), retentionDays: parseInt(e.target.value) } })}>
                          <option value={7}>7 days</option>
                          <option value={30}>30 days</option>
                          <option value={90}>90 days</option>
                          <option value={365}>1 year</option>
                        </select>
                      </div>
                    </div>
                  </section>

                  <section className="config-group">
                    <h4>⚙️ Display Settings</h4>
                    <p className="config-description">Dashboard refresh and display options.</p>
                    <div className="config-fields">
                      <label className="config-option">
                        <input type="checkbox" checked={formConfig?.dataSettings?.saveLocalHostEvent === true}
                          onChange={(e) => setFormConfig({ ...formConfig, dataSettings: { ...(formConfig?.dataSettings || {}), saveLocalHostEvent: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Save Localhost Events</span><span className="option-desc">Allow saving events originating from localhost (127.0.0.1 / ::1). Default: disabled.</span></div>
                      </label>
                      <label className="config-option">
                        <input type="checkbox" checked={formConfig?.displaySettings?.autoRefresh === true}
                          onChange={(e) => setFormConfig({ ...formConfig, displaySettings: { ...(formConfig?.displaySettings || {}), autoRefresh: e.target.checked } })} />
                        <div className="option-info"><span className="option-title">Auto Refresh</span><span className="option-desc">Automatically refresh dashboard data</span></div>
                      </label>

                      <div className="config-field">
                        <label>Refresh Interval (ms)</label>
                        <input type="number" min={1000} step={1000} value={formConfig?.displaySettings?.refreshInterval ?? 60000}
                          onChange={(e) => setFormConfig({ ...formConfig, displaySettings: { ...(formConfig?.displaySettings || {}), refreshInterval: parseInt(e.target.value || '0') } })} />
                      </div>
                    </div>
                  </section>

                  <div className="config-actions">
                    <button className="btn btn-primary btn-lg" type="submit" disabled={configSaving || !formConfig}>{configSaving ? 'Saving…' : '💾 Save Configuration'}</button>
                    <button type="button" className="btn btn-outline btn-lg" style={{ marginLeft: 8 }} onClick={() => { setFormConfig(DEFAULT_CONFIG); }}>🔄 Reset to Defaults</button>
                  </div>
                </form>
                <div style={{ marginTop: 12 }} />
                {toast ? (
                  <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
                ) : null}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <EventDetailModal
        show={showModal}
        event={modalEvent}
        loading={modalLoading}
        onClose={() => setShowModal(false)}
      />

      {/* Rotate File Modal */}
      {showRotateModal && (
        <div className="rotate-data-modal">
          <div className="rotate-data-modal-content">
            <h3>🔄 Rotate File</h3>
            <p>
              ⚠️ <strong>WARNING:</strong> This will archive the current events file and create a new empty events file.
            </p>
            <p style={{ fontSize: 14, color: '#6b7280' }}>
              The current events file will be compressed and moved to archives. This action cannot be undone.
            </p>
            <p>
              Please enter the admin password to confirm:
            </p>
            <input
              type="password"
              value={rotatePassword}
              onChange={(e) => setRotatePassword(e.target.value)}
              placeholder="Enter password..."
              onKeyPress={(e) => e.key === 'Enter' && handleRotateEventsFile()}
            />
            
            <div className="rotate-data-modal-actions">
              <button 
                className="btn btn-cancel"
                onClick={() => {
                  setShowRotateModal(false);
                  setRotatePassword('');
                }}
                disabled={rotating}
              >
                Cancel
              </button>
              <button 
                className="btn btn-confirm"
                onClick={handleRotateEventsFile}
                disabled={rotating || !rotatePassword}
              >
                {rotating ? 'Processing...' : 'Rotate File'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Archive Modal */}
      {showDeleteModal && (
        <div className="delete-archive-modal">
          <div className="delete-archive-modal-content">
            <h3>🗑️ Delete Archive</h3>
            <p>
              ⚠️ <strong>WARNING:</strong> This will permanently delete the archive file.
            </p>
            <p style={{ fontSize: 14, color: '#6b7280' }}>
              This action cannot be undone. The archive file will be permanently removed from the server.
            </p>
            <p>
              Archive to delete:
            </p>
            <div className="archive-name">
              {archiveToDelete}
            </div>
            <p>
              Please enter the admin password to confirm:
            </p>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter password..."
              onKeyPress={(e) => e.key === 'Enter' && handleDeleteArchive()}
            />
            
            <div className="delete-archive-modal-actions">
              <button 
                className="btn btn-cancel"
                onClick={() => {
                  setShowDeleteModal(false);
                  setArchiveToDelete(null);
                  setDeletePassword('');
                }}
                disabled={deleting}
              >
                Cancel
              </button>
              <button 
                className="btn btn-confirm"
                onClick={handleDeleteArchive}
                disabled={deleting || !deletePassword}
              >
                {deleting ? 'Deleting...' : 'Delete Archive'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DetailedAnalytics

