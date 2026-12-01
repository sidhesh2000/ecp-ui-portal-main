# 📊 ECP Utils Lib Analytics Configuration

## Overview
ECP Utils Lib provides the core analytics engine, service layer, and React integration hooks for the ECP Analytics Framework. It serves as the foundation for all analytics functionality across the portal and MFEs.

## 🏗️ Architecture Components

### Core Service (`analytics-service.ts`)
The main analytics engine that handles event tracking, buffering, and configuration management.

```typescript
import { analytics } from 'ecp-utils-lib';

// Initialize analytics with configuration
analytics.initialize(userId, {
  enabled: true,
  baseUrl: 'http://localhost:8080',
  maxBufferSize: 10,
  flushInterval: 30000,
  trackPageViews: true,
  trackClicks: false,
  trackInteractions: true
});
```

### API Client (`api-client.ts`)
Handles communication between analytics service and the analytics API backend.

```typescript
import { registerAnalyticsAPI, sendAnalyticsEvents } from 'ecp-utils-lib';

// Register analytics API instance (called from portal)
registerAnalyticsAPI(analyticsApiInstance);

// Send events (handled automatically by service)
await sendAnalyticsEvents([...events]);
```

### React Hooks (`react-hooks.ts`)
Provides React integration for component-level and portal-level tracking.

```typescript
import { usePortalAnalytics, useAnalytics } from 'ecp-utils-lib';

// Portal-level tracking (used in portal App.tsx)
function AnalyticsProvider({ children }) {
  usePortalAnalytics();
  return <>{children}</>;
}

// Component-level tracking
function MyComponent() {
  const { trackButtonClick, trackCustomEvent } = useAnalytics();
  
  return (
    <button onClick={() => trackButtonClick('save-action')}>
      Save
    </button>
  );
}
```

## 🔧 Configuration System

### ⚡ **Unique Buffering System - Core Feature**

The most powerful feature of ECP Analytics is its **smart buffering and flush mechanism** that optimizes performance while ensuring no data loss:

```typescript
// Buffering System Architecture
class AnalyticsService {
  private eventBuffer: AnalyticsEvent[] = [];
  private flushTimer: NodeJS.Timeout | null = null;
  private config: AnalyticsConfig;
  
  // Smart buffering with dual triggers
  track(event: AnalyticsEvent) {
    // Add to buffer
    this.eventBuffer.push(event);
    
    // Trigger 1: Buffer size limit reached
    if (this.eventBuffer.length >= this.config.maxBufferSize) {
      this.flush(); // Immediate flush
    }
    
    // Trigger 2: Start/reset flush timer
    this.resetFlushTimer();
  }
  
  private resetFlushTimer() {
    if (this.flushTimer) clearTimeout(this.flushTimer);
    
    this.flushTimer = setTimeout(() => {
      if (this.eventBuffer.length > 0) {
        this.flush(); // Timer-based flush
      }
    }, this.config.flushInterval);
  }
  
  // Runtime configuration update
  updateConfig(newConfig: Partial<AnalyticsConfig>) {
    this.config = { ...this.config, ...newConfig };
    
    // Apply new flush interval immediately
    this.resetFlushTimer();
    
    // If buffer size reduced, flush excess events
    if (this.eventBuffer.length > this.config.maxBufferSize) {
      this.flush();
    }
  }
}
```

### 🎛️ **Runtime Configuration API**

```typescript
// Real-time configuration updates
import { analytics, fetchAnalyticsConfig } from 'ecp-utils-lib';

// Get current runtime configuration
const currentConfig = await fetchAnalyticsConfig();
// Returns: { maxBufferSize: 10, flushInterval: 30000, enabled: true, ... }

// Configuration is automatically applied when fetched
analytics.initialize(userId, currentConfig);

// The service polls for config changes every 60 seconds
// Or updates immediately when user changes settings in portal
```

### Service Configuration
```typescript
interface AnalyticsConfig {
  enabled: boolean;           // Master enable/disable
  baseUrl?: string;          // Analytics API endpoint
  maxBufferSize?: number;    // Events before auto-flush (default: 10) ⚡ RUNTIME CONFIGURABLE
  flushInterval?: number;    // Auto-flush interval ms (default: 30000) ⚡ RUNTIME CONFIGURABLE
  trackPageViews?: boolean;  // Page view tracking (default: true) ⚡ RUNTIME CONFIGURABLE
  trackClicks?: boolean;     // Click tracking (default: false) ⚡ RUNTIME CONFIGURABLE
  trackInteractions?: boolean; // Custom events (default: true) ⚡ RUNTIME CONFIGURABLE
  trackLogins?: boolean;     // Login events (default: true) ⚡ RUNTIME CONFIGURABLE
}
```

### Runtime Configuration Fetching
```typescript
// Fetches server-side configuration from ecp-mock
const remoteConfig = await fetchAnalyticsConfig();
// Merges with local defaults
const finalConfig = { ...defaults, ...remoteConfig };
```

### ⚡ **Advanced Buffering Features**

#### **1. Dual-Trigger Flush System**
```typescript
// The analytics service uses TWO triggers for optimal performance:

// Trigger 1: Buffer Size Limit (Prevents memory overflow)
if (eventBuffer.length >= maxBufferSize) {
  flush(); // Immediate flush when buffer is full
}

// Trigger 2: Time Interval (Ensures timely data delivery)
setTimeout(() => {
  if (eventBuffer.length > 0) {
    flush(); // Timer-based flush even with few events
  }
}, flushInterval);
```

#### **2. Performance Benefits**

| Feature | Benefit | Technical Detail |
|---------|---------|------------------|
| **Batched API Calls** | Reduces server load | 10 events → 1 API call instead of 10 |
| **Configurable Buffer Size** | Adaptable to traffic | High-traffic: larger buffer, Low-traffic: smaller buffer |
| **Automatic Memory Management** | Prevents memory leaks | Buffer clears after each flush |
| **Non-blocking Operations** | No UI lag | All analytics operations are async |
| **Graceful Degradation** | App never breaks | Analytics failures are silent |

#### **3. Smart Buffer Management**
```typescript
// Advanced buffer logic
class AnalyticsBuffer {
  private buffer: AnalyticsEvent[] = [];
  private maxSize: number;
  
  add(event: AnalyticsEvent) {
    // Smart buffer overflow handling
    if (this.buffer.length >= this.maxSize) {
      // Option 1: Flush and make room
      this.flush();
      
      // Option 2: Drop oldest events (circular buffer)
      // this.buffer.shift(); // Remove oldest
    }
    
    this.buffer.push(event);
    
    // Auto-flush on critical events
    if (event.type === 'error' || event.type === 'login') {
      this.flush(); // Immediate flush for important events
    }
  }
  
  // Runtime reconfiguration
  updateMaxSize(newSize: number) {
    this.maxSize = newSize;
    
    // Handle size reduction
    if (this.buffer.length > newSize) {
      this.flush(); // Flush excess events
    }
  }
}
```

#### **4. Configuration Hot-Reload**
```typescript
// Live configuration updates without service restart
analytics.onConfigUpdate((newConfig) => {
  // Buffer size changes
  if (newConfig.maxBufferSize !== currentConfig.maxBufferSize) {
    updateBufferSize(newConfig.maxBufferSize);
    console.log(`5 Buffer size updated: ${currentConfig.maxBufferSize} → ${newConfig.maxBufferSize}`);
  }
  
  // Flush interval changes
  if (newConfig.flushInterval !== currentConfig.flushInterval) {
    resetFlushTimer(newConfig.flushInterval);
    console.log(`5 Flush interval updated: ${currentConfig.flushInterval}ms → ${newConfig.flushInterval}ms`);
  }
  
  // Tracking toggles
  Object.keys(newConfig).forEach(key => {
    if (key.startsWith('track') && newConfig[key] !== currentConfig[key]) {
      console.log(`5 Tracking ${key}: ${currentConfig[key]} → ${newConfig[key]}`);
    }
  });
});
```

## 🚀 Initialization Patterns

### Portal Integration (Recommended)
```typescript
// ecp-portal/src/hooks/usePortalAnalytics.ts
import { registerAnalyticsAPI, fetchAnalyticsConfig, analytics } from 'ecp-utils-lib';
import analyticsApi from 'ecp-store/analyticsApi';

export function usePortalAnalytics() {
  useEffect(() => {
    // Register dedicated analytics API
    registerAnalyticsAPI(analyticsApi);
    
    // Initialize with remote configuration
    (async () => {
      const defaults = {
        enabled: false,
        baseUrl: process.env.ANALYTICS_BASE_URL || 'http://localhost:8080',
        trackPageViews: true,
        trackClicks: false,
        trackInteractions: true
      };
      
      const remoteConfig = await fetchAnalyticsConfig();
      const config = { ...defaults, ...remoteConfig };
      
      analytics.initialize(undefined, config);
    })();
  }, []);
}
```

### Component Integration (Optional)
```typescript
// Individual component tracking
import { useAnalytics, useComponentTracking } from 'ecp-utils-lib';

function MyComponent() {
  // Automatic component mount/unmount tracking
  useComponentTracking('MyComponent');
  
  // Manual event tracking
  const { trackCustomEvent } = useAnalytics();
  
  const handleSaveClick = () => {
    trackCustomEvent('save', 'button', { form: 'userProfile' });
  };
  
  return <button onClick={handleSaveClick}>Save Profile</button>;
}
```

## 📊 Event Tracking Methods

### Page View Tracking
```typescript
// Automatic (via usePortalAnalytics)
analytics.trackPageView('/compute/instances');

// Manual
analytics.track({
  type: 'page_view',
  path: '/compute/instances',
  metadata: { initial_load: true }
});
```

### Login Event Tracking
```typescript
import { trackLogin } from 'ecp-utils-lib';

// Login success
trackLogin(true, 'john.doe', null, { domain: 'example.com' });

// Login failure
trackLogin(false, 'john.doe', 'Invalid credentials', { attempts: 3 });
```

### Custom Event Tracking
```typescript
// Business events
analytics.track({
  type: 'interaction',
  path: '/storage/volumes',
  metadata: {
    action: 'volume_created',
    volume_size: '100GB',
    volume_type: 'SSD'
  }
});

// Error tracking
analytics.track({
  type: 'error',
  path: '/compute/instances',
  metadata: {
    error: 'Network timeout',
    operation: 'create_instance'
  }
});
```

## 🔌 API Integration

### Analytics API Registration
```typescript
// Called from portal during initialization
import analyticsApi from 'ecp-store/analyticsApi';
import { registerAnalyticsAPI } from 'ecp-utils-lib';

// Register the dedicated analytics API instance
registerAnalyticsAPI(analyticsApi);
```

### Event Sending
```typescript
// Automatic event sending (handled by service)
analytics.flush(); // Force immediate send

// Manual event sending (advanced)
import { sendAnalyticsEvents } from 'ecp-utils-lib';

await sendAnalyticsEvents([
  { type: 'page_view', path: '/compute', timestamp: Date.now() }
]);
```

### Configuration Fetching
```typescript
import { fetchAnalyticsConfig } from 'ecp-utils-lib';

// Get server-side configuration
const config = await fetchAnalyticsConfig();
// Returns: { trackClicks: false, trackPageViews: true, ... }
```

## 🔄 Service Lifecycle

### Initialization Flow
1. **Portal loads** → `usePortalAnalytics()` called
2. **Register API** → `registerAnalyticsAPI(analyticsApi)`
3. **Fetch config** → `fetchAnalyticsConfig()` from server
4. **Initialize service** → `analytics.initialize()` with merged config
5. **Start tracking** → Automatic page view tracking begins

### Event Processing Flow
1. **Event triggered** → Component calls `analytics.track()`
2. **Event buffered** → Added to internal buffer
3. **Auto-flush check** → Buffer size or timer triggers flush
4. **Send to API** → `sendAnalyticsEvents()` called
5. **Store data** → Events sent to ecp-mock backend

### Cleanup Flow
```typescript
// Automatic cleanup on page unload
window.addEventListener('beforeunload', () => {
  analytics.flush(); // Send any pending events
});

// Manual cleanup (if needed)
analytics.destroy();
```

## ⚙️ Advanced Configuration

### Custom Event Types
```typescript
// Define custom event types
interface CustomBusinessEvent extends AnalyticsEvent {
  type: 'business_action';
  metadata: {
    entity: string;
    action: string;
    result: 'success' | 'failure';
  };
}

// Track custom events
analytics.track({
  type: 'business_action',
  metadata: {
    entity: 'server_instance',
    action: 'create',
    result: 'success'
  }
} as CustomBusinessEvent);
```

### Conditional Tracking
```typescript
// Environment-based tracking
const isProduction = process.env.NODE_ENV === 'production';
const trackingEnabled = isProduction && config.enabled;

if (trackingEnabled) {
  analytics.track(event);
}

// Feature flag based tracking
if (remoteConfig.trackClicks) {
  setupClickTracking();
}
```

### Error Handling
```typescript
// Analytics errors should never break the main app
try {
  analytics.track(event);
} catch (error) {
  // Silent failure - analytics is non-critical
  console.debug('Analytics error:', error);
}
```

## 🧪 Testing & Development

### Mock Analytics for Testing
```typescript
// Test environment setup
const mockAnalytics = {
  initialize: jest.fn(),
  track: jest.fn(),
  flush: jest.fn(),
  setUserId: jest.fn()
};

// Replace real analytics in tests
jest.mock('ecp-utils-lib', () => ({
  analytics: mockAnalytics
}));
```

### Debug Mode
```typescript
// Enable verbose logging
analytics.setDebugMode(true);

// Check current session
console.log('Session:', analytics.getSession());

// Verify configuration
console.log('Config:', analytics.getConfig());
```

### Local Development
```javascript
// Disable analytics in local development
const config = {
  enabled: process.env.NODE_ENV === 'production',
  baseUrl: 'http://localhost:8080'
};
```

## 🚨 Troubleshooting

### Common Issues

**1. Analytics not initializing**
```typescript
// Check API registration
console.log('Analytics API registered:', !!analyticsAPI);

// Verify configuration
const config = await fetchAnalyticsConfig();
console.log('Remote config:', config);
```

**2. Events not being sent**
```typescript
// Force immediate flush
analytics.flush();

// Check buffer state
console.log('Buffer size:', analytics.getBufferSize());

// Verify API connectivity
try {
  await sendAnalyticsEvents([{ type: 'test' }]);
  console.log('API connection successful');
} catch (error) {
  console.error('API connection failed:', error);
}
```

**3. TypeScript errors**
```bash
# Ensure proper type exports
npm run build

# Check type definitions
tsc --noEmit --skipLibCheck
```

### Performance Considerations
- **Buffer Management**: Events are buffered locally to reduce API calls
- **Async Operations**: All analytics operations are non-blocking
- **Silent Failures**: Analytics errors never affect main application
- **Memory Usage**: Buffer is automatically flushed to prevent memory leaks

## 📚 API Reference

### Main Service
```typescript
analytics.initialize(userId?, config?) // Initialize analytics
analytics.track(event)                 // Track single event
analytics.trackPageView(path)          // Track page view
analytics.flush()                      // Force send buffered events
analytics.setUserId(userId)            // Set user identifier
analytics.getSession()                 // Get session info
analytics.destroy()                    // Cleanup resources
```

### React Hooks
```typescript
usePortalAnalytics()                   // Portal-level initialization
useAnalytics()                         // Component-level tracking
useComponentTracking(componentName)    // Automatic component tracking
useTimeTracking(eventName)             // Time-based event tracking
```

### API Client
```typescript
registerAnalyticsAPI(apiInstance)      // Register API instance
sendAnalyticsEvents(events)            // Send events to backend
fetchAnalyticsConfig()                 // Get server configuration
trackLogin(success, username, error?)  // Track login events
```

---

**🎯 ECP Utils Lib provides the robust foundation for enterprise-grade analytics tracking across the entire ECP MFE ecosystem. Configure once, track everywhere.**