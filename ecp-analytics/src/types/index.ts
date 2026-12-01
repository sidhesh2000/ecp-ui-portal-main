export interface EventData {
  id: string
  timestamp: number
  sessionId: string
  type: 'page_view' | 'click' | 'login' | 'interaction' | 'custom'
  path: string
  mfe: 'portal' | 'compute' | 'storage' | 'network' | 'identity'
  pageTitle?: string
  loadTime?: number
  userAgent?: string
  referrer?: string
  metadata: Record<string, any>
  clientIP: string
  serverTimestamp: number
}

export interface PageData {
  path: string
  views: number
}

export interface TimelineData {
  date: string
  page_views: number
  clicks: number
  interactions: number
  unique_sessions: string[]
  unique_users: string[]
}

export interface MfeUsageData {
  mfe: string
  page_views: number
  interactions: number
  unique_sessions: string[]
}

export interface DashboardSummary {
  total_events: number
  total_page_views: number
  unique_sessions: number
  unique_users: number
  date_range: {
    start: string
    end: string
  }
}

export interface DashboardData {
  summary: DashboardSummary
  timeline: TimelineData[]
  top_pages: PageData[]
  mfe_usage: MfeUsageData[]
  recent_events: EventData[]
}

export interface PageViewsData {
  page_views: Array<{ path: string; views: number }>
  total_paths: number
  total_views: number
}

export interface EventDetail extends EventData {
  // Additional fields for detailed view
}

export interface AnalyticsConfig {
  trackingSettings: {
    trackPageViews: boolean
    trackClicks: boolean
    trackInteractions: boolean
    trackLogins: boolean
  }
  dataSettings: {
    maxEvents: number
    autoCleanup: boolean
    retentionDays: number
  }
  displaySettings: {
    autoRefresh: boolean
    refreshInterval: number
    eventsPerPage?: number
  }
}

export type MfeType = 'portal' | 'compute' | 'storage' | 'network' | 'identity'
export type EventType = 'page_view' | 'click' | 'login' | 'interaction' | 'custom'