# 📊 ECP Analytics - Web Analytics Dashboard

> A comprehensive web analytics dashboard for the ECP Portal ecosystem. This microfrontend provides real-time analytics visualization, event tracking insights, and runtime configuration management for monitoring user behavior and system performance across all ECP Portal applications.

## Purpose in ECP Portal Architecture

ECP Analytics serves as the **Web Analytics Dashboard** within the ECP Portal ecosystem:

- **Analytics Visualization**: Interactive dashboards displaying user behavior and system metrics
- **Runtime Configuration**: Enable/disable and configure analytics settings without restarts  
- **Cross-MFE Monitoring**: Track user interactions across Portal, Compute, Network, and Storage modules
- **Event Management**: View, filter, and analyze captured analytics events
- **Performance Insights**: Monitor application usage patterns and performance metrics

> **📊 For complete system architecture overview, see [Complete Analytics Architecture](ANALYTICS_ARCHITECTURE.md)**

### Integration with ECP Portal

- **Portal Integration**: Accessible through ECP Portal analytics section
- **Login Configuration**: Analytics config API called on portal login page if enabled
- **Dynamic Event Capture**: Events captured based on runtime configuration settings
- **API Connection**: Connects to ecp-analytics-api for data retrieval and configuration

## 📊 Analytics Dashboard Views

### **Main Dashboard**
- **Real-Time Metrics Cards**: Display total events, active users, page views, clicks, and interactions
- **MFE Usage Pie Chart**: Visual distribution of usage across Portal, Compute, Network, Storage modules
- **Recent Events Table**: Live feed of latest user interactions and system events
- **Daily Statistics**: Trends and patterns over time with interactive charts
- **Quick Actions**: Clear data, rotate files, export analytics data

### **Detailed Analytics**
- **Advanced Search & Filtering**: Filter events by type, MFE, date range, session, and custom criteria
- **Paginated Event Tables**: Server-side pagination for handling large event datasets
- **Event Detail Modal**: Complete event inspection with metadata, timestamps, and context
- **Event Type Tabs**: Separate views for Page Views, Clicks, Interactions, Logins
- **Data Export**: Download filtered events in CSV/JSON formats
- **Configuration Management**: Runtime analytics settings with immediate effect

### **Event Types Tracked**
- **Page Views**: Navigation between different ECP Portal pages and modules
- **Click Events**: Button clicks, link follows, and UI element interactions
- **Interaction Events**: Form submissions, feature usage, and custom application events
- **Login Events**: Authentication attempts, session starts, and user management
- **Performance Data**: API response times, page load metrics (if configured)

## 🎛️ Runtime Configuration Management

### **Configuration Options Available**
- **Tracking Settings**: Enable/disable analytics tracking globally
- **Event Type Controls**: Selectively enable page views, clicks, interactions, logins
- **Buffer Configuration**: Set event buffer size and flush intervals
- **Data Retention**: Configure automatic cleanup and retention policies
- **Display Settings**: Auto-refresh intervals and UI update frequency

### **ECP Portal Integration Flow**
```javascript
// 1. Configuration loaded during ECP Portal login (if ENABLE_ANALYTICS = true)
const config = await fetch('/analytics/config')

// 2. Events captured based on configuration
if (config.trackingSettings.trackPageViews) {
  // Capture page view events
}
if (config.trackingSettings.trackClicks) {
  // Capture click events
}

// 3. Runtime configuration updates
fetch('/analytics/config', {
  method: 'POST',
  body: JSON.stringify(updatedConfig)
}) // Changes apply immediately
```

### **Configuration Structure**
```json
{
  "trackingSettings": {
    "enableTracking": true,
    "trackPageViews": true,
    "trackClicks": true,
    "trackInteractions": true,
    "trackLogins": true,
    "eventFlushInterval": 30000,
    "maxEventBufferSize": 10
  },
  "dataSettings": {
    "maxEvents": 5000,
    "retentionDays": 30,
    "autoCleanup": true
  },
  "displaySettings": {
    "autoRefresh": true,
    "refreshInterval": 60000
  }
}
```

## 🏛️ System Architecture

ECP Pulse consists of several integrated components:

| Component | Purpose | Technology |
|-----------|---------|------------|
| **ECP Portal** | Analytics initialization & portal-level tracking | React + Module Federation |
| **ECP Store** | API instance management & configuration | Axios + Vite |
| **ECP Utils Lib** | Core analytics engine & React hooks | TypeScript + React |
| **ECP Mock** | Analytics backend & data storage | Node.js + Express |
| **ECP Pulse UI** | Data visualization & management dashboard | React + Recharts |

## 📖 Documentation

### **Complete Architecture Guides**
- **📊 [Complete Analytics System Architecture](ANALYTICS_ARCHITECTURE.md)** - Full event-based analytics system overview
- **🏗️ [Dashboard UI Architecture](ARCHITECTURE.md)** - Analytics dashboard components and UI architecture
- **🔄 [Data Flow Architecture](ARCHITECTURE.md#-data-flow-architecture)** - Event processing and visualization flow
- **📱 [UI Component Architecture](ARCHITECTURE.md#-ui-component-architecture)** - Dashboard and component design patterns
- **🎨 [UI State Management](ARCHITECTURE.md#-ui-state-management)** - Component state and data management
- **⚡ [Performance Optimization](ARCHITECTURE.md#-performance-optimization-buffer-integration)** - UI performance and memory management

### **Related System Documentation**
- **🔧 [Analytics API Documentation](../ecp-analytics-api/README.md)** - Backend API and data processing
- **🛠️ [Utils Library Integration](../ecp-utils-lib/README.md)** - Client-side analytics implementation
- **🏛️ [Portal Integration Guide](../ecp-portal/README_ANALYTICS_CONFIG.md)** - Portal analytics configuration
- **📋 [Implementation Guide](../docs/ANALYTICS_IMPLEMENTATION_GUIDE.md)** - Complete system setup guide

## ✨ Features

## ✨ Features

### 📊 **Analytics Dashboard**
- **Real-time Metrics**: Live event counts, user activity, and system performance
- **Interactive Charts**: Event timeline, MFE usage distribution, and activity heatmaps
- **MFE Insights**: Usage analytics across Portal, Compute, Storage, Network, and Identity

### 🔍 **Event Explorer**
- **Advanced Search**: Filter events by type, date, MFE, session, and custom criteria
- **Event Details**: Comprehensive event inspection with full metadata
- **Server-side Pagination**: Efficient handling of large event datasets
- **Export Capabilities**: Download events in CSV/JSON formats

### ⚙️ **Configuration Management**
- **Runtime Updates**: Live configuration changes without service restarts
- **Buffer Controls**: Adjustable event buffer size and flush intervals
- **Tracking Toggles**: Enable/disable specific event types
- **Data Management**: Storage controls and retention settings

### 🚀 **Performance Features**
- **Smart Buffering**: Dual-trigger flush system (size + time based)
- **Lazy Loading**: Components load on demand for optimal performance
- **Virtual Scrolling**: Handle thousands of events efficiently
- **Caching**: Smart caching for frequently accessed data

## 🚀 Quick Start

### Access ECP Analytics Dashboard

```bash
# Method 1: Through ECP Portal (Recommended)
cd ecp-portal && npm run dev
# Navigate to Analytics section: http://localhost:3000/analytics

# Method 2: Standalone Mode
cd ecp-analytics && npm run dev
# Direct access: http://localhost:7000

# Method 3: Preview Mode
cd ecp-analytics && npm run preview
```

### Enable Analytics in ECP Portal

```typescript
// ecp-portal/vite.config.ts - Enable analytics
define: {
  'process.env': {
    ENABLE_ANALYTICS: true
  }
}

// ecp-store/vite.config.ts - Configure API endpoint  
define: {
  'process.env': {
    ANALYTICS_BASE_URL: 'http://localhost:8080'
  }
}
```

### Start Complete Analytics Stack

```bash
# 1. Start Analytics API
cd ecp-analytics-api && npm start

# 2. Start ECP Portal with analytics enabled
cd ecp-portal && npm run dev

# 3. Access dashboard through portal or direct URL
```

## 💱 Available Features

### **Dashboard View**
- **Metrics Overview**: Total events, active users, sessions, and event type counts
- **MFE Usage Chart**: Visual breakdown of usage across different ECP Portal modules
- **Recent Events Feed**: Real-time display of latest user interactions
- **Quick Actions**: Clear data, download exports, manage storage

### **Detailed Analytics View**
- **Event Search**: Advanced filtering by type, MFE, date range, session ID
- **Event Details**: Modal view with complete event metadata and context
- **Server-Side Pagination**: Efficient handling of large event datasets
- **Data Export**: Download filtered events and analytics data
- **Configuration Panel**: Runtime analytics settings management

### **Data Management Features**
- **File Rotation**: Automatic archiving when events file gets large
- **Archive Management**: Download and delete archived analytics files
- **Data Upload/Import**: Bulk import of events, aggregates, and sessions
- **Storage Monitoring**: Track analytics data file sizes and disk usage

## 🔗 ECP Portal Integration

### **Login Configuration Loading**
When a user logs into ECP Portal (and `ENABLE_ANALYTICS` is true):
1. Portal calls `GET /analytics/config` to load analytics settings
2. Tracking is initialized based on configuration
3. Events are captured according to enabled event types
4. Analytics data is sent to the API for processing

### **Runtime Configuration Updates**
- Configuration changes made in the analytics dashboard
- Updates sent to `POST /analytics/config` API
- Changes take effect immediately across all ECP Portal sessions
- No restart required for analytics behavior changes

### **Event Data Flow**
```
ECP Portal MFEs → POST /analytics/events → Analytics API → Data Storage
                                                       ↓
Analytics Dashboard ← GET /analytics/summary ← Data Processing
```

## 🛠️ Development Setup

### **Local Development**
```bash
# 1. Start analytics API
cd ecp-analytics-api
npm install && npm start

# 2. Start analytics UI  
cd ecp-analytics
npm install && npm run dev

# 3. Configure ECP Portal to use analytics
# Set ENABLE_ANALYTICS=true and ANALYTICS_BASE_URL=http://localhost:8080
```

### **Integration Testing**
1. Enable analytics in ECP Portal configuration
2. Login to portal to trigger config loading
3. Navigate portal to generate events
4. View captured data in analytics dashboard
5. Test configuration changes and real-time updates

## 📊 Analytics Data Displayed

Based on the actual dashboard implementation:

### **Dashboard Metrics**
- **Total Events**: Count of all analytics events captured
- **Active Users**: Number of unique users with recent activity  
- **Page Views**: Total page navigation events across all MFEs
- **Clicks**: Total button/link click events
- **Interactions**: Form submissions and feature usage events
- **Sessions**: Number of unique user sessions

### **Visual Analytics**
- **MFE Usage Distribution**: Pie chart showing usage across Portal, Compute, Network, Storage
- **Recent Events Table**: Live feed of latest user interactions with timestamps
- **Daily Statistics**: Historical trends and patterns over time

### **Detailed Analytics Tables**
- **Page View Events**: Navigation history with MFE, page, user, and session details
- **Click Events**: Button/link interactions with element details
- **Interaction Events**: Form submissions and feature usage tracking
- **Login Events**: Authentication attempts and session management

### **Event Detail Information**
Each event displays:
- Event Type and MFE source
- Timestamp and Session ID
- User context and IP address
- Page/element details
- Custom event metadata

### 1. Main Events Data API

**Endpoint**: `GET http://localhost:8080/analytics/data`

Returns all events data used for both analytics and enhanced analytics pages.

**Response Structure**:
```json
{
  "success": true,
  "data": {
    "pageViewEvents": [...],
    "clickEvents": [...],
    "loginEvents": [...],
    "interactions": [...],
    "dailyStats": [...],
    "metrics": {
      "totalEvents": 483,
      "pageViews": 137,
      "clicks": 200,
      "logins": 26,
      "uniqueIPs": 1,
      "uniqueSessions": 16
    }
  }
}
```

### 2. Analytics Configuration API

**Get Config**: `GET http://localhost:8080/analytics/config`

**Update Config**: `POST http://localhost:8080/analytics/config`

**Request/Response Payload**:
```json
{
  "trackingSettings": {
    "trackPageViews": true,
    "trackClicks": true,
    "trackInteractions": true,
    "trackLogins": true
  },
  "dataSettings": {
    "maxEvents": 2000,
    "autoCleanup": true,
    "retentionDays": 30
  },
  "displaySettings": {
    "autoRefresh": true,
    "refreshInterval": 5000
  }
}
```

### 3. Event Details API

**Endpoint**: `GET http://localhost:8080/analytics/events/{event-id}`

Returns detailed information about a specific event including metadata.

### 4. Daily Stats API

**Endpoint**: `GET http://localhost:8080/analytics/dashboard?days={number}`

**Parameters**:
- `days`: Number of days to retrieve statistics for (default: 30)

Returns aggregated daily statistics for the specified period.

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 📱 Usage

### **Main Dashboard**
1. Navigate to `/analytics` for real-time metrics overview
2. View interactive charts and live event streams  
3. Monitor MFE usage distribution and system performance

### **Event Explorer**
1. Access detailed event analysis via the Analytics tab
2. Use Advanced Search to filter by date, type, MFE, or session
3. Click "View Details" on any event for complete metadata
4. Export filtered results for further analysis

### **Configuration Management**
1. Go to Configuration tab for runtime settings
2. Adjust buffer size and flush intervals for optimal performance
3. Enable/disable specific event types as needed
4. Monitor storage usage and manage data retention

### **Real-time Features**
- **Live Updates**: Dashboard refreshes automatically with new events
- **Smart Buffering**: Events are intelligently batched for optimal API performance  
- **Instant Configuration**: Changes take effect immediately without restarts

## ⚙️ Technical Configuration

The application proxies API requests from `/api/*` to `http://localhost:8080` (ECP Mock server).

**Environment Configuration**:
```typescript
// Update vite.config.ts to change proxy target
server: {
  proxy: {
    '/api': 'http://localhost:8080'
  }
}
```

**Analytics API Integration**:
- **Base URL**: Configured via `ANALYTICS_BASE_URL` in ecp-store
- **Timeout**: 30-second timeout for analytics requests
- **Fallback**: Defaults to `localhost:8080` if not configured

---

## 🔗 Related Resources

- **[ECP Analytics Architecture](README_ANALYTICS_ARCHITECTURE.md)** - Complete technical documentation
- **ECP Portal** - Main application with analytics integration
- **ECP Mock** - Analytics backend and data storage
- **ECP Utils Lib** - Core analytics engine and React hooks

For detailed setup, configuration, and architectural information, see the **[Analytics Architecture Documentation](README_ANALYTICS_ARCHITECTURE.md)**.