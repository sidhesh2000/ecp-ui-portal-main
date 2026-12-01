/**
 * Centralized Portal Analytics Service
 * Tracks all MFE navigation and interactions from portal level only
 */

import { useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'ecp-store/AppProvider';
import { analytics, trackLogin, registerAnalyticsAPI, fetchAnalyticsConfig } from 'ecp-utils-lib';
import { store } from 'ecp-store/store';
import analyticsApi from 'ecp-store/analyticsApi';

/**
 * Master analytics hook for portal - tracks all MFE interactions
 */
export function usePortalAnalytics() {
  const location = useLocation();
  
  // Monitor login state changes for analytics
  type RootState = ReturnType<typeof store.getState>;
  const loginStatus = useSelector((state: RootState) => state.loginReducer.status);
  const loginError = useSelector((state: RootState) => state.loginReducer.error);
  const loginResponse = useSelector((state: RootState) => state.loginReducer.items);

  useEffect(() => {
    // Register dedicated analytics API for analytics events
    registerAnalyticsAPI(analyticsApi);
    
    // Initialize analytics when portal loads. Fetch remote config once (cached) and merge
    (async () => {
      const defaults = {
        // Disable tracking by default; enable only when remote config explicitly allows it.
        enabled: false,
        baseUrl: (typeof process !== 'undefined' && process.env?.ANALYTICS_BASE_URL) || 'http://localhost:8080',
        flushInterval: 30000,
        trackPageViews: true,
        trackClicks: true,
        trackInteractions: true,
        maxBufferSize: 10,
        // sessionTimeout removed — sessions persist until user returns to login
      };

      let remoteConfig = null;
      let remoteFetchFailed = false;
      try {
        remoteConfig = await fetchAnalyticsConfig();
      } catch (e) {
        // mark failure so we default to disabling tracking unless remote explicitly enables it
        remoteFetchFailed = true
      }

      // Only read config in the specified shape: { trackingSettings: { ... } }
      const mappedRemote: Record<string, any> = {};
      if (remoteConfig && remoteConfig.trackingSettings && typeof remoteConfig.trackingSettings === 'object') {
        const ts = remoteConfig.trackingSettings;
        if (typeof ts.enableTracking === 'boolean') mappedRemote.enabled = ts.enableTracking;
        if (typeof ts.eventFlushInterval === 'number') mappedRemote.flushInterval = ts.eventFlushInterval;
        if (typeof ts.maxEventBufferSize === 'number') mappedRemote.maxBufferSize = ts.maxEventBufferSize;
        if (typeof ts.trackPageViews === 'boolean') mappedRemote.trackPageViews = ts.trackPageViews;
        if (typeof ts.trackClicks === 'boolean') mappedRemote.trackClicks = ts.trackClicks;
        if (typeof ts.trackInteractions === 'boolean') mappedRemote.trackInteractions = ts.trackInteractions;
        if (typeof ts.trackLogins === 'boolean') mappedRemote.trackLogins = ts.trackLogins;
      }

      const finalConfig: any = { ...defaults, ...(mappedRemote || {}) };

      // If remote fetch failed and remote config did not explicitly set enabled, keep tracking disabled
      if (remoteFetchFailed && typeof mappedRemote.enabled === 'undefined') {
        finalConfig.enabled = false
      }

      // Respect server-side localhost saving flag: if server explicitly disallows saving localhost events
      // and the user is running the portal on a localhost URL, force-disable tracking regardless of remote enable flag.
      try {
        const saveLocalHostEvent = remoteConfig && remoteConfig.dataSettings && typeof remoteConfig.dataSettings.saveLocalHostEvent !== 'undefined'
          ? Boolean(remoteConfig.dataSettings.saveLocalHostEvent)
          : undefined;

        if (saveLocalHostEvent === false) {
          const hostname = typeof window !== 'undefined' && window.location && window.location.hostname ? window.location.hostname : '';
          if (hostname && hostname.indexOf('localhost') !== -1) {
            finalConfig.enabled = false;
          }
        }
      } catch (err) {
        // non-fatal — fall back to existing logic
      }

      analytics.initialize(undefined, finalConfig as any);

      // Track initial page load (buffered, not flushed immediately)
      const initialMfe = detectMFEFromPath(window.location.pathname);
      analytics.trackPageView(window.location.pathname, {
        mfe: initialMfe,
        search: window.location.search,
        hash: window.location.hash,
        referrer: document.referrer,
        timestamp: Date.now(),
        initial_load: true
      });
    })();

    // Setup global click tracking for all MFEs
    // Only emit interactions for button-like clicks (button, input[type=submit|button], role=button)
    // and deduplicate repeated clicks on the same element within a short window.
    const lastInteractionTs = new WeakMap<HTMLElement, number>();
    const DEDUPE_MS = 1000;

    const isButtonLike = (el: HTMLElement | null) => {
      if (!el) return null;
      const btn = el.closest('button, input[type="button"], input[type="submit"], [role="button"]') as HTMLElement | null;
      return btn;
    };

    const handleGlobalClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;

      const buttonEl = isButtonLike(target);
      if (!buttonEl) return; // ignore non-button clicks

      // dedupe per-element
      const now = Date.now();
      const last = lastInteractionTs.get(buttonEl) || 0;
      if (now - last < DEDUPE_MS) return;
      lastInteractionTs.set(buttonEl, now);

      const mfe = detectMFEFromPath(window.location.pathname);
      const buttonName = (buttonEl.getAttribute('aria-label') || buttonEl.getAttribute('alt') || (buttonEl as HTMLButtonElement).value || buttonEl.textContent || '').trim().substring(0, 30) || undefined;
      const elementInfo = {
        id: buttonEl.id || undefined,
        className: (buttonEl.className || undefined)?.toString().substring(0, 30),
        tagName: buttonEl.tagName,
        text: buttonName
      };

      // Emit a lightweight interaction only — do not capture nearby fields
      analytics.trackInteraction('button_click', 'ui', elementInfo.text || elementInfo.id || 'unnamed_button', 1, {
        mfe,
        element_tag: elementInfo.tagName,
        element_id: elementInfo.id,
        element_classes: elementInfo.className,
        page_path: window.location.pathname
      });
    };

    // Setup global form tracking for native submits
    // Only emit a single interaction per form submit (deduplicated by form element)
    const lastFormTs = new WeakMap<HTMLFormElement, number>();
    const handleGlobalSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement | null;
      if (!form) return;

      const now = Date.now();
      const last = lastFormTs.get(form) || 0;
      if (now - last < DEDUPE_MS) return;
      lastFormTs.set(form, now);

      const mfe = detectMFEFromPath(window.location.pathname);

      // Try to determine a meaningful name/action for the submit
      const submitter = (event as any).submitter as HTMLElement | null; // submitter may be supported in newer DOMs
      const submitName = (submitter && (submitter.getAttribute('aria-label') || submitter.textContent || (submitter as HTMLInputElement).value)) || form.getAttribute('name') || form.id || form.className || form.getAttribute('action') || 'unnamed_form';

      analytics.trackInteraction('form_submit', 'forms', String(submitName).trim().substring(0, 30) || 'unnamed_form', 1, {
        mfe,
        form_action: form.getAttribute('action') || undefined,
        page_path: window.location.pathname
      });
    };

    // Setup global error tracking
    const handleGlobalError = (event: ErrorEvent) => {
      const mfe = detectMFEFromPath(window.location.pathname);
      
      analytics.track({
        type: 'error',
        path: window.location.pathname,
        mfe,
        metadata: {
          error_message: event.message,
          error_filename: event.filename,
          error_line: event.lineno,
          error_column: event.colno,
          user_agent: navigator.userAgent
        }
      });
    };

    // Add global event listeners
    document.addEventListener('click', handleGlobalClick, true);
    document.addEventListener('submit', handleGlobalSubmit, true);
    window.addEventListener('error', handleGlobalError);

    // initial page view moved into async init above after remote config fetch

    // Cleanup
    return () => {
      document.removeEventListener('click', handleGlobalClick, true);
      document.removeEventListener('submit', handleGlobalSubmit, true);
      window.removeEventListener('error', handleGlobalError);
    };
  }, []);

  // Track route changes (including MFE navigation)
  useEffect(() => {
    const mfe = detectMFEFromPath(location.pathname);
    
    analytics.trackPageView(location.pathname, {
      mfe,
      search: location.search,
      hash: location.hash,
      referrer: document.referrer,
      timestamp: Date.now()
    });
  }, [location]);

  // Track login success/failure events
  useEffect(() => {
    // Get username and domain from form inputs as fallback if Redux state doesn't have them
    const fallbackUsername = (document.getElementById('outlined-basic-username') as HTMLInputElement)?.value || 'unknown';
    const fallbackDomain = (document.getElementById('outlined-basic-domain') as HTMLInputElement)?.value || undefined;
    
    if (loginStatus === 'succeeded' && loginResponse?.username) {
      // Track successful login - prioritize username and domain from Redux state over DOM
      const actualUsername = loginResponse.username || fallbackUsername;
      const actualDomain = loginResponse.domain_name || fallbackDomain;
      trackLogin(true, actualUsername, undefined, {
        domain_input: actualDomain,
        timestamp: Date.now(),
        session_id: analytics.getSession().sessionId
      });
    } else if (
      loginStatus === 'succeeded' &&
      loginResponse?.status?.code === 401
    ) {
      // Track failed login - use fallback for failed attempts since Redux state may not have domain_name on failure
      trackLogin(false, fallbackUsername, loginResponse?.status?.message, {
        error_type: 'authentication_failed',
        domain_input: fallbackDomain,
        timestamp: Date.now(),
        session_id: analytics.getSession().sessionId
      });
    }
  }, [loginStatus, loginResponse, loginError]);
}

/**
 * Detect which MFE is active based on the current path
 */
function detectMFEFromPath(pathname: string): string {
  if (pathname.startsWith('/compute') || pathname.startsWith('/infra')) {
    return 'compute';
  }
  if (pathname.startsWith('/storage')) {
    return 'storage';
  }
  if (pathname.startsWith('/network') || pathname.startsWith('/orchestration')) {
    return 'network';
  }
  if (pathname.startsWith('/identity')) {
    return 'identity';
  }
  // Portal pages (login, dashboard, analytics)
  return 'portal';
}

/**
 * Enhanced analytics for specific portal interactions
 */
export function usePortalInteractionTracking() {
  // Per recent changes, we no longer emit custom events for MFE load or generic user actions here.
  // Keep no-op functions to preserve the hook API surface for callers.
  const trackMFELoad = useCallback((_mfeName: string, _loadTime: number) => {
    // intentionally no-op
  }, []);

  const trackMFEError = useCallback((mfeName: string, error: string) => {
    analytics.track({
      type: 'error',
      path: window.location.pathname,
      mfe: mfeName,
      metadata: {
        error_type: 'mfe_load_error',
        error_message: error,
        timestamp: Date.now()
      }
    });
  }, []);

  const trackUserAction = useCallback((_action: string, _context?: Record<string, any>) => {
    // intentionally no-op
  }, []);

  return {
    trackMFELoad,
    trackMFEError,
    trackUserAction
  };
}