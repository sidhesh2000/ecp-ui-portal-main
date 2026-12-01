/**
 * Analytics API Service
 * Uses the shared API instance from ecp-store with /mock prefix for analytics endpoints
 */

import { analytics } from './analytics-service';

let analyticsAPI: any = null;
let _cachedConfig: Record<string, any> | null = null;

/**
 * Register the analytics API instance from ecp-store
 * This allows analytics to use the dedicated analytics API configuration
 */
export function registerAnalyticsAPI(apiInstance: any) {
  analyticsAPI = apiInstance;
}

/**
 * Send analytics events to the server using the shared API
 */
export async function sendAnalyticsEvents(events: any[]): Promise<void> {
  if (!analyticsAPI) {
    return; // Silent exit if analytics API not registered
  }

  try {
    await analyticsAPI.post('/analytics/events', { events });
  } catch (error) {
  }
}

/**
 * Track login success/failure using analytics
 */
export function trackLogin(
  success: boolean, 
  username: string, 
  errorMessage?: string, 
  metadata?: Record<string, any>
) {
  // Only emit login events when login tracking is enabled
  try {
    if (!(analytics as any).isTrackingEnabled || !(analytics as any).isTrackingEnabled('logins')) {
      return;
    }
  } catch (e) {
    // If the check fails for any reason, fall back to emitting (fail-open)
  }

  try {
    if (username) {
      // Normalize username to a simple identifier (preserve as provided for now)
      analytics.setUserId(String(username));
    }
  } catch (e) {
    analytics.setUserId(String('unknown'));
  }

  analytics.track({
    type: 'login',
    path: '/login',
    mfe: 'portal',
    metadata: {
      success: success,
      username: username,
      error: errorMessage,
      ...metadata
    }
  });
}

/**
 * Override the analytics service's sendEvents method to use the shared API
 */
export function initializeAnalyticsAPI() {
  if (analyticsAPI) {
    // Override the internal sendEvents method to use analytics API
    const originalSendEvents = (analytics as any).sendEvents;
    if (originalSendEvents) {
      (analytics as any).sendEvents = sendAnalyticsEvents;
    }
  }
}

/**
 * Fetch analytics configuration from the server.
 * Uses the same shared API mechanism as `sendAnalyticsEvents` and caches the result
 * so the network call happens only once per page load.
 */
export async function fetchAnalyticsConfig(): Promise<Record<string, any> | null> {
  if (_cachedConfig) return _cachedConfig;

  if (!analyticsAPI) {
    return null; // Silent exit if analytics API not registered
  }

  try {
    const result = await analyticsAPI.get('/analytics/config');
    const payload = result && result.data ? result.data : result;
    if (payload && typeof payload === 'object') {
      if (payload.config) {
        _cachedConfig = payload.config;
        return _cachedConfig;
      }
      const keys = Object.keys(payload);
      const isConfigLike = keys.includes('trackingSettings') || keys.includes('dataSettings') || keys.includes('trackPageViews') || keys.includes('maxEvents');
      if (isConfigLike) {
        _cachedConfig = payload;
        return _cachedConfig;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}