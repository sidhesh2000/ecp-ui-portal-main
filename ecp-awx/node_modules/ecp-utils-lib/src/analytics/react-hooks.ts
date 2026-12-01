/**
 * React hooks for ECP Analytics
 * Provides easy-to-use hooks for tracking in React components
 */

import React, { useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { analytics, AnalyticsService } from './analytics-service';

/**
 * Hook to automatically track page views on route changes
 */
export function usePageTracking(metadata?: Record<string, any>, options?: { waitForReady?: boolean; timeoutMs?: number }) {
  const location = useLocation();
  const prevLocationRef = useRef<string>('');

  const waitForReady = options?.waitForReady ?? true;
  const timeoutMs = options?.timeoutMs;

  useEffect(() => {
    const currentPath = location.pathname;

    // Only track if the path actually changed
    if (prevLocationRef.current !== currentPath) {
      // Start waiting for page ready if requested
      const start = async () => {
        if (waitForReady) {
          // startWaitingForReady will abort any previous pending and return a promise
          const res = await analytics.startWaitingForReady(currentPath, timeoutMs);
          // res: { status, duration, performance, startTime, endTime, path }
          const pageMeta: Record<string, any> = {
            ...metadata,
            search: location.search,
            hash: location.hash,
            state: location.state,
            page_ready: {
              status: res.status,
              duration: res.duration,
              startTime: res.startTime,
              endTime: res.endTime
            }
          };

          // Merge perf metadata if present
          if (res.performance) {
            pageMeta.performance = { ...(pageMeta.performance || {}), ...res.performance };
          }

          analytics.trackPageView(currentPath, pageMeta);
        } else {
          analytics.trackPageView(currentPath, {
            ...metadata,
            search: location.search,
            hash: location.hash,
            state: location.state
          });
        }
      };

      start();

      prevLocationRef.current = currentPath;
    }
  }, [location, metadata, waitForReady, timeoutMs]);
}

/**
 * Hook for manual event tracking
 */
export function useAnalytics() {
  const trackClick = useCallback((
    elementId?: string,
    elementClass?: string,
    elementText?: string,
    coordinates?: { x: number; y: number },
    metadata?: Record<string, any>
  ) => {
    analytics.trackClick(elementId, elementClass, elementText, coordinates, metadata);
  }, []);

  const trackInteraction = useCallback((
    action: string,
    category?: string,
    label?: string,
    value?: number,
    metadata?: Record<string, any>
  ) => {
    analytics.trackInteraction(action, category, label, value, metadata);
  }, []);

  const trackCustomEvent = useCallback((event: any) => {
    analytics.track(event);
  }, []);

  const trackFormSubmission = useCallback((formName: string, success: boolean, metadata?: Record<string, any>) => {
    analytics.trackInteraction('form_submit', 'forms', formName, success ? 1 : 0, {
      success,
      ...metadata
    });
  }, []);

  const trackButtonClick = useCallback((buttonName: string, metadata?: Record<string, any>) => {
    analytics.trackInteraction('button_click', 'ui', buttonName, 1, metadata);
  }, []);

  const trackError = useCallback((error: Error | string, context?: Record<string, any>) => {
    const errorMessage = error instanceof Error ? error.message : error;
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    analytics.track({
      type: 'error',
      path: window.location.pathname,
      mfe: 'unknown', // Will be detected by service
      metadata: {
        error: errorMessage,
        stack: errorStack,
        ...context
      }
    });
  }, []);

  return {
    trackClick,
    trackInteraction,
    trackCustomEvent,
    trackFormSubmission,
    trackButtonClick,
    trackError,
    analytics
  };
}

/**
 * Hook to track component lifecycle events
 */
export function useComponentTracking(componentName: string, trackMount = true, trackUnmount = true) {
  // Lifecycle interaction events are deprecated per configuration.
  // Keep hook as a no-op to avoid breaking existing imports.
  useRef(componentName);
  useEffect(() => {
    // intentionally no-op
  }, [componentName]);
}

/**
 * Hook to track time spent on a page/component
 */
export function useTimeTracking(eventName: string, category = 'time_tracking') {
  // Time tracking via `interaction` events has been disabled.
  // Use `analytics.track` or custom instrumentation if needed.
  useRef(eventName);
  useEffect(() => {
    // intentionally no-op
  }, [eventName, category]);
}

/**
 * HOC for automatic component tracking
 */
export function withAnalytics<T extends object>(
  WrappedComponent: React.ComponentType<T>,
  componentName: string,
  trackMount = true,
  trackUnmount = true
): React.ComponentType<T> {
  const AnalyticsWrappedComponent = (props: T) => {
    useComponentTracking(componentName, trackMount, trackUnmount);
    return React.createElement(WrappedComponent, props);
  };
  
  // Set display name for debugging
  AnalyticsWrappedComponent.displayName = `withAnalytics(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;
  
  return AnalyticsWrappedComponent;
}