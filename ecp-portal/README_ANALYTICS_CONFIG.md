# 🏛️ ECP Portal Analytics Configuration

## Overview
ECP Portal serves as the main entry point and orchestrator for the analytics framework, handling initialization, provider setup, and portal-wide analytics coordination across all MFEs.

## 🔧 Configuration System

### Environment Variables
The portal uses the `ENABLE_ANALYTICS` flag to control analytics framework activation:

```typescript
// vite.config.dev.ts / vite.config.uat.ts / vite.config.ts
define: {
  'process.env.ENABLE_ANALYTICS': JSON.stringify(true),
  // ... other environment variables
}
```

### Configuration Dependencies
> **⚠️ IMPORTANT**: When `ENABLE_ANALYTICS` is enabled in portal, the `ANALYTICS_BASE_URL` in ecp-store **MUST** be updated to point to the correct analytics backend endpoint.

```typescript
// Portal Configuration (ecp-portal)
ENABLE_ANALYTICS: true

// Required Store Configuration (ecp-store)
ANALYTICS_BASE_URL: 'https://analytics-api.production.com'
```

## 🚀 Analytics Integration

### App-Level Integration
```typescript
// src/App.tsx
import AnalyticsProvider from './components/analytics/AnalyticsProvider';

function App() {
  return (
    <div className="ecp-portal">
      {/* Conditional Analytics Provider */}
      {process.env.ENABLE_ANALYTICS && (
        <AnalyticsProvider>
          <RouterProvider router={router} />
        </AnalyticsProvider>
      )}
      
      {/* Fallback without analytics */}
      {!process.env.ENABLE_ANALYTICS && (
        <RouterProvider router={router} />
      )}
    </div>
  );
}
```

### Portal Analytics Hook
```typescript
// src/hooks/usePortalAnalytics.ts
import { useEffect } from 'react';
import { registerAnalyticsAPI, fetchAnalyticsConfig, analytics } from 'ecp-utils-lib';
import analyticsApi from 'ecp-store/analyticsApi';

export function usePortalAnalytics() {
  useEffect(() => {
    const initializeAnalytics = async () => {
      try {
        // Register the dedicated analytics API instance
        registerAnalyticsAPI(analyticsApi);
        
        // Default local configuration
        const defaultConfig = {
          enabled: process.env.ENABLE_ANALYTICS === 'true',
          baseUrl: process.env.ANALYTICS_BASE_URL || 'http://localhost:8080',
          maxBufferSize: 10,
          flushInterval: 30000,
          trackPageViews: true,
          trackClicks: false,
          trackInteractions: true,
          trackLogins: true
        };
        
        // Fetch remote configuration from analytics backend
        const remoteConfig = await fetchAnalyticsConfig();
        
        // Merge configurations (remote overrides local)
        const finalConfig = { ...defaultConfig, ...remoteConfig };
        
        // Initialize analytics service
        analytics.initialize(undefined, finalConfig);
        
        console.info('Analytics initialized successfully');
      } catch (error) {
        // Silent failure - analytics should not break the portal
        console.debug('Analytics initialization failed:', error);
      }
    };
    
    // Only initialize if analytics is enabled
    if (process.env.ENABLE_ANALYTICS) {
      initializeAnalytics();
    }
  }, []);
}
```

### Analytics Provider Component
```typescript
// src/components/analytics/AnalyticsProvider.tsx
import React, { ReactNode } from 'react';
import { usePortalAnalytics } from '../../hooks/usePortalAnalytics';

interface AnalyticsProviderProps {
  children: ReactNode;
}

function AnalyticsProvider({ children }: AnalyticsProviderProps) {
  // Initialize portal-level analytics
  usePortalAnalytics();
  
  return <>{children}</>;
}

export default AnalyticsProvider;
```

## 📊 Portal-Level Event Tracking

### Automatic Page View Tracking
```typescript
// src/components/common/PageTracker.tsx
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { analytics } from 'ecp-utils-lib';

function PageTracker() {
  const location = useLocation();
  
  useEffect(() => {
    if (process.env.ENABLE_ANALYTICS) {
      analytics.trackPageView(location.pathname);
    }
  }, [location.pathname]);
  
  return null;
}

export default PageTracker;
```

### Login Event Tracking
```typescript
// src/hooks/useAuthAnalytics.ts
import { trackLogin } from 'ecp-utils-lib';

export function useAuthAnalytics() {
  const trackLoginSuccess = (username: string, metadata?: Record<string, any>) => {
    if (process.env.ENABLE_ANALYTICS) {
      trackLogin(true, username, null, metadata);
    }
  };
  
  const trackLoginFailure = (username: string, error: string, metadata?: Record<string, any>) => {
    if (process.env.ENABLE_ANALYTICS) {
      trackLogin(false, username, error, metadata);
    }
  };
  
  return { trackLoginSuccess, trackLoginFailure };
}

// Usage in login component
const { trackLoginSuccess, trackLoginFailure } = useAuthAnalytics();

const handleLogin = async (credentials) => {
  try {
    await authenticateUser(credentials);
    trackLoginSuccess(credentials.username, { 
      loginMethod: 'username_password',
      timestamp: Date.now() 
    });
  } catch (error) {
    trackLoginFailure(credentials.username, error.message, { 
      loginMethod: 'username_password',
      errorCode: error.code 
    });
  }
};
```

### Navigation Analytics
```typescript
// src/components/navigation/NavigationAnalytics.tsx
import { useAnalytics } from 'ecp-utils-lib';

function NavigationAnalytics() {
  const { trackCustomEvent } = useAnalytics();
  
  const trackMenuClick = (menuItem: string, path: string) => {
    if (process.env.ENABLE_ANALYTICS) {
      trackCustomEvent('navigation_click', 'menu', {
        menuItem,
        targetPath: path,
        timestamp: Date.now()
      });
    }
  };
  
  const trackMFETransition = (fromMFE: string, toMFE: string) => {
    if (process.env.ENABLE_ANALYTICS) {
      trackCustomEvent('mfe_transition', 'navigation', {
        from: fromMFE,
        to: toMFE,
        timestamp: Date.now()
      });
    }
  };
  
  return { trackMenuClick, trackMFETransition };
}
```

## ⚡ **Runtime Analytics Configuration**

### 🎛️ **Live Configuration Management**

The portal provides **real-time analytics configuration** through the analytics portal interface, allowing administrators to modify analytics behavior without restarting the application:

```typescript
// src/hooks/useAnalyticsConfig.ts
import { useState, useEffect } from 'react';
import { fetchAnalyticsConfig, analytics } from 'ecp-utils-lib';
import analyticsApi from 'ecp-store/analyticsApi';

export function useAnalyticsConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Fetch current configuration
  const refreshConfig = async () => {
    setLoading(true);
    try {
      const currentConfig = await fetchAnalyticsConfig();
      setConfig(currentConfig);
      
      // Apply configuration immediately to analytics service
      analytics.updateConfig(currentConfig);
    } catch (error) {
      console.error('Failed to fetch analytics config:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Update configuration via API
  const updateConfig = async (newConfig: Partial<AnalyticsConfig>) => {
    setLoading(true);
    try {
      // Send to server
      await analyticsApi.post('/analytics/config', newConfig);
      
      // Refresh from server to get updated values
      await refreshConfig();
      
      console.log('Analytics configuration updated successfully');
    } catch (error) {
      console.error('Failed to update analytics config:', error);
      throw error;
    }
  };
  
  return { config, loading, updateConfig, refreshConfig };
}
```

### 📊 **Analytics Portal Configuration Interface**

```typescript
// src/components/analytics/ConfigurationPanel.tsx
import { useAnalyticsConfig } from '../../hooks/useAnalyticsConfig';

function AnalyticsConfigurationPanel() {
  const { config, loading, updateConfig } = useAnalyticsConfig();
  
  const handleBufferSizeChange = async (newSize: number) => {
    await updateConfig({ maxBufferSize: newSize });
    // Analytics service automatically applies new buffer size
  };
  
  const handleFlushIntervalChange = async (newInterval: number) => {
    await updateConfig({ flushInterval: newInterval * 1000 }); // Convert to ms
    // Analytics service resets flush timer with new interval
  };
  
  const toggleAnalytics = async (enabled: boolean) => {
    await updateConfig({ enabled });
    // Analytics service immediately enables/disables tracking
  };
  
  return (
    <div className="analytics-config-panel">
      <h3>🎛️ Real-time Analytics Configuration</h3>
      
      {/* Enable/Disable Analytics */}
      <div className="config-section">
        <label>
          <input 
            type="checkbox" 
            checked={config?.enabled || false}
            onChange={(e) => toggleAnalytics(e.target.checked)}
          />
          Enable Analytics Tracking
        </label>
      </div>
      
      {/* Buffer Configuration */}
      <div className="config-section">
        <label>
          Buffer Size (events before auto-flush):
          <input 
            type="number" 
            value={config?.maxBufferSize || 10}
            min="1" 
            max="100"
            onChange={(e) => handleBufferSizeChange(parseInt(e.target.value))}
          />
        </label>
        <small>Current: {config?.maxBufferSize} events</small>
      </div>
      
      {/* Flush Interval Configuration */}
      <div className="config-section">
        <label>
          Flush Interval (seconds):
          <input 
            type="number" 
            value={config?.flushInterval ? config.flushInterval / 1000 : 30}
            min="5" 
            max="300"
            onChange={(e) => handleFlushIntervalChange(parseInt(e.target.value))}
          />
        </label>
        <small>Current: {config?.flushInterval ? config.flushInterval / 1000 : 30}s</small>
      </div>
      
      {/* Tracking Toggles */}
      <div className="config-section">
        <h4>Tracking Features</h4>
        {[
          { key: 'trackPageViews', label: 'Page Views' },
          { key: 'trackClicks', label: 'Click Events' },
          { key: 'trackInteractions', label: 'Custom Interactions' },
          { key: 'trackLogins', label: 'Login Events' }
        ].map(({ key, label }) => (
          <label key={key}>
            <input 
              type="checkbox" 
              checked={config?.[key] || false}
              onChange={(e) => updateConfig({ [key]: e.target.checked })}
            />
            Track {label}
          </label>
        ))}
      </div>
      
      <div className="config-status">
        {loading ? (
          <span>🔄 Updating configuration...</span>
        ) : (
          <span>✅ Configuration synced with analytics service</span>
        )}
      </div>
    </div>
  );
}
```

### 🔄 **Configuration Synchronization Flow**

```mermaid
sequenceDiagram
    participant User as Admin User
    participant Portal as Analytics Portal
    participant ConfigAPI as Config API
    participant Service as Analytics Service
    participant Buffer as Event Buffer
    
    Note over User,Buffer: Real-time Configuration Update
    
    User->>Portal: Change Buffer Size: 10 → 25
    Portal->>ConfigAPI: POST /analytics/config {maxBufferSize: 25}
    ConfigAPI->>ConfigAPI: Update config.json
    ConfigAPI-->>Portal: Success response
    
    Portal->>Service: Fetch updated config
    Service->>Service: analytics.updateConfig({maxBufferSize: 25})
    Service->>Buffer: Resize buffer capacity
    Buffer-->>Service: Buffer resized
    
    Note over User,Buffer: Immediate Effect - No Restart Required
    
    User->>Portal: Change Flush Interval: 30s → 60s
    Portal->>ConfigAPI: POST /analytics/config {flushInterval: 60000}
    ConfigAPI-->>Portal: Updated
    Service->>Service: Reset flush timer with new interval
    
    Note over Service: Next flush will occur in 60s instead of 30s
```

## 🔄 MFE Coordination

### Cross-MFE Analytics
```typescript
// src/utils/mfeAnalyticsCoordinator.ts
import { analytics } from 'ecp-utils-lib';

export class MFEAnalyticsCoordinator {
  private currentMFE = 'portal';
  
  trackMFELoad(mfeName: string) {
    if (process.env.ENABLE_ANALYTICS) {
      analytics.track({
        type: 'mfe_load',
        path: window.location.pathname,
        metadata: {
          mfe: mfeName,
          loadTime: Date.now(),
          previousMFE: this.currentMFE
        }
      });
      this.currentMFE = mfeName;
    }
  }
  
  trackMFEError(mfeName: string, error: Error) {
    if (process.env.ENABLE_ANALYTICS) {
      analytics.track({
        type: 'mfe_error',
        path: window.location.pathname,
        metadata: {
          mfe: mfeName,
          error: error.message,
          stack: error.stack,
          timestamp: Date.now()
        }
      });
    }
  }
}

export const mfeAnalytics = new MFEAnalyticsCoordinator();
```

### Performance Tracking
```typescript
// src/hooks/usePerformanceAnalytics.ts
import { useEffect } from 'react';
import { analytics } from 'ecp-utils-lib';

export function usePerformanceAnalytics() {
  useEffect(() => {
    if (process.env.ENABLE_ANALYTICS) {
      // Track portal load time
      const loadTime = performance.now();
      
      analytics.track({
        type: 'performance',
        path: window.location.pathname,
        metadata: {
          metric: 'portal_load_time',
          value: loadTime,
          timestamp: Date.now()
        }
      });
      
      // Track memory usage (if available)
      if (performance.memory) {
        analytics.track({
          type: 'performance',
          path: window.location.pathname,
          metadata: {
            metric: 'memory_usage',
            usedJSMemory: performance.memory.usedJSMemory,
            totalJSMemory: performance.memory.totalJSMemory,
            timestamp: Date.now()
          }
        });
      }
    }
  }, []);
}
```

## ⚙️ Environment-Specific Configuration

### Development Configuration
```typescript
// vite.config.dev.ts
export default defineConfig({
  define: {
    'process.env.ENABLE_ANALYTICS': JSON.stringify(false), // Disabled in dev
    'process.env.NODE_ENV': JSON.stringify('development'),
  },
  // ... rest of dev config
});
```

### UAT Configuration
```typescript
// vite.config.uat.ts
export default defineConfig({
  define: {
    'process.env.ENABLE_ANALYTICS': JSON.stringify(true), // Enabled for testing
    'process.env.NODE_ENV': JSON.stringify('uat'),
  },
  // ... rest of UAT config
});
```

### Production Configuration
```typescript
// vite.config.ts (production)
export default defineConfig({
  define: {
    'process.env.ENABLE_ANALYTICS': JSON.stringify(true), // Enabled in production
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  // ... rest of production config
});
```

## 🧪 Testing & Development

### Analytics Testing
```typescript
// src/__tests__/analytics.test.tsx
import { render, screen } from '@testing-library/react';
import { analytics } from 'ecp-utils-lib';
import App from '../App';

// Mock analytics in tests
jest.mock('ecp-utils-lib', () => ({
  analytics: {
    initialize: jest.fn(),
    track: jest.fn(),
    trackPageView: jest.fn()
  },
  usePortalAnalytics: jest.fn(),
  registerAnalyticsAPI: jest.fn()
}));

describe('Analytics Integration', () => {
  beforeEach(() => {
    process.env.ENABLE_ANALYTICS = 'true';
  });
  
  it('should initialize analytics when enabled', () => {
    render(<App />);
    expect(analytics.initialize).toHaveBeenCalled();
  });
  
  it('should not initialize analytics when disabled', () => {
    process.env.ENABLE_ANALYTICS = 'false';
    render(<App />);
    expect(analytics.initialize).not.toHaveBeenCalled();
  });
});
```

### Debug Mode
```typescript
// src/utils/analyticsDebug.ts
export function enableAnalyticsDebug() {
  if (process.env.NODE_ENV === 'development') {
    window.analytics = analytics;
    window.trackEvent = analytics.track;
    
    console.log('Analytics debug mode enabled');
    console.log('Usage: window.trackEvent({ type: "test", metadata: {} })');
  }
}

// Call in development
if (process.env.NODE_ENV === 'development') {
  enableAnalyticsDebug();
}
```

### Local Development Override
```typescript
// src/config/analyticsConfig.ts
export const getAnalyticsConfig = () => {
  const baseConfig = {
    enabled: process.env.ENABLE_ANALYTICS === 'true',
    trackPageViews: true,
    trackClicks: false,
    trackInteractions: true
  };
  
  // Override for local development
  if (process.env.NODE_ENV === 'development') {
    return {
      ...baseConfig,
      enabled: false, // Force disable locally
      baseUrl: 'http://localhost:8080'
    };
  }
  
  return baseConfig;
};
```

## 🚨 Troubleshooting

### Common Issues

**1. Analytics not initializing**
```typescript
// Check environment variable
console.log('Analytics enabled:', process.env.ENABLE_ANALYTICS);

// Verify store configuration
console.log('Analytics base URL configured in store');

// Check provider rendering
console.log('AnalyticsProvider rendered:', !!document.querySelector('[data-analytics-provider]'));
```

**2. Store dependency not configured**
```bash
# Error: Analytics API not registered
# Solution: Ensure ecp-store ANALYTICS_BASE_URL is configured

# Check store configuration in console
console.log('Store analytics config required when portal analytics enabled');
```

**3. MFE transitions not tracked**
```typescript
// Ensure mfe analytics coordinator is used
import { mfeAnalytics } from '../utils/mfeAnalyticsCoordinator';

// Track MFE transitions
mfeAnalytics.trackMFELoad('compute');
mfeAnalytics.trackMFELoad('storage');
```

### Performance Monitoring
```typescript
// Check analytics performance impact
const analyticsOverhead = performance.measure('analytics-init');
console.log('Analytics initialization time:', analyticsOverhead);

// Monitor buffer size
setInterval(() => {
  console.log('Analytics buffer size:', analytics.getBufferSize());
}, 30000);
```

### Error Handling
```typescript
// Global error handler for analytics
window.addEventListener('error', (event) => {
  if (process.env.ENABLE_ANALYTICS && event.filename?.includes('analytics')) {
    console.warn('Analytics error detected - continuing without analytics');
    // Don't break the portal for analytics errors
  }
});
```

## 📋 Configuration Checklist

### Pre-Deployment Checklist
- [ ] `ENABLE_ANALYTICS` set correctly for environment
- [ ] ecp-store `ANALYTICS_BASE_URL` configured when analytics enabled
- [ ] AnalyticsProvider conditionally rendered in App.tsx
- [ ] usePortalAnalytics hook implemented
- [ ] Page view tracking configured
- [ ] Login event tracking implemented
- [ ] MFE transition tracking setup
- [ ] Error boundaries don't interfere with analytics
- [ ] Testing coverage includes analytics scenarios

### Deployment Verification
```bash
# Check environment variables
echo "ENABLE_ANALYTICS: $ENABLE_ANALYTICS"

# Verify analytics initialization in browser console
# Should see: "Analytics initialized successfully"

# Test analytics events
# Check network tab for analytics API calls

# Verify graceful failures
# Analytics errors should not break portal
```

## 🎯 Best Practices

### Portal Analytics Guidelines
1. **Conditional Rendering**: Always check `ENABLE_ANALYTICS` before rendering providers
2. **Silent Failures**: Analytics errors must not break portal functionality
3. **Performance**: Initialize analytics asynchronously to avoid blocking portal startup
4. **Testing**: Mock analytics in tests to avoid external dependencies
5. **Environment Awareness**: Use appropriate configuration per environment
6. **Cross-MFE Coordination**: Track MFE transitions for complete user journey
7. **User Privacy**: Respect user preferences for analytics opt-out

### Integration Patterns
```typescript
// Good: Conditional analytics with fallback
{process.env.ENABLE_ANALYTICS ? (
  <AnalyticsProvider>
    <MainContent />
  </AnalyticsProvider>
) : (
  <MainContent />
)}

// Avoid: Always rendering analytics provider
<AnalyticsProvider enabled={process.env.ENABLE_ANALYTICS}>
  <MainContent />
</AnalyticsProvider>
```

---

**🏛️ ECP Portal orchestrates the entire analytics framework, providing the foundation for enterprise-scale user behavior tracking across all MFEs while maintaining performance and reliability.**