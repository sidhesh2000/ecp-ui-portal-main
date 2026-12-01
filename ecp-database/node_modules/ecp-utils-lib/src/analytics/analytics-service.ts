/**
 * ECP Analytics Service
 * Custom analytics solution for MFE architecture without external dependencies
 */

import { sendAnalyticsEvents } from './api-client';

export interface AnalyticsConfig {
  enabled?: boolean;
  baseUrl?: string;
  flushInterval?: number;
  trackClicks?: boolean;
  trackInteractions?: boolean;
  trackLogins?: boolean;
  trackPageViews?: boolean;
  pageReadyTimeout?: number; // in milliseconds
  maxBufferSize?: number;
}

export interface AnalyticsEvent {
  id: string;
  timestamp: number;
  sessionId: string;
  userId?: string;
  type: 'page_view' | 'click' | 'interaction' | 'error' | 'custom' | 'login';
  path: string;
  mfe: string;
  metadata?: Record<string, any>;
  userAgent?: string;
  referrer?: string;
  duration?: number;
  clientIP?: string;
}

export interface PageViewEvent extends AnalyticsEvent {
  type: 'page_view';
  pageTitle?: string;
  loadTime?: number;
}

export interface ClickEvent extends AnalyticsEvent {
  type: 'click';
  elementId?: string;
  elementClass?: string;
  elementText?: string;
  coordinates?: { x: number; y: number };
}

export interface InteractionEvent extends AnalyticsEvent {
  type: 'interaction';
  action: string;
  category?: string;
  label?: string;
  value?: number;
}

export interface LoginEvent extends AnalyticsEvent {
  type: 'login';
  success: boolean;
  username: string;
  error?: string;
}

export class AnalyticsService {
  private static instance: AnalyticsService;
  private sessionId: string;
  private userId?: string;
  private baseUrl: string;
  private buffer: AnalyticsEvent[] = [];
  private maxBufferSize: number = 10;
  private flushInterval: number = 30000; // 30 seconds
  private flushTimer?: NodeJS.Timeout;
  private enabled: boolean = true;
  private config: AnalyticsConfig = {
    enabled: true,
    trackPageViews: true,
    trackClicks: true,
      trackInteractions: true,
      trackLogins: true,
    // pageReadyTimeout removed — SPA page-ready waits use explicit timeouts when calling startWaitingForReady
    pageReadyTimeout: undefined as any
  };

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.userId = this.restoreUserId(); // Restore user ID from storage like session ID
    this.baseUrl = this.getBaseUrl();
    this.setupAutoFlush();
    this.setupUnloadHandler();
  }

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  /**
   * Initialize analytics with user context
   */
  public initialize(userId?: string, options?: AnalyticsConfig): void {
    // Only set userId if explicitly provided (like session ID logic)
    if (userId !== undefined) {
      this.setUserId(userId); // Use setUserId to persist to storage
    }
    
    if (options) {
      this.config = { ...this.config, ...options };
      this.enabled = this.config.enabled ?? true;
      if (this.config.baseUrl) this.baseUrl = this.config.baseUrl;
      if (this.config.flushInterval) {
        this.flushInterval = this.config.flushInterval;
        this.setupAutoFlush();
      }
      if (typeof options.maxBufferSize === 'number') {
        this.maxBufferSize = options.maxBufferSize;
      }
      // Respect explicit trackLogins if provided
      if (typeof options.trackLogins === 'boolean') {
        this.config.trackLogins = options.trackLogins;
      }
    }

    // Note: analytics initialization event removed by request.
    // If needed in the future, re-enable a stable `analytics_initialized` event here.
  }

  /**
   * Track page view
   */
  public trackPageView(path?: string, metadata?: Record<string, any>): void {
    if (!this.enabled || !this.config.trackPageViews) return;

    const currentPath = path || window.location.pathname;
    const pageTitle = document.title;

    // Collect navigation timing only for initial full-page loads or when
    // performance metadata is explicitly provided. For SPA route changes
    // we rely on `startWaitingForReady` / `markPageReady` to supply
    // per-route performance data — otherwise using the NavigationTiming
    // entry would incorrectly report the original page load time for
    // all subsequent views.
    let loadTime: number | undefined = undefined;
    const perfMetadata: Record<string, any> = {};

    try {
      if (metadata && metadata.performance) {
        Object.assign(perfMetadata, metadata.performance);
        if (typeof perfMetadata.load_complete_time === 'number') {
          loadTime = perfMetadata.load_complete_time;
        }
      } else if (metadata && metadata.initial_load) {
        if (typeof performance !== 'undefined' && (performance as any).getEntriesByType) {
          const navEntries = (performance as any).getEntriesByType('navigation');
          const perfEntry = Array.isArray(navEntries) && navEntries.length > 0 ? navEntries[0] : undefined;
          if (perfEntry) {
            if (perfEntry.loadEventEnd && perfEntry.fetchStart) {
              loadTime = perfEntry.loadEventEnd - perfEntry.fetchStart;
            }

            perfMetadata.dns_time = perfEntry.domainLookupEnd - perfEntry.domainLookupStart;
            perfMetadata.connect_time = perfEntry.connectEnd - perfEntry.connectStart;
            perfMetadata.response_time = perfEntry.responseEnd - perfEntry.responseStart;
            perfMetadata.dom_ready_time = perfEntry.domContentLoadedEventEnd - perfEntry.fetchStart;
            perfMetadata.load_complete_time = perfEntry.loadEventEnd - perfEntry.fetchStart;
          }
        }
      }
    } catch (e) {
      // ignore perf errors
    }

    // Ensure performance metadata has numeric fallbacks so downstream
    // consumers always receive a consistent shape and won't break.
    const defaultPerf = {
      dns_time: 0,
      connect_time: 0,
      response_time: 0,
      dom_ready_time: 0,
      load_complete_time: 0
    };

    const finalPerf = Object.keys(perfMetadata).length ? { ...defaultPerf, ...perfMetadata } : { ...defaultPerf };

    // Prefer derived loadTime, otherwise fall back to provided perf field, then 0
    if (typeof loadTime !== 'number' || Number.isNaN(loadTime)) {
      loadTime = typeof finalPerf.load_complete_time === 'number' ? finalPerf.load_complete_time : 0;
    }

    const event: PageViewEvent = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.resolveUserId(),
      type: 'page_view',
      path: currentPath,
      mfe: this.detectMFE(currentPath),
      pageTitle,
      loadTime: loadTime ?? 0,
      userAgent: navigator.userAgent,
      referrer: document.referrer,
      metadata: metadata ? { ...metadata, performance: { ...finalPerf, ...(metadata.performance || {}) } } : { performance: finalPerf }
    };

    this.addToBuffer(event);
  }

  /**
   * Track click event
   */
  public trackClick(
    elementId?: string,
    elementClass?: string,
    elementText?: string,
    coordinates?: { x: number; y: number },
    metadata?: Record<string, any>
  ): void {
    if (!this.enabled || !this.config.trackClicks) return;

    // Truncate class/text to 30 chars for privacy/size
    const safeElementClass = typeof elementClass === 'string' ? elementClass.substring(0, 30) : elementClass;
    const safeElementText = typeof elementText === 'string' ? elementText.substring(0, 30) : elementText;

    const event: ClickEvent = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.resolveUserId(),
      type: 'click',
      path: window.location.pathname,
      mfe: this.detectMFE(),
      elementId,
      elementClass: safeElementClass,
      elementText: safeElementText,
      coordinates,
      metadata
    };

    this.addToBuffer(event);
  }

  private truncateString(value?: string, max: number = 30): string | undefined {
    if (typeof value !== 'string') return value;
    return value.length > max ? value.substring(0, max) : value;
  }

  private sanitizeMetadata(metadata?: Record<string, any>, max: number = 30): Record<string, any> | undefined {
    if (!metadata) return metadata;
    const out: Record<string, any> = {};
    for (const k of Object.keys(metadata)) {
      const v = metadata[k];
      if (typeof v === 'string') {
        out[k] = this.truncateString(v, max);
      } else if (Array.isArray(v)) {
        out[k] = v.map((item) => (typeof item === 'string' ? this.truncateString(item, max) : item));
      } else if (v && typeof v === 'object') {
        // shallow copy for objects (do not recurse deeply)
        out[k] = v;
      } else {
        out[k] = v;
      }
    }
    return out;
  }

  /**
   * Track custom interactions
   */
  public trackInteraction(
    action: string,
    category?: string,
    label?: string,
    value?: number,
    metadata?: Record<string, any>
  ): void {
    if (!this.enabled || !this.config.trackInteractions) return;

    // Only allow specific interaction actions to be tracked
    const allowedActions = ['form_submit', 'button_click'];
    if (!allowedActions.includes(action)) {
      return;
    }

    const safeLabel = this.truncateString(label, 30);
    const safeMetadata = this.sanitizeMetadata(metadata, 30);

    const event: InteractionEvent = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.resolveUserId(),
      type: 'interaction',
      path: window.location.pathname,
      mfe: this.detectMFE(),
      action,
      category: this.truncateString(category, 30),
      label: safeLabel,
      value,
      metadata: safeMetadata
    };

    this.addToBuffer(event);
  }

  /**
   * Query whether a specific tracking category is enabled.
   * Supported keys: 'pageViews', 'clicks', 'interactions', 'logins'
   */
  public isTrackingEnabled(key: 'pageViews' | 'clicks' | 'interactions' | 'logins'): boolean {
    if (!this.enabled) return false;
    switch (key) {
      case 'pageViews':
        return Boolean(this.config.trackPageViews);
      case 'clicks':
        return Boolean(this.config.trackClicks);
      case 'interactions':
        return Boolean(this.config.trackInteractions);
      case 'logins':
        return Boolean(this.config.trackLogins);
      default:
        return false;
    }
  }

  /**
   * Track generic event
   */
  public track(event: Partial<AnalyticsEvent>): void {
    if (!this.enabled) return;

    const fullEvent: AnalyticsEvent = {
      id: this.generateEventId(),
      timestamp: Date.now(),
      sessionId: this.sessionId,
      path: window.location.pathname,
      mfe: this.detectMFE(),
      userAgent: navigator.userAgent,
      ...event,
      userId: event.userId ?? this.resolveUserId()
    } as AnalyticsEvent;

    this.addToBuffer(fullEvent);
  }

  /**
   * Register shared API object for consistent URL handling
   */
  public static registerSharedAPI(apiInstance: any): void {
    if (typeof window !== 'undefined') {
      (window as any).ecpAPI = apiInstance;
    }
  }
  /**
   * Set user identifier and persist to storage (like session ID)
   */
  public setUserId(userId: string): void {
    this.userId = userId;
    // Persist to sessionStorage like session ID pattern
    try {
      if (userId && userId !== '-') {
        sessionStorage.setItem('ecp_analytics_user', JSON.stringify({ id: userId, set: Date.now() }));
      } else {
        sessionStorage.removeItem('ecp_analytics_user');
      }
    } catch { /* ignore storage errors */ }
  }

  /**
   * Enable/disable tracking
   */
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Manually flush buffered events using shared API
   */
  public async flush(): Promise<void> {
    if (this.buffer.length === 0) return;

    const events = [...this.buffer];
    this.buffer = [];

    try {
      // Use the API client which uses shared API with /mock prefix
      await sendAnalyticsEvents(events);
      
    } catch (error) {
      // Re-add events to buffer if failed
      this.buffer.unshift(...events);
      console.warn('Analytics flush error:', error);
    }
  }

  /**
   * Get current session information
   */
  public getSession(): { sessionId: string; userId?: string } {
    return {
      sessionId: this.sessionId,
      userId: this.userId
    };
  }

  private addToBuffer(event: AnalyticsEvent): void {
    this.buffer.push(event);

    if (this.buffer.length >= this.maxBufferSize) {
      // Run flush in background without blocking main thread
      this.flush().catch(error => {
        console.warn('Buffer flush error:', error);
      });
    }
  }

  private setupAutoFlush(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    
    this.flushTimer = setInterval(() => {
      // Run flush in background without blocking
      this.flush().catch(error => {
        console.warn('Background analytics flush error:', error);
      });
    }, this.flushInterval);
  }

  private setupUnloadHandler(): void {
    window.addEventListener('beforeunload', () => {
      // Use sendBeacon for reliable delivery on page unload
      if (this.buffer.length > 0 && navigator.sendBeacon) {
        const data = JSON.stringify({ events: this.buffer });
        navigator.sendBeacon(`${this.baseUrl}/analytics/events`, data);
      }
    });
  }

  private generateSessionId(): string {
    // If we're on the login page (or root) we always create a fresh session
    const path = (typeof window !== 'undefined' && window.location && window.location.pathname) ? window.location.pathname : '/';
    const isLoginPath = path === '/' || path.startsWith('/login');

    // Try to get existing session from sessionStorage for session persistence
    const existingSession = sessionStorage.getItem('ecp_analytics_session');
    if (existingSession && !isLoginPath) {
      try {
        const sessionData = JSON.parse(existingSession);
        return sessionData.id;
      } catch {
        // Invalid session data, fall through to create new one
      }
    }

    // Create new session id: ecp_<timestamp> (milliseconds precision)
    const newSessionId = `ecp_${Date.now()}`;
    try {
      sessionStorage.setItem('ecp_analytics_session', JSON.stringify({ id: newSessionId, created: Date.now() }));
    } catch { /* ignore storage errors */ }
    return newSessionId;
  }

  /**
   * Explicitly set the session id and optionally persist it.
   */
  public setSessionId(sessionId: string, persist: boolean = false): void {
    // Normalize incoming session id to canonical form: ecp_<timestamp>
    let normalized = sessionId;
    if (typeof sessionId === 'string') {
      const m = sessionId.match(/^(ecp_\d{10,})/);
      normalized = m ? m[1] : sessionId;
    }
    this.sessionId = normalized;
    if (persist) {
      try { sessionStorage.setItem('ecp_analytics_session', JSON.stringify({ id: normalized, created: Date.now() })); } catch {}
    }
  }

  /**
   * Create and return a new compact session id. Optionally persist.
   */
  public createSessionId(persist: boolean = false): string {
    const id = `ecp_${Date.now()}`;
    this.setSessionId(id, persist);
    return id;
  }

  /**
   * Clear user ID (same pattern as session management)
   */
  public clearUserId(): void {
    this.userId = undefined;
    try {
      sessionStorage.removeItem('ecp_analytics_user');
    } catch { /* ignore storage errors */ }
  }

  private generateEventId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private detectMFE(path?: string): string {
    const currentPath = path || window.location.pathname;
    
    if (currentPath.startsWith('/compute') || currentPath.startsWith('/infra')) return 'compute';
    if (currentPath.startsWith('/storage')) return 'storage';
    if (currentPath.startsWith('/network') || currentPath.startsWith('/orchestration')) return 'network';
    if (currentPath.startsWith('/identity')) return 'identity';
    if (currentPath === '/' || currentPath.startsWith('/login') || currentPath.startsWith('/dashboard')) return 'portal';
    
    return 'portal'; // default
  }

  // --- Page-ready waiting support for SPA navigations ---
  private pendingPageView?: {
    path: string;
    start: number;
    resolve: (v: any) => void;
    timer?: any;
  };

  /**
   * Start waiting for a page-ready signal for the given `path`.
   * Resolves with an object: { status: 'ready'|'timed_out'|'aborted', duration, performance?, startTime, endTime, path }
   * If another pending page view exists it will be aborted first (and that resolver will get an `aborted` status).
   */
  public startWaitingForReady(path: string, timeoutMs?: number): Promise<any> {
    // Abort any existing pending page view (mark it as aborted)
    if (this.pendingPageView) {
      try {
        const prev = this.pendingPageView;
        clearTimeout(prev.timer);
        prev.resolve({ status: 'aborted', duration: Date.now() - prev.start, startTime: prev.start, endTime: Date.now(), path: prev.path });
      } catch (e) { /* ignore */ }
      this.pendingPageView = undefined;
    }

    const start = Date.now();
    return new Promise((resolve) => {
      const effectiveTimeout = typeof timeoutMs === 'number' ? timeoutMs : 30000;
      const timer = setTimeout(() => {
        // Timeout -> timed_out
        if (this.pendingPageView && this.pendingPageView.path === path) {
          this.pendingPageView = undefined;
        }
        resolve({ status: 'timed_out', duration: Date.now() - start, startTime: start, endTime: Date.now(), path });
      }, effectiveTimeout);

      this.pendingPageView = { path, start, resolve, timer };
    });
  }

  /**
   * Mark the current pending page as ready. Optionally supply performance metadata.
   * Returns true if a pending page was resolved.
   */
  public markPageReady(performanceMetadata?: Record<string, any>): boolean {
    if (!this.pendingPageView) return false;
    try {
      const { resolve, start, timer, path } = this.pendingPageView;
      clearTimeout(timer);
      const endTime = Date.now();
      resolve({ status: 'ready', duration: endTime - start, performance: performanceMetadata, startTime: start, endTime, path });
    } catch (e) { /* ignore */ }
    this.pendingPageView = undefined;
    return true;
  }

  /**
   * Abort the pending page view if it matches `path` (or abort any if no path provided).
   */
  public abortPendingPageViewForPath(path?: string): boolean {
    if (!this.pendingPageView) return false;
    const { resolve, start, timer } = this.pendingPageView;
    if (path && this.pendingPageView.path !== path) return false;
    clearTimeout(timer);
    resolve({ status: 'aborted', duration: Date.now() - start, startTime: start, endTime: Date.now(), path: this.pendingPageView.path });
    this.pendingPageView = undefined;
    return true;
  }

  private getBaseUrl(): string {
    // Use environment variable or default to mock server (browser compatible)
    return (typeof process !== 'undefined' && process.env?.BASE_URL) || 'http://localhost:8080';
  }

  /**
   * Restore user ID from sessionStorage (same pattern as session ID)
   */
  private restoreUserId(): string | undefined {
    // If we're on the login page (or root) we always reset user ID (same as session ID logic)
    const path = (typeof window !== 'undefined' && window.location && window.location.pathname) ? window.location.pathname : '/';
    const isLoginPath = path === '/' || path.startsWith('/login');
    
    // Clear stored user ID when on login page to reset for new user
    if (isLoginPath) {
      try {
        sessionStorage.removeItem('ecp_analytics_user');
      } catch { /* ignore storage errors */ }
      return undefined; // Return undefined, which resolves to "-"
    }
    
    // Try to restore existing user ID only when NOT on login page
    try {
      const existingUser = sessionStorage.getItem('ecp_analytics_user');
      if (existingUser) {
        const userData = JSON.parse(existingUser);
        return userData.id;
      }
    } catch {
      // Invalid data, fall through
    }
    return undefined;
  }

  /**
   * Resolve a userId for events - checks memory first, then storage (like session ID)
   */
  private resolveUserId(): string {
    if (this.userId) return this.userId;
    
    // Try to restore from storage (same pattern as generateSessionId)
    const restored = this.restoreUserId();
    if (restored) {
      this.userId = restored;
      return restored;
    }
    
    return '-'; // Fallback placeholder
  }
}

// Export singleton instance
export const analytics = AnalyticsService.getInstance();