import axios, { AxiosInstance } from 'axios'
import { DashboardData, PageViewsData, EventDetail, AnalyticsConfig } from '../types'

// Function to get base URL with runtime config fallback
const getBaseUrl = (): string => {
  const baseUrl = (window as any).appConfig?.ANALYTICS_BASE_URL || process.env.ANALYTICS_BASE_URL || "/";
  
  // If config not available yet, retry after short delay
  if (!baseUrl && typeof window !== 'undefined') {
    setTimeout(() => {
      const retryUrl = (window as any).appConfig?.ANALYTICS_BASE_URL;
      if (retryUrl) {
        api.defaults.baseURL = retryUrl;
      }
    }, 100);
  }
  
  return baseUrl;
};

const api: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000
})

// Generic API call function that mirrors the previous fetch-based `apiCall`.
// Accepts an `endpoint` (relative or absolute) and an options object similar to `fetch`'s RequestInit.
type ApiCallOptions = {
  method?: string
  headers?: Record<string, string>
  body?: any
}

export const apiCall = async <T>(endpoint: string, options?: ApiCallOptions): Promise<T> => {
  try {
    const method = (options?.method || 'GET').toUpperCase()
    const headers = { 'Content-Type': 'application/json', ...(options?.headers || {}) }

    const axiosConfig: any = {
      url: endpoint,
      method: method as any,
      headers,
      timeout: 15000
    }

    if (method !== 'GET' && options?.body !== undefined) {
      // Preserve body as-is; axios will serialize objects to JSON
      axiosConfig.data = options.body as any
    }

    const resp = await api.request(axiosConfig)
    return resp.data as T
  } catch (err: any) {
    console.error(`API call failed for ${endpoint}:`, err?.message || err, err?.response?.data || '')
    const status = err?.response?.status
    if (status) throw new Error(`HTTP error! status: ${status}`)
    throw err
  }
}

// Fetch main events data (used for both analytics and enhanced analytics)
export const fetchEventsData = async (): Promise<any> => {
  return await apiCall('/analytics/data')
}

// Fetch analytics configuration
export const fetchAnalyticsConfig = async (): Promise<AnalyticsConfig | null> => {
  return await apiCall<AnalyticsConfig>('/analytics/config')
}

// Update analytics configuration
export const updateAnalyticsConfig = async (config: AnalyticsConfig): Promise<void> => {
  await apiCall<void>('/analytics/config', { method: 'POST', body: config })
}

// Fetch event details by ID
export const fetchEventDetails = async (eventId: string): Promise<EventDetail> => {
  const resp: any = await apiCall<any>(`/analytics/events/${eventId}`)
  // Unwrap mock server response shape { success: true, event: {...} }
  return resp?.event ?? resp
}

// Simple in-memory dedupe for event detail requests to avoid duplicate network calls
const _pendingEventRequests: Map<string, Promise<EventDetail>> = new Map()
export const fetchEventDetailsDedupe = async (eventId: string): Promise<EventDetail> => {
  const key = String(eventId)
  if (_pendingEventRequests.has(key)) {
    return _pendingEventRequests.get(key) as Promise<EventDetail>
  }
  const p = apiCall<EventDetail>(`/analytics/events/${key}`)
  _pendingEventRequests.set(key, p)
  try {
    const res = await p
    return res
  } finally {
    _pendingEventRequests.delete(key)
  }
}

// Fetch daily stats for specified number of days
export const fetchDailyStats = async (days: number = 30): Promise<any> => {
  return await apiCall(`/analytics/dashboard?days=${days}`)
}

// New API: fetch modern daily stats from mock server
export const fetchNewDailyStats = async (days: number = 7): Promise<any> => {
  return await apiCall(`/analytics/daily-stats?days=${days}`)
}

// Fetch storage summary (disk usage) for analytics files
export const fetchStorageInfo = async (): Promise<any> => {
  return await apiCall('/analytics/storage')
}

// Helper URL builders for downloading raw analytics files
export const downloadEventsUrl = (): string => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const path = '/analytics/export/events?download=true'
  return base ? `${base}${path}` : path
}

export const downloadAggregatesUrl = (): string => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const path = '/analytics/export/aggregates?download=true'
  return base ? `${base}${path}` : path
}

export const downloadSessionsUrl = (): string => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const path = '/analytics/export/sessions?download=true'
  return base ? `${base}${path}` : path
}

// Download CSV for a given date (returns a redirectable URL or blob)
export const downloadDailyStatsCsvUrl = (date: string) => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const path = `/analytics/daily-stats/download?date=${encodeURIComponent(date)}`
  // If base is empty, return a relative URL so the browser uses the current origin.
  return base ? `${base}${path}` : path
}

// Fetch new summary endpoint for the modern dashboard. Return in the { success, data } shape
export const fetchSummaryData = async (): Promise<any> => {
  const resp = await apiCall('/analytics/summary')
  return { success: true, data: resp }
}

// Fetch timeline chart data for a specific date
export const fetchTimelineData = async (): Promise<any> => {
  return await apiCall(`/analytics/charts/timeline`)
}

// Rotate events file manually
export const rotateEventsFile = async (): Promise<any> => {
  return await apiCall('/analytics/rotate', { method: 'POST' })
}

// Download archive file by filename
export const downloadArchiveUrl = (filename: string): string => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const path = `/analytics/archives/${encodeURIComponent(filename)}`
  return base ? `${base}${path}` : path
}

// Delete archive file by filename
export const deleteArchiveFile = async (filename: string): Promise<any> => {
  return await apiCall(`/analytics/archives/${encodeURIComponent(filename)}`, { method: 'DELETE' })
}
// Legacy methods for backward compatibility
export const fetchDashboardData = async (days: number = 7): Promise<DashboardData> => {
  console.log(`Dashboard data requested for ${days} days`)
  return await fetchEventsData()
}

export const fetchPageViewsData = async (): Promise<PageViewsData> => {
  return await apiCall<PageViewsData>('/analytics/page-views')
}

export const saveAnalyticsConfig = async (config: AnalyticsConfig): Promise<void> => {
  await updateAnalyticsConfig(config)
}

export const clearAllData = async (password: string): Promise<void> => {
  await apiCall('/analytics/clear', { method: 'DELETE', body: { password } })
}
// New server-side paginated events endpoint
export type EventsQuery = {
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  id?: string
  mfe?: string
  type?: string
  session_id?: string
  client_ip?: string
  datetime_from?: string
  datetime_to?: string
  combineInteractionEvents?: boolean
}

export const fetchPagedEvents = async (query: EventsQuery): Promise<any> => {
  return await apiCall('/analytics/detailed/events', { method: 'POST', body: query })
}

// Upload helpers for importing raw analytics files (multipart/form-data)
// NOTE: Mock server expects raw JSON bodies (application/json). Read the provided File, parse JSON,
// and POST it as JSON so the mock endpoints receive the expected payload shape.
export const uploadEventsFile = async (file: File): Promise<any> => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const url = base ? `${base}/analytics/upload/events` : '/analytics/upload/events'
  const fd = new FormData()
  fd.append('file', file, file.name)
  const resp = await axios.post(url, fd)
  return resp.data
}

export const uploadAggregatesFile = async (file: File): Promise<any> => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const url = base ? `${base}/analytics/upload/aggregates` : '/analytics/upload/aggregates'
  const fd = new FormData()
  fd.append('file', file, file.name)
  const resp = await axios.post(url, fd)
  return resp.data
}

export const uploadSessionsFile = async (file: File): Promise<any> => {
  const base = (getBaseUrl() && getBaseUrl() !== 'undefined') ? getBaseUrl().replace(/\/$/, '') : ''
  const url = base ? `${base}/analytics/upload/sessions` : '/analytics/upload/sessions'
  const fd = new FormData()
  fd.append('file', file, file.name)
  const resp = await axios.post(url, fd)
  return resp.data
}