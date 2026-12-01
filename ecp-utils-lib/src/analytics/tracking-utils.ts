/**
 * Click and interaction tracking utilities
 * Provides automatic and manual event tracking for DOM elements
 */

import { analytics } from './analytics-service';

export interface ClickTrackingOptions {
  enabled?: boolean;
  trackText?: boolean;
  trackCoordinates?: boolean;
  metadata?: Record<string, any>;
  selector?: string;
  excludeSelectors?: string[];
}

export class ClickTracker {
  private static instance: ClickTracker;
  private options: ClickTrackingOptions = {
    enabled: true,
    trackText: true,
    trackCoordinates: true,
    excludeSelectors: ['[data-analytics-ignore]', '.analytics-ignore']
  };
  private listeners: Array<{ element: Element; handler: EventListener }> = [];

  private constructor() {}

  public static getInstance(): ClickTracker {
    if (!ClickTracker.instance) {
      ClickTracker.instance = new ClickTracker();
    }
    return ClickTracker.instance;
  }

  /**
   * Initialize automatic click tracking
   */
  public initialize(options: ClickTrackingOptions = {}): void {
    this.options = { ...this.options, ...options };
    
    if (this.options.enabled) {
      this.setupGlobalClickTracking();
    }
  }

  /**
   * Track clicks on specific elements
   */
  public trackElement(element: Element | string, metadata?: Record<string, any>): void {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    
    if (!el) {
      console.warn('Element not found for click tracking:', element);
      return;
    }

    const handler = (event: Event) => {
      this.handleClick(event as MouseEvent, metadata);
    };

    el.addEventListener('click', handler);
    this.listeners.push({ element: el, handler });
  }

  /**
   * Remove click tracking from elements
   */
  public untrackElement(element: Element | string): void {
    const el = typeof element === 'string' ? document.querySelector(element) : element;
    
    if (!el) return;

    const listenerIndex = this.listeners.findIndex(listener => listener.element === el);
    if (listenerIndex > -1) {
      const { handler } = this.listeners[listenerIndex];
      el.removeEventListener('click', handler);
      this.listeners.splice(listenerIndex, 1);
    }
  }

  /**
   * Cleanup all event listeners
   */
  public cleanup(): void {
    this.listeners.forEach(({ element, handler }) => {
      element.removeEventListener('click', handler);
    });
    this.listeners = [];
  }

  private setupGlobalClickTracking(): void {
    document.addEventListener('click', (event) => {
      if (this.shouldTrackClick(event)) {
        this.handleClick(event);
      }
    }, true);
  }

  private shouldTrackClick(event: MouseEvent): boolean {
    if (!this.options.enabled) return false;

    const target = event.target as Element;
    if (!target) return false;

    // Check exclude selectors
    if (this.options.excludeSelectors) {
      for (const selector of this.options.excludeSelectors) {
        if (target.closest(selector)) {
          return false;
        }
      }
    }

    // Only track on specific selector if provided
    if (this.options.selector) {
      return !!target.closest(this.options.selector);
    }

    // Track interactive elements by default
    const interactiveElements = ['button', 'a', 'input', 'select', 'textarea'];
    const tagName = target.tagName.toLowerCase();
    
    return interactiveElements.includes(tagName) || 
           target.getAttribute('role') === 'button' ||
           target.hasAttribute('onclick') ||
           target.hasAttribute('data-track-click');
  }

  private handleClick(event: MouseEvent, additionalMetadata?: Record<string, any>): void {
    const target = event.target as Element;
    if (!target) return;

    const elementId = target.id || undefined;
    const rawClass = target.className || undefined;
    const elementClass = rawClass ? (rawClass.length > 30 ? rawClass.substring(0, 30) + '...' : rawClass) : undefined;
    const elementText = this.options.trackText ? this.getElementText(target) : undefined;
    const coordinates = this.options.trackCoordinates ? 
      { x: event.clientX, y: event.clientY } : undefined;

    const metadata: Record<string, any> = {
      tagName: target.tagName,
      role: target.getAttribute('role'),
      type: (target as HTMLInputElement).type,
      ...this.options.metadata,
      ...additionalMetadata
    };

    analytics.trackClick(elementId, elementClass, elementText, coordinates, metadata);
    // Note: interaction events (e.g. `button_click`) are emitted at portal level
    // to avoid duplicate events when both local trackers and portal listeners exist.
  }

  private getElementText(element: Element): string {
    // Get text content, limited to first 100 characters
    const text = element.textContent?.trim() || '';
    return text.length > 30 ? text.substring(0, 30) + '...' : text;
  }
}

/**
 * Utility functions for form tracking
 */
export class FormTracker {
  /**
   * Track form submissions
   */
  public static trackForm(formElement: HTMLFormElement | string, formName?: string, options?: { enabled?: boolean }): void {
    // NOTE: By default this method is now opt-in to avoid duplicating portal-level
    // form submit and field-focus events. Pass `{ enabled: true }` to retain
    // the previous behavior for isolated widgets that require local tracking.
    const enabled = options?.enabled === true;
    if (!enabled) return;

    const form = typeof formElement === 'string' ?
      document.querySelector(formElement) as HTMLFormElement : formElement;

    if (!form) {
      console.warn('Form not found for tracking:', formElement);
      return;
    }

    const name = formName || form.id || form.name || 'unnamed_form';

    form.addEventListener('submit', (event) => {
      const formData = new FormData(form);
      const fields = Array.from(formData.keys());

      analytics.trackInteraction('form_submit', 'forms', name, 1, {
        fields,
        field_count: fields.length,
        is_valid: form.checkValidity()
      });
    });

    // Track form field interactions (opt-in)
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach((input) => {
      input.addEventListener('focus', () => {
        analytics.trackInteraction('form_field_focus', 'forms', name, 1, {
          field_name: (input as HTMLInputElement).name,
          field_type: (input as HTMLInputElement).type
        });
      });
    });
  }

  /**
   * Track form errors
   */
  public static trackFormError(formElement: HTMLFormElement | string, errors: string[]): void {
    const form = typeof formElement === 'string' ? 
      document.querySelector(formElement) as HTMLFormElement : formElement;
    
    const name = form?.id || form?.getAttribute('name') || 'unnamed_form';

    analytics.track({
      type: 'error',
      path: window.location.pathname,
      mfe: 'unknown', // Will be detected
      metadata: {
        event: 'form_validation_error',
        form_name: name,
        errors,
        error_count: errors.length
      }
    });
  }
}

/**
 * Performance tracking utilities
 */
export class PerformanceTracker {
  /**
   * Track page load performance
   */
  public static trackPageLoad(): void {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        if (perfData) {
          // Resolve any pending page-view waiters with performance metadata so page_view will include timings
          analytics.markPageReady({
            dns_time: perfData.domainLookupEnd - perfData.domainLookupStart,
            connect_time: perfData.connectEnd - perfData.connectStart,
            response_time: perfData.responseEnd - perfData.responseStart,
            dom_ready_time: perfData.domContentLoadedEventEnd - perfData.fetchStart,
            load_complete_time: perfData.loadEventEnd - perfData.fetchStart,
            raw: perfData
          });
        }
      }, 0);
    });
  }

  /**
   * Track custom performance marks
   */
  public static mark(name: string): void {
    performance.mark(name);
  }

  /**
   * Measure time between two marks
   */
  public static measure(name: string, startMark: string, endMark?: string): void {
    try {
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name)[0];
      
    } catch (error) {
      console.warn('Performance measurement failed:', error);
    }
  }
}

// Export singleton instances
export const clickTracker = ClickTracker.getInstance();

// Auto-initialize performance tracking
if (typeof window !== 'undefined') {
  PerformanceTracker.trackPageLoad();
}