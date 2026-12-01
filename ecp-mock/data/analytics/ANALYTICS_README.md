# 📊 ECP Analytics System v2.0

A comprehensive, enterprise-grade analytics tracking solution for the ECP Micro-Frontend (MFE) architecture featuring real-time insights, IP tracking, configurable monitoring, and secure data management - all without external dependencies.

## 🏗️ Enhanced Architecture Overview

```mermaid
flowchart TD
    A[ECP Portal] --> B[Analytics Hook]
    B --> C[Analytics Service v2.0]
    C --> D[API Client]
    D --> E[Analytics API Instance]
    E --> F[ECP Store analyticsApi]
    F --> G[Gateway /analytics/events]
    G --> H[Enhanced Mock Server]
    I --> J[Smart Data Storage]
    J --> K[Events.json]
    J --> L[Aggregates.json]
    J --> M[Sessions.json]
    J --> N[Config.json]
    I --> O[Enhanced Dashboard v2.0]
    O --> P[Analytics UI]

    subgraph "Enhanced Features v2.0"
        Q[IP Tracking & Geolocation]
        R[Event Details Modal]
        S[Tabbed Interface]
        T[Configuration Management]
        V[Daily Statistics]
        W[Real-time Updates]
    end

    subgraph "MFE Detection"
        X[URL Path Analysis]
        X --> Y["/compute -> Compute MFE"]
        X --> Z["/storage -> Storage MFE"]
        X --> AA["/network -> Network MFE"]
        X --> BB["/identity -> Identity MFE"]
        X --> CC["/portal -> Portal MFE"]
    end

    subgraph "Configuration System"
        DD[Server-side Config]
        EE[Persistent Settings]
        FF[Runtime Toggle]
        DD --> EE
        EE --> FF
    end

    C --> X
    I --> Q
    P --> S
    I --> DD
    C --> FF
```

## 🔄 Data Flow

### 1. Event Generation
```typescript
// Portal loads and initializes analytics
usePortalAnalytics() {
  registerAnalyticsAPI(analyticsApi)
  analytics.initialize()
  trackPageView()  // Immediate tracking
  analytics.flush() // Force send
}
```

### 2. Event Collection
```mermaid
sequenceDiagram
    participant Portal as ECP Portal
    participant Hook as usePortalAnalytics
    participant Service as Analytics Service
    participant API as API Client
    participant Mock as Mock Server

    Portal->>Hook: Page Load/Navigation
    Hook->>Service: trackPageView()
    Service->>Service: addToBuffer()
    Service->>API: flush()
    API->>Mock: POST /analytics/events
    Mock->>Mock: Store in events.json
    Mock->>Mock: Aggregate data
    Mock->>Mock: Update aggregates.json
```

### 3. Enhanced Event Types Tracked
| Event Type | Trigger | Data Captured | New Features |
|------------|---------|---------------|---------------|
| **Page View** | Route change, initial load | Path, MFE, referrer, timestamp, **IP address** | **✨ IP tracking with geolocation** |
| **Login** | Login success/failure | Username, domain, success status, **IP address** | **✨ Enhanced security tracking** |
| **Click** | Button/link clicks (configurable) | Element ID, text, coordinates, **button metadata** | **✨ Enhanced click details & toggle** |
| **Error** | JavaScript errors | Error message, file, line number, **IP address** | **✨ IP-based error correlation** |
| **Interaction** | Custom business events | Action, category, value, **configurable tracking** | **✨ Runtime configuration** |

## 📁 Enhanced File Structure

```
ecp-mock/
├── routes/
│   └── analytics.js              # Enhanced API endpoints with config
├── data/
│   └── analytics/
│       ├── events.json           # Raw event data (max 2,000)
│       ├── aggregates.json       # Processed statistics
│       ├── sessions.json         # User session data
│       ├── config.json           # Configuration settings
│       └── ANALYTICS_README.md   # Enhanced documentation
├── enhanced-dashboard.js         # Modern tabbed dashboard
└── ANALYTICS_README.md           # This documentation

ecp-portal/
├── src/
│   ├── App.tsx                   # Analytics initialization
│   └── hooks/
│       └── usePortalAnalytics.ts # Enhanced tracking logic

ecp-utils-lib/
└── src/
    └── analytics/
        ├── index.ts              # Async main export
        ├── analytics-service.ts  # Enhanced service with config
        ├── api-client.ts         # API integration
        └── react-hooks.ts        # React utilities
```

## 🚀 How It Works

### Step 1: Portal Initialization
```typescript
// ecp-portal/src/App.tsx
function AnalyticsProvider({ children }) {
  usePortalAnalytics(); // Initialize tracking for entire portal
  return <>{children}</>;
}
```

### Step 2: Automatic MFE Detection
```typescript
// Detects current MFE based on URL path
function detectMFEFromPath(pathname: string): string {
  if (pathname.startsWith('/compute')) return 'compute';
  if (pathname.startsWith('/storage')) return 'storage';
  if (pathname.startsWith('/network')) return 'network';
  if (pathname.startsWith('/identity')) return 'identity';
  return 'portal';
}
```

### Step 3: Event Tracking Flow
```mermaid
graph LR
    A[User Action] --> B{Event Type}
    B -->|Navigation| C[Page View]
    B -->|Login| D[Login Event]
    B -->|Error| E[Error Event]
    C --> F[Buffer Event]
    D --> F
    E --> F
    F --> G{Buffer Full?}
    G -->|Yes| H[Immediate Flush]
    G -->|No| I[Wait for Timer]
    I --> J[Auto Flush 30s]
    H --> K[Send to API]
    J --> K
    K --> L[Store in Mock Server]
```

### Step 4: Data Storage & Aggregation
```json
// events.json - Raw events
[
  {
    "id": "evt_12345",
    "timestamp": 1735689600000,
    "sessionId": "sess_abc123",
    "type": "page_view",
    "path": "/compute/instances",
    "mfe": "compute",
    "metadata": { "initial_load": true }
  }
]

// aggregates.json - Processed data
{
  "page_views": { "/compute/instances": 15 },
  "mfe_usage": { 
    "compute": { "page_views": 45, "unique_sessions": 8 }
  },
  "login_stats": {
    "success_count": 12,
    "failure_count": 2
  }
}
```

## 🚀 New Features in v2.0

### ✨ **Enhanced Analytics Dashboard**
- **Tabbed Interface**: Organized view with Page Views, Clicks, Daily Stats, Login Stats, and Configuration tabs
- **Event Details Modal**: Click any event to see comprehensive details including IP, user agent, metadata
- **Real-time Updates**: Live data refresh with modern UI components
- **Enhanced IP Tracking**: Automatic IP detection with geolocation support
- **Daily Statistics**: Day-by-day breakdown with trend analysis
- **Login Analytics**: Comprehensive authentication tracking with IP correlation

### 🔧 **Configuration Management System**
- **Runtime Configuration**: Toggle tracking features without code changes
- **Persistent Settings**: Server-side configuration storage in `config.json`
- **Configurable Options**:
  - `trackClicks`: Enable/disable click event tracking
  - `trackInteractions`: Control custom interaction tracking
  - `trackPageViews`: Toggle page view monitoring
  - `eventLimit`: Configurable event storage limit (default: 2000)
- **API Endpoints**: RESTful configuration management (`GET/POST /analytics/config`)

### 🔒 **Enhanced Security Features**
- **Enhanced Security**: Secure configuration management with proper authentication
- **Tabbed Dashboard**: Modern interface with organized navigation tabs
- **Enhanced IP Tracking**: Multi-header IP detection for better security auditing
- **Session Correlation**: Link events to specific user sessions for security analysis

### 🎨 **User Experience Improvements**
- **Modern UI Design**: Clean, professional interface with consistent styling
- **Keyboard Navigation**: Full keyboard support with Enter/Escape functionality
- **Responsive Design**: Works seamlessly across different screen sizes
- **Error Handling**: Comprehensive error messages and user feedback
- **Loading States**: Visual feedback during data operations

## 📊 Enhanced Analytics Dashboard

Access the analytics interface via: `http://localhost:8080/analytics`

### Core Features:
- **Real-time Metrics**: Page views, sessions, MFE usage with live updates
- **Login Analytics**: Success/failure rates, daily trends, IP correlation
- **MFE Filtering**: Click MFE cards to filter data with visual feedback
- **Interactive Tables**: Sortable, paginated views with search functionality
- **Configuration Panel**: Real-time tracking toggles with immediate effect
- **Advanced Analytics**: Real-time event tracking and visualization

### Dashboard Components:
```mermaid
graph TD
    A[Analytics Dashboard] --> B[Metric Cards]
    A --> C[MFE Usage Grid]
    A --> D[Page Views Table]
    A --> E[Login Statistics]
    A --> F[API Links]
    
    B --> B1[Page Views: 156]
    B --> B2[Active Sessions: 8]
    B --> B3[MFEs Accessed: 4]
    B --> B4[Unique Pages: 23]
    B --> B5[Success Logins: 12]
    B --> B6[Failed Logins: 2]
    
    C --> C1[Portal: 45 views]
    C --> C2[Compute: 67 views]
    C --> C3[Storage: 32 views]
    C --> C4[Network: 12 views]
    
    E --> E1[Success Rate: 85%]
    E --> E2[Daily Trends Table]
```

## 🔌 Enhanced API Endpoints

| Method | Endpoint | Description | New Features |
|--------|----------|-------------|---------------|
| `POST` | `/mock/analytics/events` | Store analytics events | **✨ Enhanced IP tracking** |
| `GET` | `/analytics` | Modern HTML dashboard | **✨ Tabbed interface & modals** |
| `GET` | `/analytics/page-views` | Page view statistics | **✨ Enhanced metadata** |
| `GET` | `/analytics/config` | **✨ Get configuration** | **🆕 Runtime settings** |
| `POST` | `/analytics/config` | **✨ Update configuration** | **🆕 Persistent toggles** |

### API Examples:
```bash
# Send events with enhanced data
curl -X POST http://localhost:8080/analytics/events \
  -H "Content-Type: application/json" \
  -d '{"events": [{"type": "page_view", "path": "/compute", "ipAddress": "192.168.1.1"}]}'

# Get analytics summary data
curl http://localhost:8080/analytics/summary?days=7

# ✨ Get current configuration
curl http://localhost:8080/analytics/config

# ✨ Update configuration settings
curl -X POST http://localhost:8080/analytics/config \
  -H "Content-Type: application/json" \
  -d '{"trackClicks": true, "trackInteractions": false, "eventLimit": 5000}'

# Export events data
curl http://localhost:8080/analytics/export/events
```

## 🛠️ Enhanced Configuration System

### Server-side Configuration (NEW)
```json
// ecp-mock/data/analytics/config.json
{
  "trackClicks": false,        // Runtime toggle for click tracking
  "trackInteractions": true,   // Custom interaction tracking
  "trackPageViews": true,      // Page view monitoring
  "eventLimit": 2000,          // Configurable event storage limit
  "lastUpdated": "2026-01-07T10:30:00Z",
  "version": "2.0"
}
```

### Analytics Service Configuration (ENHANCED)
```typescript
// ecp-utils-lib/src/analytics/analytics-service.ts
class AnalyticsService {
  private config = {
    trackClicks: false,         // Fetched from server
    trackInteractions: true,    // Runtime configurable
    trackPageViews: true        // Server-side toggle
  };

  async initialize() {
    // Fetch remote configuration on startup
    this.config = await this.fetchConfiguration();
  }

  trackClick(element, metadata) {
    // Respect configuration settings
    if (!this.config.trackClicks) return;
    // ... tracking logic
  }
}
```

### Portal Configuration (UPDATED)
```typescript
// ecp-portal/src/hooks/usePortalAnalytics.ts
const initAnalytics = async () => {
  try {
    await analytics.initialize(); // Now async with config fetch
    analytics.trackPageView(location.pathname);
  } catch (error) {
    console.error('Analytics initialization failed:', error);
  }
};
```

### Environment Variables
```bash
# Portal development
BASE_URL=http://localhost:8080          # Mock server
NODE_ENV=development

# Production
BASE_URL=https://gateway.example.com    # Gateway URL
NODE_ENV=production
```

## 🔄 Production Deployment

### URL Routing
- **Development**: `/analytics/events` → `localhost:8080`
- **Production**: `/mock/analytics/events` → Gateway → Mock Server

### Gateway Integration
```typescript
// Always uses /mock prefix for consistency
await sharedAPI.post('/mock/analytics/events', { events });

// Fallback also uses /mock prefix
await fetch('/mock/analytics/events', {
  method: 'POST',
  body: JSON.stringify({ events })
});
```

## 📈 Enhanced Data Retention

- **Events**: Configurable limit (default 2,000, max 10,000) with auto-pruning
- **Aggregates**: Persistent, enhanced with IP data (~2KB/day)
- **Sessions**: Persistent with IP correlation, one entry per session
- **Configuration**: Persistent server-side settings (~1KB)
- **Storage**: Typically 5-100MB total (includes enhanced metadata)
- **IP Data**: Anonymized after 30 days for privacy compliance

## 🔧 Troubleshooting

### Common Issues:

1. **No data appearing**:
   ```bash
   # Check mock server is running
   curl http://localhost:8080/health
   
   # Check analytics files exist
   ls -la ecp-mock/data/analytics/
   ```

2. **Events not sending**:
   ```javascript
   // Check browser console for errors
   console.log('Analytics session:', analytics.getSession());
   
   // Manual flush test
   analytics.flush();
   ```

3. **Dashboard not loading**:
   ```bash
   # Verify mock server route
   curl http://localhost:8080/mock/analytics
   
   # Check file permissions
   chmod 755 ecp-mock/data/analytics/
   ```

### Debug Mode:
```typescript
// Enable verbose logging
analytics.setEnabled(true);
console.log('Analytics initialized:', analytics.getSession());

// Force immediate tracking
analytics.trackPageView('/test-page');
analytics.flush();
```

## 🔒 Enhanced Privacy & Security

- ✅ **Local data storage** - No external transmission
- ✅ **Enhanced configurable tracking** - Runtime toggles for all tracking types
- ✅ **Smart data retention** - Configurable limits with auto-pruning
- ✅ **Minimal personal data** - Only usernames and usage patterns
- ✅ **Secure password protection** - HTML modal with masked input
- ✅ **IP anonymization** - Optional geographic data only
- ✅ **Configuration persistence** - Server-side settings storage
- ✅ **Session security** - IP correlation for security auditing
- ❌ **Password exclusion** - Sensitive fields never tracked
- ❌ **External dependencies** - Fully self-contained system
- 🆕 **Privacy compliance** - Configurable data collection levels
- 🆕 **Audit trail** - Enhanced tracking for security events

## 🔮 Future Enhancements Roadmap

### 🌟 Planned Features

#### **Phase 1: Cloud Storage Integration** (Q2 2026)
- **Daily S3 Backup**: Automated daily backup of analytics data to AWS S3 or Azure Blob Storage
- **Cloud Archive**: Long-term data retention with configurable lifecycle policies
- **Data Recovery**: One-click restore from cloud backups with versioning support

```typescript
// Future cloud backup configuration
interface CloudBackupConfig {
  provider: 's3' | 'azure' | 'gcp';
  bucket: string;
  region: string;
  schedule: 'daily' | 'weekly' | 'monthly';
  retention: number; // days
  encryption: boolean;
}
```

#### **Phase 2: Advanced Analytics** (Q3 2026)
- **Advanced Dashboards**: Interactive charts with drill-down capabilities
- **Anomaly Detection**: ML-powered unusual pattern detection
- **User Journey Mapping**: Visual flow analysis across MFEs
- **Performance Analytics**: Page load time trends and optimization insights

#### **Phase 3: Enterprise Features** (Q4 2026)
- **Multi-Tenant Support**: Isolated analytics per organization
- **RBAC Integration**: Role-based access to analytics data
- **API Rate Limiting**: Enhanced security and resource management
- **Data Export**: Scheduled reports in multiple formats (PDF, Excel, CSV)
- **Compliance Tools**: GDPR/HIPAA data handling and audit trails

#### **Phase 4: AI-Powered Insights** (Q1 2027)
- **Predictive Analytics**: User behavior prediction and recommendations
- **Smart Alerts**: AI-driven notifications for critical events
- **Auto-Optimization**: Automatic performance tuning suggestions
- **Natural Language Queries**: Ask questions about your data in plain English
- **Intelligent Dashboards**: Auto-generated insights and summaries

### 🏗️ Technical Roadmap

#### **Infrastructure Enhancements**
```mermaid
gantt
    title ECP Analytics Enhancement Timeline
    dateFormat  YYYY-MM-DD
    section Cloud Integration
    S3 Daily Backup          :2026-04-01, 90d
    Data Lifecycle Policies  :2026-05-15, 60d
    Multi-Region Setup       :2026-06-01, 45d
    
    section Advanced Analytics
    Real-time Streaming      :2026-07-01, 90d
    ML Anomaly Detection     :2026-08-15, 120d
    User Journey Mapping     :2026-09-01, 75d
    
    section Enterprise Features
    Multi-Tenant Support     :2026-10-01, 90d
    RBAC Integration         :2026-11-01, 60d
    Compliance Tools         :2026-12-01, 90d
    
    section AI Features
    Predictive Analytics     :2027-01-15, 120d
    Smart Alerts             :2027-02-01, 90d
    NL Query Interface       :2027-03-01, 120d
```

#### **Daily Backup to Cloud Storage**
```typescript
// Proposed cloud backup service
class CloudBackupService {
  constructor(private config: CloudBackupConfig) {}
  
  async scheduleDailyBackup() {
    // Compress daily analytics data
    const backupData = await this.compressAnalyticsData();
    
    // Upload to cloud storage with timestamp
    const key = `analytics-backup-${new Date().toISOString().split('T')[0]}.gz`;
    await this.uploadToCloud(key, backupData);
    
    // Update backup metadata
    await this.updateBackupRegistry(key);
    
    // Clean up old backups based on retention policy
    await this.cleanupOldBackups();
  }
  
  async restoreFromBackup(date: string) {
    const key = `analytics-backup-${date}.gz`;
    const data = await this.downloadFromCloud(key);
    return this.decompressAndRestore(data);
  }
}
```

#### **Enhanced Configuration System**
```typescript
// Future enhanced configuration
interface EnhancedAnalyticsConfig {
  // Current features
  trackClicks: boolean;
  trackInteractions: boolean;
  trackPageViews: boolean;
  eventLimit: number;
  
  // Future cloud features
  cloudBackup: {
    enabled: boolean;
    provider: 's3' | 'azure' | 'gcp';
    schedule: string; // cron expression
    retention: number;
  };
  
  // Future analytics features
  advancedAnalytics: {
    anomalyDetection: boolean;
    userJourneyMapping: boolean;
    predictiveInsights: boolean;
  };
  
  // Future security features
  security: {
    encryption: boolean;
    dataAnonymization: boolean;
    auditLogging: boolean;
  };
}
```

### 📊 Proposed Cloud Architecture

```mermaid
flowchart TB
    A[ECP Analytics v2.0] --> B[Daily Scheduler]
    B --> C{Backup Trigger}
    C --> D[Data Compression]
    D --> E[Cloud Upload]
    E --> F{Storage Provider}
    
    F --> G[AWS S3]
    F --> H[Azure Blob]
    F --> I[Google Cloud Storage]
    
    G --> J[Lifecycle Policies]
    H --> J
    I --> J
    
    J --> K[Long-term Archive]
    J --> L[Data Deletion]
    
    subgraph "Backup Features"
        M[Versioning]
        N[Encryption]
        O[Cross-Region Replication]
        P[Disaster Recovery]
    end
    
    E --> M
    E --> N
    G --> O
    H --> O
    I --> O
    O --> P
```

### 💡 Implementation Priorities

1. **Immediate (Next Sprint)**:
   - Local file-based daily backups
   - Enhanced error handling and recovery
   - Performance optimization for large datasets

2. **Short-term (Next Quarter)**:
   - AWS S3 integration for backup storage
   - Real-time dashboard updates
   - Advanced filtering and search capabilities

3. **Medium-term (Next 6 months)**:
   - Machine learning anomaly detection
   - Multi-cloud backup support
   - Advanced visualization components

4. **Long-term (Next Year)**:
   - Full AI-powered analytics suite
   - Enterprise compliance features
   - Multi-tenant architecture

### 🔧 Migration Strategy

All future enhancements will be:
- **Backwards Compatible**: Existing configurations will continue to work
- **Opt-in Features**: New capabilities enabled through configuration
- **Zero Downtime**: Hot-swappable components and rolling updates
- **Progressive Enhancement**: Gradual rollout with feature flags

### 📈 Success Metrics

- **Data Reliability**: 99.9% backup success rate
- **Recovery Time**: < 5 minutes for data restoration
- **Storage Efficiency**: 80% compression ratio for backup data
- **Query Performance**: < 200ms for dashboard queries
- **User Adoption**: 95% of teams using advanced features within 6 months

---

## 🚀 Quick Start

1. **Start Mock Server**:
   ```bash
   cd ecp-mock
   npm start
   ```

2. **Start Portal**:
   ```bash
   cd ecp-portal
   npm run dev
   ```

3. **Navigate & Generate Data**:
   - Visit different MFE sections
   - Login/logout to test authentication tracking
   - Navigate between pages

4. **View Analytics**:
   - Open: `http://localhost:8080/mock/analytics`
   - Check real-time metrics and usage data

## 📝 Enhanced Event Schema

```typescript
interface AnalyticsEvent {
  id: string;                    // Unique event identifier
  timestamp: number;             // Unix timestamp
  sessionId: string;             // User session ID
  userId?: string;               // Optional user identifier
  type: 'page_view' | 'login' | 'click' | 'error' | 'interaction';
  path: string;                  // URL path
  mfe: string;                   // Detected MFE name
  ipAddress?: string;            // ✨ IP address with geolocation
  userAgent?: string;            // ✨ Browser information
  metadata?: {                   // Enhanced event-specific data
    success?: boolean;           // For login events
    username?: string;           // For login events
    domain?: string;             // ✨ Login domain
    error?: string;              // For error events
    initial_load?: boolean;      // For page view events
    buttonText?: string;         // ✨ Enhanced click details
    elementId?: string;          // ✨ Click element identification
    coordinates?: {x: number, y: number}; // ✨ Click coordinates
    [key: string]: any;
  };
}

// ✨ New Configuration Schema
interface AnalyticsConfig {
  trackClicks: boolean;          // Runtime click tracking toggle
  trackInteractions: boolean;    // Custom interaction tracking
  trackPageViews: boolean;       // Page view monitoring
  eventLimit: number;            // Configurable storage limit
  lastUpdated: string;           // ISO timestamp
  version: string;               // Configuration version
}
```

## 🔄 Migration from v1.0 to v2.0

### Automatic Upgrades:
- Event storage automatically upgrades to include IP tracking
- Configuration system creates default `config.json` on first run
- Dashboard automatically detects and uses enhanced features
- Analytics service backwards compatible with existing implementations

### Manual Steps:
1. **Update Portal**: Modify `usePortalAnalytics.ts` to use async `analytics.initialize()`
2. **Review Configuration**: Check `/analytics/config` endpoint for tracking preferences
3. **Test Security**: Verify password-protected clear data functionality
4. **Monitor Performance**: Enhanced tracking may increase data volume

---

**🎯 ECP Analytics v2.0 - Enterprise-grade visibility into your MFE application with enhanced security, configurable tracking, and comprehensive insights - all without external dependencies or privacy concerns.**

**✨ New in v2.0**: IP tracking, configuration management, secure authentication, tabbed dashboard, event details modal, and runtime toggles for complete control over your analytics experience.**