# 📊 ECP Mock Analytics Configuration

## Overview
ECP Mock serves as the analytics data collection backend for the ECP Analytics Framework. It provides RESTful endpoints for event storage, configuration management, and data visualization.

## 🔧 Configuration Files

### Analytics Data Directory
```
ecp-mock/data/analytics/
├── events.json           # Raw event data (max configurable)
├── aggregates.json       # Processed statistics  
├── sessions.json         # User session data
├── config.json           # Runtime configuration
└── ANALYTICS_README.md   # Legacy documentation
```

## ⚙️ Runtime Configuration (`config.json`)

```json
{
  "trackClicks": false,         // Enable/disable click tracking
  "trackInteractions": true,    // Custom interaction tracking
  "trackPageViews": true,       // Page view monitoring  
  "eventLimit": 2000,           // Maximum events to store
  "lastUpdated": "2026-01-07T10:30:00Z"
}
```

### Configuration Management
- **Default Values**: Created automatically on first run
- **Runtime Updates**: Use `POST /analytics/config` to update settings
- **Persistence**: Settings persist across server restarts
- **Validation**: Invalid configurations are rejected

## 🌐 API Endpoints

### Event Collection
```bash
# Store analytics events
POST /analytics/events
Content-Type: application/json

{
  "events": [
    {
      "type": "page_view",
      "path": "/compute/instances", 
      "mfe": "compute",
      "timestamp": 1735689600000,
      "sessionId": "sess_abc123"
    }
  ]
}
```

### Configuration Management  
```bash
# Get current configuration
GET /analytics/config
# Returns: { "trackClicks": false, "trackPageViews": true, ... }

# Update configuration
POST /analytics/config
Content-Type: application/json

{
  "trackClicks": true,
  "eventLimit": 5000
}
```

### Dashboard & Data Access
```bash
# View analytics dashboard
GET /analytics
# Returns: HTML dashboard with tabbed interface

# Get dashboard data (JSON)  
GET /analytics/dashboard?days=7
# Returns: Aggregated metrics and statistics

# Get page views
GET /analytics/page-views  
# Returns: Page view statistics

# Clear all data (password protected)
DELETE /analytics/clear
# Requires password confirmation in dashboard UI
```

### Analytics Data Visualization

While ECP Mock serves as the backend data storage and API provider, the analytics data can be visualized through the **ECP Analytics UI**:

**Analytics Dashboard Access:**
- **URL**: `{ECP_PORTAL_BASE_URL}/ecp-analytics`
- **Example**: `http://localhost:7000/ecp-analytics`
- **Authentication**: Login required (check admin for credentials)
- **Features**: Interactive dashboard, event explorer, real-time charts, configuration management

The Analytics UI provides a comprehensive interface for:
- 📊 **Real-time Dashboard**: Live metrics and charts
- 🔍 **Event Explorer**: Detailed event analysis with filtering
- ⚙️ **Configuration Management**: Runtime analytics settings
- 📈 **Performance Analytics**: Buffer statistics and optimization metrics
- 📋 **Data Export**: CSV/JSON export capabilities

## 📊 Data Storage

### Events Storage (`events.json`)
```json
[
  {
    "id": "evt_12345",
    "timestamp": 1735689600000,
    "sessionId": "sess_abc123", 
    "type": "page_view",
    "path": "/compute/instances",
    "mfe": "compute",
    "metadata": {
      "initial_load": true,
      "referrer": "/dashboard"
    }
  }
]
```

### Aggregates Storage (`aggregates.json`)
```json
{
  "page_views": {
    "/compute/instances": 45,
    "/storage/volumes": 32
  },
  "mfe_usage": {
    "compute": { "page_views": 67, "unique_sessions": 8 },
    "storage": { "page_views": 45, "unique_sessions": 6 }
  },
  "login_stats": {
    "success_count": 24,
    "failure_count": 3
  }
}
```

### Sessions Storage (`sessions.json`)
```json
[
  {
    "sessionId": "sess_abc123",
    "userId": "user123",
    "startTime": 1735689600000,
    "lastActivity": 1735693200000,
    "pageCount": 8,
    "mfesVisited": ["portal", "compute", "storage"]
  }
]
```

## 🔄 Server Configuration

### Starting the Mock Server
```bash
# Development mode
cd ecp-mock
npm start

# Production mode  
npm run start:prod

# Custom port
PORT=8081 npm start
```

### Environment Variables
```bash
# Analytics data directory (optional)
ANALYTICS_DATA_DIR=./data/analytics

# Enable/disable analytics endpoints (optional)  
ENABLE_ANALYTICS_ENDPOINTS=true

# Event storage limit (optional)
DEFAULT_EVENT_LIMIT=2000

# Debug mode (optional)
DEBUG_ANALYTICS=true
```

### File Permissions
```bash
# Ensure analytics directory is writable
chmod 755 ecp-mock/data/analytics/
chmod 644 ecp-mock/data/analytics/*.json
```

## 🔒 Security Configuration

### Password Protection
- **Clear Data**: Protected by password `Tcs@12345`
- **HTML Modal**: Secure password input (not browser prompt)
- **Session Timeout**: Automatic logout after inactivity

### Data Validation
- **Input Sanitization**: All incoming data is validated
- **Schema Validation**: Events must match expected structure
- **Rate Limiting**: Built-in protection against spam requests
- **File Size Limits**: Automatic data pruning when limits exceeded

## 🚨 Troubleshooting

### Common Issues

**1. Analytics endpoints not responding**
```bash
# Check if mock server is running
curl http://localhost:8080/health

# Verify analytics endpoints
curl http://localhost:8080/analytics/config
```

**2. Data not being stored**
```bash
# Check file permissions
ls -la ecp-mock/data/analytics/

# Check disk space
df -h

# Verify JSON file structure
cat ecp-mock/data/analytics/events.json | jq '.'
```

**3. Configuration not persisting**
```bash
# Check config.json permissions
ls -la ecp-mock/data/analytics/config.json

# Verify JSON syntax
cat ecp-mock/data/analytics/config.json | jq '.'

# Manual config reset
echo '{"trackClicks":false,"trackPageViews":true,"eventLimit":2000}' > ecp-mock/data/analytics/config.json
```

**4. Dashboard not loading**
```bash
# Check route registration
curl -I http://localhost:8080/analytics

# Check for JavaScript errors in browser console
# Verify mock server logs for errors
```

### Debug Mode
```bash
# Enable debug logging
DEBUG_ANALYTICS=true npm start

# Check server logs
tail -f logs/analytics.log

# Test individual endpoints
curl -v http://localhost:8080/analytics/events \
  -H "Content-Type: application/json" \
  -d '{"events":[{"type":"test","path":"/test"}]}'
```

## 📈 Performance Tuning

### Storage Optimization
```json
// Recommended config.json for high-traffic environments
{
  "trackClicks": false,        // Disable if not needed (reduces volume)
  "trackInteractions": false,  // Custom events only when necessary
  "trackPageViews": true,      // Essential for basic analytics
  "eventLimit": 10000          // Increase limit for longer retention
}
```

### File Management
- **Auto-pruning**: Events automatically pruned when limit exceeded
- **Aggregation**: Data automatically aggregated to reduce file size
- **Compression**: Consider gzip compression for production deployments
- **Backup**: Regular backup of analytics data files recommended

## 🔮 Advanced Configuration

### Custom Event Types
```javascript
// Add custom event type handling in routes/analytics.js
function handleCustomEvent(event) {
  if (event.type === 'custom_business_event') {
    // Custom processing logic
    processBusinessEvent(event);
  }
}
```

### Integration with External Systems
```javascript
// Forward events to external analytics (optional)
async function forwardToExternalSystem(events) {
  if (process.env.FORWARD_ANALYTICS) {
    await fetch(process.env.EXTERNAL_ANALYTICS_URL, {
      method: 'POST',
      body: JSON.stringify({ events })
    });
  }
}
```

## 📋 Maintenance Checklist

### Daily
- [ ] Check disk space for analytics data
- [ ] Monitor event collection rates
- [ ] Verify dashboard accessibility

### Weekly  
- [ ] Review aggregated statistics
- [ ] Check for any error patterns
- [ ] Update configuration if needed

### Monthly
- [ ] Backup analytics data files
- [ ] Review retention policies
- [ ] Update documentation if config changes

---

**🎯 ECP Mock Analytics provides the robust backend infrastructure needed for comprehensive MFE analytics without external dependencies. Configure once, track forever.**