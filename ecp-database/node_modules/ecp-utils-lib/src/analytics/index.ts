/**
 * ECP Analytics - Custom analytics solution for MFE architecture
 * 
 * This module provides comprehensive analytics tracking for the ECP portal
 * and all micro-frontends without requiring external services.
 * 
 * Features:
 * - Page view tracking across all MFEs
 * - Automatic click and interaction tracking
 * - Form submission and error tracking
 * - Performance monitoring
 * - Session management
 * - Offline-capable with local storage
 * 
 * @example
 * ```typescript
 * import { analytics, usePageTracking, useAnalytics } from 'ecp-utils-lib';
 * 
 * // Initialize analytics (typically in main app)
 * analytics.initialize('user-123');
 * 
 * // In React components
 * function MyComponent() {
 *   usePageTracking();
 *   const { trackButtonClick } = useAnalytics();
 *   
 *   return (
 *     <button onClick={() => trackButtonClick('save-button')}>
 *       Save
 *     </button>
 *   );
 * }
 * ```
 */

// Core analytics service
export { 
  AnalyticsService, 
  analytics,
  type AnalyticsEvent,
  type AnalyticsConfig,
  type PageViewEvent,
  type ClickEvent,
  type InteractionEvent,
  type LoginEvent
} from './analytics-service';

// Re-import for use in setupAnalytics function
import { analytics } from './analytics-service';
import { clickTracker } from './tracking-utils';

// React hooks
export {
  usePageTracking,
  useAnalytics,
  useComponentTracking,
  useTimeTracking,
  withAnalytics
} from './react-hooks';

// Tracking utilities
export {
  clickTracker,
  ClickTracker,
  FormTracker,
  PerformanceTracker,
  type ClickTrackingOptions
} from './tracking-utils';

// API client for shared API integration
export {
  registerAnalyticsAPI,
  trackLogin,
  initializeAnalyticsAPI,
  sendAnalyticsEvents,
  fetchAnalyticsConfig
} from './api-client';

/**
 * Quick setup function for common analytics configuration
 */
export function setupAnalytics(config: {
  userId?: string;
  baseUrl?: string;
  enableClickTracking?: boolean;
  enablePerformanceTracking?: boolean;
  enabled?: boolean;
  pageReadyTimeout?: number;
  maxBufferSize?: number;
  flushInterval?: number;
  trackPageViews?: boolean;
  trackClicks?: boolean;
  trackInteractions?: boolean;
  trackLogins?: boolean;
}) {
  const {
    userId,
    baseUrl,
    enableClickTracking = true,
    enablePerformanceTracking = true,
    enabled = true,
    
    maxBufferSize
    ,
    flushInterval,
    trackPageViews,
    trackClicks,
    trackInteractions,
    trackLogins,
  } = config;

  // Initialize main analytics service
  analytics.initialize(userId, { enabled, baseUrl, maxBufferSize, flushInterval, trackPageViews, trackClicks, trackInteractions, trackLogins });

  // Setup automatic click tracking
  if (enableClickTracking) {
    clickTracker.initialize({
      enabled: true,
      trackText: true,
      trackCoordinates: false, // Disable coordinates for privacy
      excludeSelectors: [
        '[data-analytics-ignore]',
        '.analytics-ignore',
        '[type="password"]',
        '.sensitive-content'
      ]
    });
  }

  // Performance tracking is auto-enabled in tracking-utils
  if (!enablePerformanceTracking) {
    // You can add logic to disable performance tracking if needed
  }

  return analytics;
}