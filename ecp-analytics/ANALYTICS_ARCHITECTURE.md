# 📊 ECP Event-Based Analytics System - Complete Architecture

> A comprehensive event-driven analytics system for the ECP Portal ecosystem, providing real-time user behavior tracking, data visualization, and runtime configuration management across all microfrontends.

## 🏗️ System Overview

The ECP Analytics system is an **event-based analytics platform** designed to capture, process, and visualize user interactions across the entire ECP Portal ecosystem. It consists of four main components working together to provide comprehensive analytics capabilities.

```mermaid
flowchart TD
    subgraph "Client-Side Layer"
        A[ECP Portal] --> B[usePortalAnalytics Hook]
        B --> C[AnalyticsService]
        C --> D[Event Buffer]
        D --> E[Dual-Trigger Flush]
    end
    
    subgraph "Backend Processing" 
        E --> F[Analytics API]
        F --> G[Event Collection]
        F --> H[Configuration Mgmt]
        G --> I[events.json]
        H --> J[config.json]
        G --> K[aggregates.json]
    end
    
    subgraph "Visualization Layer"
        L[Analytics Dashboard] --> M[Real-Time Metrics]
        L --> N[MFE Usage Charts]
        L --> O[Event Tables]
        L --> P[Config Panel]
        M --> F
        N --> F
        O --> F
        P --> F
    end
    
    subgraph "Event Types"
        Q[Page Views] --> C
        R[User Clicks] --> C
        S[Interactions] --> C
        T[Login Events] --> C
    end
```

## 🔧 Architecture Components

### 1. **Client-Side Analytics Engine** (`ecp-utils-lib`)
**Purpose**: Event capture and client-side processing

```typescript
// Core analytics service implementation
class AnalyticsService {
  private buffer: AnalyticsEvent[] = [];           // Event buffer for efficiency
  private maxBufferSize: number = 10;             // Buffer optimization  
  private flushInterval: number = 30000;          // Auto-flush timer
  
  // Main tracking methods
  trackPageView(page: string, mfe: string): void
  trackClick(element: string, context: object): void  
  trackInteraction(type: string, data: object): void
  trackLogin(success: boolean, user: string): void
  
  // Buffer management (optimization feature)
  private addToBuffer(event: AnalyticsEvent): void
  private flush(): Promise<void>
}
```

**Key Features**:
- **Event Tracking**: Page views, clicks, interactions, login events
- **Session Management**: User session tracking and correlation
- **Client Optimization**: Event buffering to reduce API calls (~90% reduction)
- **Configuration Driven**: Runtime enable/disable and tracking preferences
- **Cross-MFE Support**: Consistent tracking across Portal, Compute, Storage, Network

### 2. **Portal Integration Layer** (`ecp-portal`)
**Purpose**: System-wide analytics initialization and coordination

```typescript
// Portal-level analytics integration
export function usePortalAnalytics() {
  useEffect(() => {
    // Register analytics API client
    registerAnalyticsAPI(analyticsApi);
    
    // Fetch configuration from backend
    const config = await fetchAnalyticsConfig();
    
    // Initialize analytics service
    analytics.initialize(userId, {
      enabled: process.env.ENABLE_ANALYTICS === 'true',
      baseUrl: process.env.ANALYTICS_BASE_URL,
      trackPageViews: config.trackPageViews,
      trackClicks: config.trackClicks,
      trackInteractions: config.trackInteractions
    });
  }, []);
}
```

**Integration Pattern**:
- **Conditional Loading**: Analytics only active when `ENABLE_ANALYTICS=true`
- **Configuration Polling**: Fetches settings every 30 seconds for runtime updates
- **Provider Pattern**: `AnalyticsProvider` wraps entire portal application
- **Cross-MFE Tracking**: Monitors navigation between Portal, Compute, Storage, Network modules

### 3. **Backend API & Storage** (`ecp-analytics-api`)
**Purpose**: Data collection, processing, and persistence

```typescript
// API endpoints for analytics system
app.post('/analytics/events', (req, res) => {
  // Process batch of events from client buffer
  const events = req.body; // Array of events
  
  // IP detection and localhost filtering
  const clientIP = req.ip;
  if (isLocalhost(clientIP) && !config.saveLocalHostEvent) {
    return res.json({success: true, message: 'Localhost events filtered'});
  }
  
  // Store events and update aggregates
  await storeEvents(events);
  await updateAggregates(events);
});

app.get('/analytics/config', (req, res) => {
  // Return current analytics configuration
  res.json(loadConfiguration());
});
```

**Data Storage Strategy**:
- **File-Based Storage**: `events.json`, `aggregates.json`, `sessions.json`, `config.json`
- **Batch Processing**: Handles arrays of events for efficiency
- **Data Aggregation**: Real-time calculation of metrics and summaries
- **Configuration Management**: Runtime settings that affect client behavior

### 4. **Analytics Dashboard** (`ecp-analytics`)
**Purpose**: Data visualization and system management

**Dashboard Features**:
- **Real-Time Metrics**: Total events, active users, page views, sessions
- **Visual Analytics**: MFE usage distribution pie charts, timeline trends
- **Recent Events**: Live feed of latest user interactions with timestamps
- **Advanced Filtering**: Filter by MFE, event type, date range, session ID
- **Configuration Panel**: Runtime analytics settings with immediate effect

```typescript
// Key dashboard data flows
const Dashboard = () => {
  // Load summary metrics
  const summary = await fetchSummaryData();
  
  // Display metrics cards
  <MetricCard title="Total Events" value={summary.totalEvents} />
  <MetricCard title="Active Users" value={summary.uniqueUsers} />
  <MetricCard title="Page Views" value={summary.pageViews} />
  
  // MFE usage visualization  
  const mfeData = [{
    name: 'Portal', value: summary.portalEvents, fill: '#007bff'
  }, {
    name: 'Compute', value: summary.computeEvents, fill: '#28a745'  
  }, {
    name: 'Storage', value: summary.storageEvents, fill: '#ffc107'
  }, {
    name: 'Network', value: summary.networkEvents, fill: '#6f42c1'
  }];
  
  return <PieChart data={mfeData} />;
};
```

## 🔄 Complete Data Flow Architecture

```mermaid
sequenceDiagram
    participant User as Portal User
    participant Portal as ECP Portal
    participant Analytics as AnalyticsService
    participant API as Analytics API
    participant Storage as Data Storage
    participant Dashboard as Analytics Dashboard
    
    Note over User,Dashboard: 1. System Initialization
    Portal->>API: fetchAnalyticsConfig() [on login]
    API->>Storage: Read config.json
    Storage-->>API: Configuration data
    API-->>Portal: Analytics settings
    Portal->>Analytics: Initialize with config
    
    Note over User,Dashboard: 2. Event Capture & Processing
    User->>Portal: Navigate pages / interact with features
    Portal->>Analytics: trackPageView(), trackClick(), trackInteraction()
    Analytics->>Analytics: Add events to buffer (optimization)
    
    alt Buffer Full (10 events) OR Timer (30s)
        Analytics->>API: POST /analytics/events [...bufferedEvents]
        API->>Storage: Append to events.json
        API->>Storage: Update aggregates.json
        API-->>Analytics: Success confirmation
    end
    
    Note over User,Dashboard: 3. Real-Time Visualization
    Dashboard->>API: GET /analytics/summary
    API->>Storage: Read aggregates.json
    Storage-->>API: Dashboard metrics
    API-->>Dashboard: Real-time analytics data
    Dashboard->>Dashboard: Update charts and tables
    
    Note over User,Dashboard: 4. Configuration Management
    Dashboard->>API: POST /analytics/config (update settings)
    API->>Storage: Update config.json
    Portal->>API: GET /analytics/config [next poll cycle]
    API-->>Portal: Updated configuration
    Portal->>Analytics: Apply new settings
```

## 📊 Analytics Data Types & Events

### Event Schema
```typescript
interface AnalyticsEvent {
  id: string;
  type: 'page_view' | 'click' | 'interaction' | 'login';
  timestamp: number;
  userId: string;
  sessionId: string;
  mfe: 'portal' | 'compute' | 'storage' | 'network' | 'identity';
  data: {
    page?: string;           // Page views
    element?: string;        // Click events
    feature?: string;        // Interactions
    success?: boolean;       // Login events
    [key: string]: any;      // Additional context
  };
}
```

### Captured Analytics
1. **Page Navigation**: Track user movement between MFEs and pages
2. **Feature Usage**: Monitor clicks, form submissions, feature interactions
3. **User Sessions**: Track login/logout patterns and session duration
4. **System Performance**: Monitor page load times and user engagement
5. **Cross-MFE Behavior**: Analyze usage patterns across Portal ecosystem

## 🎛️ Configuration Management System

### Runtime Configuration Schema
```typescript
interface AnalyticsConfig {
  trackingSettings: {
    enableTracking: boolean;           // Master enable/disable
    trackPageViews: boolean;           // Page navigation tracking
    trackClicks: boolean;              // Click event tracking  
    trackInteractions: boolean;        // Feature interaction tracking
    trackLogins: boolean;              // Authentication event tracking
    eventFlushInterval: number;        // Buffer auto-flush timer (30000ms)
    maxEventBufferSize: number;        // Buffer capacity (10 events)
  };
  dataSettings: {
    maxEvents: number;                 // Storage limits
    retentionDays: number;             // Data retention policy
    saveLocalHostEvent: boolean;       // Development mode events
    autoCleanup: boolean;              // Automatic data management
  };
  displaySettings: {
    autoRefresh: boolean;              // Dashboard auto-refresh
    refreshInterval: number;           // Refresh frequency
  };
}
```

### Configuration Flow
- **Portal Polling**: Configuration checked every 30 seconds by portal
- **Immediate Effect**: Dashboard configuration changes apply instantly
- **Graceful Fallback**: Analytics continues with defaults if config fails
- **Development Mode**: Localhost events filtered unless explicitly enabled

## 🎯 Key System Benefits

### 1. **Real-Time Analytics**
- **Live Dashboard**: Real-time metrics and event feed
- **Immediate Insights**: Track user behavior as it happens
- **Performance Monitoring**: Monitor system usage and patterns

### 2. **Cross-MFE Visibility**
- **Unified Tracking**: Single analytics system across all MFEs
- **User Journey**: Track user navigation across Portal ecosystem  
- **Feature Analytics**: Compare usage across different modules

### 3. **Performance Optimization**
- **Client Buffering**: ~90% reduction in API calls through intelligent batching
- **Efficient Storage**: File-based storage with automatic aggregation
- **Minimal Overhead**: Lightweight client-side tracking with minimal performance impact

### 4. **Configuration Flexibility**
- **Runtime Control**: Enable/disable tracking without restarts
- **Granular Settings**: Control individual event types independently
- **Environment Aware**: Different settings for dev/staging/production

### 5. **Data Management**
- **Automatic Aggregation**: Real-time calculation of dashboard metrics
- **Data Retention**: Configurable retention policies with cleanup
- **Export Capabilities**: Data export for external analysis

## 🛠️ Technical Implementation Features

### Client-Side Optimization
- **Event Buffering**: Batches events to reduce network overhead
- **Smart Flushing**: Dual triggers (size limit OR time interval)  
- **Memory Management**: Controlled buffer size prevents memory leaks
- **Error Handling**: Graceful degradation when analytics fails

### Backend Processing
- **Batch Event Processing**: Efficient handling of event arrays
- **IP Detection**: Client IP capture for analytics (with localhost filtering)
- **Data Aggregation**: Real-time summary calculation
- **Configuration API**: RESTful configuration management

### Dashboard Intelligence
- **Responsive Design**: Mobile and desktop optimized interface
- **Interactive Charts**: Click-to-drill-down functionality
- **Advanced Filtering**: Multi-criteria event filtering
- **Real-Time Updates**: Auto-refresh with latest data

## 🔗 System Integration Points

### Portal Integration
- **Environment Variable**: `ENABLE_ANALYTICS=true` enables system
- **API Configuration**: `ANALYTICS_BASE_URL` for backend connection
- **Provider Pattern**: Analytics wrapper around entire application
- **Hook Integration**: `usePortalAnalytics()` for portal-level tracking

### MFE Integration  
- **Shared Utils**: All MFEs use `ecp-utils-lib` for consistent tracking
- **Shared API**: Common API client from `ecp-store` for consistency
- **Event Correlation**: Session-based event correlation across MFEs
- **Consistent Schema**: Unified event schema across all applications

### Development Workflow
- **Local Development**: Localhost events filtered by default
- **Testing Support**: Configuration to enable localhost events for testing
- **Environment Separation**: Different configs for dev/staging/prod environments
- **Debug Mode**: Console logging for troubleshooting analytics issues

---

## 📈 Analytics System Value

This **event-based analytics architecture** provides comprehensive insights into user behavior across the ECP Portal ecosystem while maintaining performance and flexibility. The system captures detailed user interactions, processes them efficiently through client-side optimization, and presents actionable insights through an intuitive dashboard - all while supporting runtime configuration changes without system restarts.

The architecture balances **data collection depth** with **system performance**, using intelligent buffering to minimize network overhead while ensuring no user interactions are lost. This creates a powerful analytics foundation that grows with the ECP Portal ecosystem.