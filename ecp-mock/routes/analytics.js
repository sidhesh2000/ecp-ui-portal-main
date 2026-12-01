/**
 * Analytics API Routes for ECP Mock Server
 * Handles analytics data collection and reporting
 */

const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const zlib = require('zlib');

const router = express.Router();

// Configure Express for larger payloads
router.use(express.json({ limit: '50mb' }));
router.use(express.urlencoded({ limit: '50mb', extended: true }));

// File rotation threshold (10MB)
const ROTATION_THRESHOLD = 10 * 1024 * 1024;

// Concurrency control for events file operations
let eventsFileLock = Promise.resolve();

function withEventsLock(operation) {
  const currentLock = eventsFileLock;
  let resolveLock;
  eventsFileLock = new Promise(resolve => {
    resolveLock = resolve;
  });
  
  return currentLock.then(async () => {
    try {
      return await operation();
    } finally {
      resolveLock();
    }
  });
}

// Analytics data storage paths
const ANALYTICS_DATA_DIR = path.join(__dirname, '../data/analytics');
const EVENTS_FILE = path.join(ANALYTICS_DATA_DIR, 'events.json');
const SESSIONS_FILE = path.join(ANALYTICS_DATA_DIR, 'sessions.json');
const AGGREGATES_FILE = path.join(ANALYTICS_DATA_DIR, 'aggregates.json');
const CONFIG_FILE = path.join(ANALYTICS_DATA_DIR, 'config.json');

// Default configuration
const DEFAULT_CONFIG = {
  trackingSettings: {
    enableTracking: true,
    eventFlushInterval: 30000,
    maxEventBufferSize: 10,
    trackPageViews: true,
    trackClicks: false,
    trackInteractions: true,
    trackLogins: true
  },
  dataSettings: {
    maxEvents: 5000,
    maxSessionEvents: 5000,
    autoCleanup: true,
    retentionDays: 30,
    saveLocalHostEvent: false,
    rotationThresholdMB: 10
  },
  displaySettings: {
    autoRefresh: true,
    refreshInterval: 60000
  }
};

// Ensure analytics data directory exists
async function ensureDataDirectory() {
  try {
    await fs.mkdir(ANALYTICS_DATA_DIR, { recursive: true });
  } catch (error) {
    console.warn('Analytics data directory already exists or creation failed:', error.message);
  }
}

// Configuration management functions
async function readConfig() {
  try {
    const config = await readJsonFile(CONFIG_FILE, DEFAULT_CONFIG);
    const merged = { ...DEFAULT_CONFIG, ...config };
    return merged;
  } catch (error) {
    console.warn('[ERROR] Failed to read config, using defaults:', error.message);
    return DEFAULT_CONFIG;
  }
}

async function saveConfig(config) {
  try {
    const mergedConfig = { ...DEFAULT_CONFIG, ...config };
    await writeJsonFile(CONFIG_FILE, mergedConfig);
    return mergedConfig;
  } catch (error) {
    console.error('Failed to save config:', error.message);
    throw error;
  }
}

// Initialize data files if they don't exist
async function initializeDataFiles() {
  await ensureDataDirectory();
  
    const files = [
    { path: EVENTS_FILE, data: [] },
    // sessions file now stores a container with `sessions` array and `unique_ips` list
    { path: SESSIONS_FILE, data: { sessions: [], unique_ips: [] } },
    { path: CONFIG_FILE, data: DEFAULT_CONFIG },
    { path: AGGREGATES_FILE, data: { 
      page_views: {}, 
      // total number of page views observed
      page_views_count: 0,
      // total number of clicks across the platform
      clicks: 0, 
      // total number of interactions across the platform
      interactions: 0,
      // total number of unique sessions observed (incremented when a new session is first seen)
      unique_sessions: 0,
      // total number of unique client IPs observed
      unique_ips: 0,
      daily_stats: {},
      mfe_usage: {},
      user_sessions: {},
      login_stats: {
        success_count: 0,
        failure_count: 0,
        daily_logins: {},
        failed_attempts_by_user: {}
      }
    }}
  ];

  for (const file of files) {
    try {
      await fs.access(file.path);
    } catch {
      await fs.writeFile(file.path, JSON.stringify(file.data, null, 2));
    }
  }
}

// Helper function to read JSON file
async function readJsonFile(filePath, defaultValue = []) {
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.warn(`Failed to read ${filePath}:`, error.message);
    return defaultValue;
  }
}

// Helper function to write JSON file atomically
async function writeJsonFile(filePath, data) {
  try {
    const jsonData = JSON.stringify(data, (key, value) => {
      if (value instanceof Set) {
        return Array.from(value);
      }
      return value;
    }, 2);
    
    // Atomic write: temp file then rename
    const tempFile = filePath + '.tmp';
    await fs.writeFile(tempFile, jsonData);
    await fs.rename(tempFile, filePath);
  } catch (error) {
    console.error(`Failed to write ${filePath}:`, error.message);
    // Cleanup temp file
    try { await fs.unlink(filePath + '.tmp'); } catch {}
    throw error;
  }
}

// Rotate events file when it gets too large
async function rotateEventsFile(forceRotation = false) {
  try {
    const stats = await fs.stat(EVENTS_FILE).catch(() => null);
    if (!stats) {
      console.log('[ROTATION] No events file found');
      return false;
    }
    
    // Get rotation threshold from config
    const config = await readConfig();
    const rotationThresholdMB = config.dataSettings?.rotationThresholdMB || DEFAULT_CONFIG.dataSettings.rotationThresholdMB;
    const rotationThresholdBytes = rotationThresholdMB * 1024 * 1024;
    
    const fileSizeMB = (stats.size / 1024 / 1024).toFixed(2);
    console.log(`[ROTATION] Current events file size: ${fileSizeMB}MB (threshold: ${rotationThresholdMB}MB)`);
    
    // Check threshold only for automatic rotation, not manual/forced rotation
    if (!forceRotation && stats.size < rotationThresholdBytes) {
      console.log('[ROTATION] File under threshold, rotation not needed');
      return false;
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const archiveFile = path.join(ANALYTICS_DATA_DIR, `events-archive-${timestamp}.json.gz`);
    
    console.log(`[CRITICAL] ${forceRotation ? 'Manual' : 'Auto'} rotating events file: ${fileSizeMB}MB -> ${archiveFile}`);
    
    // Compress and archive
    const eventsData = await fs.readFile(EVENTS_FILE);
    const compressed = zlib.gzipSync(eventsData);
    await fs.writeFile(archiveFile, compressed);
    
    // Keep last 1000 events
    const events = await readJsonFile(EVENTS_FILE, []);
    await writeJsonFile(EVENTS_FILE, []); // Reset to empty after archiving
    
    console.log(`[CRITICAL] Events file rotated: ${events.length} -> 0 events (reset to empty)`);
    return true;
  } catch (error) {
    console.error('[CRITICAL] Rotation failed:', error.message);
    return false;
  }
}

// Helper function to get dashboard analytics data
async function getAnalyticsData(days = 30) {
  const events = await readJsonFile(EVENTS_FILE, []);
  const aggregates = await readJsonFile(AGGREGATES_FILE, {
    page_views: {},
    clicks: 0,
    interactions: {},
    daily_stats: {},
    mfe_usage: {},
    user_sessions: []
  });

  

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const recentEvents = events.filter(event => 
    new Date(event.timestamp) >= cutoffDate
  );

  // Separate events by type
  const pageViewEvents = recentEvents.filter(e => e.type === 'page_view');
  const clickEvents = recentEvents.filter(e => e.type === 'click');
  const interactionEvents = recentEvents.filter(e => e.type === 'interaction');
  const loginEvents = recentEvents.filter(e => e.type === 'login');

  // Get daily stats for the last 30 days
  const dailyStats = [];
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayData = aggregates.daily_stats?.[dateStr] || {
      page_views: 0,
      clicks: 0,
      interactions: 0,
      unique_sessions: [],
      unique_users: []
    };
    
    dailyStats.push({
      date: dateStr,
      formatted_date: date.toLocaleDateString(),
      page_views: dayData.page_views,
      clicks: dayData.clicks,
      interactions: dayData.interactions,
      unique_sessions: Array.isArray(dayData.unique_sessions) ? dayData.unique_sessions.length : 0,
      unique_users: Array.isArray(dayData.unique_users) ? dayData.unique_users.length : 0
    });
  }

  return {
    total_events: recentEvents.length,
    active_users: new Set(recentEvents.map(e => e.userId).filter(Boolean)).size,
    total_sessions: new Set(recentEvents.map(e => e.sessionId).filter(Boolean)).size,
    page_views: pageViewEvents.length,
    clicks: clickEvents.length,
    interactions: interactionEvents.length,
    login_success: aggregates.login_stats?.success_count || 0,
    login_failures: aggregates.login_stats?.failure_count || 0,
    mfe_usage: aggregates.mfe_usage || {},
    daily_stats: aggregates.daily_stats || {},
    daily_trends: dailyStats.reverse(), // Oldest first
    login_stats: aggregates.login_stats || {},
    recent_events: recentEvents.slice(-50),
    page_view_events: pageViewEvents.slice(-100),
    click_events: clickEvents.slice(-100),
    interaction_events: interactionEvents.slice(-100)
  };
}

// Process and aggregate analytics events
async function aggregateEvents(events) {
  const aggregates = await readJsonFile(AGGREGATES_FILE, {
    page_views: {},
    clicks: 0,
    interactions: 0,
    page_views_count: 0,
    daily_stats: {},
    mfe_usage: {},
    user_sessions: {},
    login_stats: {
      success_count: 0,
      failure_count: 0,
      daily_logins: {},
      failed_attempts_by_user: {}
    }
  });

  // Load sessions container to persist session info
  // sessions: [ { session_id, username, timestamp } ], unique_ips: [ { client_ip, session_id } ... ]
  let sessions = await readJsonFile(SESSIONS_FILE, { sessions: [], unique_ips: [] });
  let sessionsChanged = false;

  // Respect configured maximums for stored sessions/unique_ips.
  // Prefer `maxSessionEvents` if configured, otherwise fall back to `maxEvents`. Default 10000.
  const currentConfig = await readConfig();
  const maxStored = Number(currentConfig?.dataSettings?.maxSessionEvents ?? currentConfig?.dataSettings?.maxEvents ?? 5000);

  // Ensure top-level unique_sessions numeric exists
  if (typeof aggregates.unique_sessions !== 'number') aggregates.unique_sessions = 0;
  if (typeof aggregates.page_views_count !== 'number') aggregates.page_views_count = 0;
  if (typeof aggregates.interactions !== 'number') aggregates.interactions = 0;
  if (typeof aggregates.unique_ips !== 'number') aggregates.unique_ips = 0;


  events.forEach(event => {
    const date = new Date(event.timestamp).toISOString().split('T')[0];
    const { type, mfe, path, userId, sessionId } = event;

    // Daily stats
    if (!aggregates.daily_stats[date]) {
      aggregates.daily_stats[date] = {
        page_views: 0,
        clicks: 0,
        interactions: 0,
        unique_sessions: new Set(),
        unique_users: new Set()
      };
    }
    
    // Ensure Sets are properly initialized (in case loaded from JSON)
    if (!(aggregates.daily_stats[date].unique_sessions instanceof Set)) {
      const existingSessions = aggregates.daily_stats[date].unique_sessions;
      aggregates.daily_stats[date].unique_sessions = new Set(
        Array.isArray(existingSessions) ? existingSessions : []
      );
    }
    if (!(aggregates.daily_stats[date].unique_users instanceof Set)) {
      const existingUsers = aggregates.daily_stats[date].unique_users;
      aggregates.daily_stats[date].unique_users = new Set(
        Array.isArray(existingUsers) ? existingUsers : []
      );
    }

    // MFE usage stats
    if (!aggregates.mfe_usage[mfe]) {
      aggregates.mfe_usage[mfe] = {
        page_views: 0,
        interactions: 0,
        unique_sessions: new Set(),
        popular_pages: {}
      };
    }
    
    // Ensure MFE Set is properly initialized (in case loaded from JSON)
    if (!(aggregates.mfe_usage[mfe].unique_sessions instanceof Set)) {
      const existingSessions = aggregates.mfe_usage[mfe].unique_sessions;
      aggregates.mfe_usage[mfe].unique_sessions = new Set(
        Array.isArray(existingSessions) ? existingSessions : []
      );
    }

    // Process by event type
    switch (type) {
      case 'page_view':
        aggregates.page_views[path] = (aggregates.page_views[path] || 0) + 1;
        // Increment total page views counter
        aggregates.page_views_count = (aggregates.page_views_count || 0) + 1;
        aggregates.daily_stats[date].page_views++;
        aggregates.mfe_usage[mfe].page_views++;
        aggregates.mfe_usage[mfe].popular_pages[path] = (aggregates.mfe_usage[mfe].popular_pages[path] || 0) + 1;
        break;
        
      case 'click':
        // Increment total clicks counter
        aggregates.clicks = aggregates.clicks + 1;
        aggregates.daily_stats[date].clicks++;
        break;
        
      case 'interaction':
        // Increment interactions total
        aggregates.interactions = aggregates.interactions + 1;
        aggregates.daily_stats[date].interactions++;
        aggregates.mfe_usage[mfe].interactions++;
        break;
        
      case 'login':
        // Initialize login stats if not exists
        if (!aggregates.login_stats) {
          aggregates.login_stats = {
            success_count: 0,
            failure_count: 0,
            daily_logins: {},
            failed_attempts_by_user: {}
          };
        }
        
        // Initialize daily login stats
        if (!aggregates.login_stats.daily_logins[date]) {
          aggregates.login_stats.daily_logins[date] = {
            success: 0,
            failure: 0
          };
        }
        
        if (event.metadata?.success) {
          aggregates.login_stats.success_count++;
          aggregates.login_stats.daily_logins[date].success++;
        } else {
          aggregates.login_stats.failure_count++;
          aggregates.login_stats.daily_logins[date].failure++;
          
          // Track failed attempts by user
          const username = event.metadata?.username || 'unknown';
          if (!aggregates.login_stats.failed_attempts_by_user[username]) {
            aggregates.login_stats.failed_attempts_by_user[username] = 0;
          }
          aggregates.login_stats.failed_attempts_by_user[username]++;
        }
        // Persist session info: always insert session entry on login events
        if (sessionId) {
          const username = event.metadata?.username || null;
          sessions.sessions = Array.isArray(sessions.sessions) ? sessions.sessions : [];
          // If we've reached capacity, drop the oldest entry before inserting
          sessions.sessions = Array.isArray(sessions.sessions) ? sessions.sessions : [];
          if (sessions.sessions.length >= maxStored) {
            sessions.sessions.shift();
          }
          sessions.sessions.push({ session_id: sessionId, username, timestamp: event.timestamp });
          sessionsChanged = true;
          aggregates.unique_sessions = (aggregates.unique_sessions || 0) + 1;

          // Update unique IPs from the login event: store only unique IP strings
          if (event.clientIP) {
            sessions.unique_ips = Array.isArray(sessions.unique_ips) ? sessions.unique_ips : [];
            // Only insert if this IP is not already recorded
            if (!sessions.unique_ips.includes(event.clientIP)) {
              if (sessions.unique_ips.length >= maxStored) {
                sessions.unique_ips.shift();
              }
              sessions.unique_ips.push(event.clientIP);
              sessionsChanged = true;
              aggregates.unique_ips = (aggregates.unique_ips || 0) + 1;
            }
          }
        }
        break;
    }

    // Track sessions and users
    if (sessionId) {
      aggregates.daily_stats[date].unique_sessions.add(sessionId);
      aggregates.mfe_usage[mfe].unique_sessions.add(sessionId);
    }
    // unique IPs are tracked on login events only
    
    // Only insert into aggregates.user_sessions when a sane userId exists
    const _uid = (userId === null || typeof userId === 'undefined') ? null : String(userId).trim();
    const safeUserId = (_uid && _uid !== 'unknown' && _uid !== '-' && _uid !== 'null' && _uid !== 'undefined') ? _uid : null;
    if (safeUserId) {
      // Update daily_stats unique users (Set expected here)
      aggregates.daily_stats[date].unique_users.add(safeUserId);

      // Ensure user_sessions is an object
      if (!aggregates.user_sessions || Array.isArray(aggregates.user_sessions)) aggregates.user_sessions = {};

      // Create per-user record if missing
      if (!aggregates.user_sessions[safeUserId]) {
        aggregates.user_sessions[safeUserId] = {
          first_seen: event.timestamp,
          last_seen: event.timestamp,
          total_page_views: 0,
          mfes_used: new Set()
        };
      }

      aggregates.user_sessions[safeUserId].last_seen = event.timestamp;
      if (mfe) {
        // Defensive rehydration in case mfes_used was persisted as array
        if (!(aggregates.user_sessions[safeUserId].mfes_used instanceof Set)) {
          const existing = aggregates.user_sessions[safeUserId].mfes_used;
          aggregates.user_sessions[safeUserId].mfes_used = new Set(Array.isArray(existing) ? existing.filter(Boolean) : []);
        }
        aggregates.user_sessions[safeUserId].mfes_used.add(mfe);
      }

      if (type === 'page_view') {
        aggregates.user_sessions[safeUserId].total_page_views++;
      }
    }
  });

  // Convert Sets to arrays for JSON storage
  Object.keys(aggregates.daily_stats || {}).forEach(date => {
    if (aggregates.daily_stats[date].unique_sessions instanceof Set) {
      aggregates.daily_stats[date].unique_sessions = Array.from(aggregates.daily_stats[date].unique_sessions);
    }
    if (aggregates.daily_stats[date].unique_users instanceof Set) {
      aggregates.daily_stats[date].unique_users = Array.from(aggregates.daily_stats[date].unique_users);
    }
  });


  await writeJsonFile(AGGREGATES_FILE, aggregates);
  if (sessionsChanged) {
    await writeJsonFile(SESSIONS_FILE, sessions);
  }
  return aggregates;
}

/**
 * @swagger
 * /analytics/events:
 *   post:
 *     summary: Store analytics events
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               events:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     timestamp:
 *                       type: number
 *                     sessionId:
 *                       type: string
 *                     userId:
 *                       type: string
 *                     type:
 *                       type: string
 *                       enum: [page_view, click, interaction, error, custom]
 *                     path:
 *                       type: string
 *                     mfe:
 *                       type: string
 *                     metadata:
 *                       type: object
 *     responses:
 *       200:
 *         description: Events stored successfully
 *       400:
 *         description: Invalid request data
 */
router.post('/analytics/events', async (req, res) => {
  try {
    // Protect entire read-modify-write operation with mutex
    return await withEventsLock(async () => {
      // Check if req.body exists
      if (!req.body) {
        return res.status(400).json({ 
          error: 'No request body received. Make sure Content-Type is application/json.' 
        });
      }
    
    const { events } = req.body;
    // Persisted config flag: whether to save events coming from localhost client IPs.
    // Default behaviour: false (do not save localhost events).
    const cfg = await readConfig();
    const saveLocalHostEvent = cfg && cfg.dataSettings && cfg.dataSettings.saveLocalHostEvent === true;
    
    // Extract client IP address with enhanced detection
    const clientIP = req.ip || 
                    req.headers['x-forwarded-for'] || 
                    req.headers['x-real-ip'] || 
                    req.headers['x-client-ip'] ||
                    req.headers['cf-connecting-ip'] || // Cloudflare
                    req.headers['x-forwarded'] ||
                    req.headers['forwarded-for'] ||
                    req.headers['forwarded'] ||
                    req.connection.remoteAddress || 
                    req.socket.remoteAddress || 
                    (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
                    req.ip;
    
    // Clean up and normalize IP addresses
    let cleanIP = clientIP;
    if (clientIP && typeof clientIP === 'string') {
      // Handle comma-separated IPs (x-forwarded-for can contain multiple IPs)
      cleanIP = clientIP.split(',')[0].trim();
      
      // Clean up IPv6 mapped IPv4 addresses
      cleanIP = cleanIP.replace(/^::ffff:/, '');
      
      // For local development, add more context
      if (cleanIP === '::1' || cleanIP === '127.0.0.1' || cleanIP === 'localhost') {
        cleanIP = cleanIP + ' (localhost)';
      }
    }
    
    // IP detection completed
    
    if (!events || !Array.isArray(events)) {
      return res.status(400).json({ 
        error: 'Invalid request data. Expected events array.' 
      });
    }
    // If saving localhost events is disabled, treat the request as localhost when
    // either the request's remote IP is localhost OR any incoming event explicitly
    // contains a localhost-like clientIP. This handles clients that don't populate
    // event.clientIP but connect from localhost.
    if (!saveLocalHostEvent) {
      const reqIsLocal = (cleanIP && typeof cleanIP === 'string') && (
        cleanIP.includes('localhost') || cleanIP.includes('127.0.0.1') || cleanIP.includes('::1')
      )

      const hasLocalhost = events.some(ev => {
        if (!ev) return false
        const cip = String(ev.clientIP || ev.clientIp || '').toLowerCase()
        const evIsLocal = cip && (cip.includes('localhost') || cip.includes('127.0.0.1') || cip.includes('::1'))
        // if event has explicit local ip OR no explicit ip but request ip is local, treat as local
        return evIsLocal || (!cip && reqIsLocal)
      })

      if (hasLocalhost) {
        return res.json({ success: true, message: '0 events stored (filtered localhost)' })
      }
    }

    // Read existing events
    const existingEvents = await readJsonFile(EVENTS_FILE, []);

    // Add IP address to events and add new events
    const eventsWithIP = events.map(event => ({
      ...event,
      clientIP: cleanIP,
      serverTimestamp: Date.now()
    }));

    existingEvents.push(...eventsWithIP);
    
    // Check for file rotation before applying limits
    await rotateEventsFile();
    
    // Get current configuration for event limit
    const config = await readConfig();
    const maxEvents = config.dataSettings?.maxEvents || DEFAULT_CONFIG.dataSettings.maxEvents;
    
    // Keep only last N events based on configuration
    if (existingEvents.length > maxEvents) {
      const beforeCount = existingEvents.length;
      existingEvents.splice(0, existingEvents.length - maxEvents);
      console.log(`[CRITICAL] TRIMMED events: ${beforeCount} -> ${existingEvents.length} (limit: ${maxEvents})`);
    }
    
    // Save events
    await writeJsonFile(EVENTS_FILE, existingEvents);
    
    // Update aggregates
    await aggregateEvents(eventsWithIP);
    
      res.json({ 
        success: true, 
        message: `${events.length} events stored successfully`,
        total_events: existingEvents.length
      });
      
    }); // End withEventsLock
    
  } catch (error) {
    console.error('Analytics events storage error:', error);
    
    // Handle specific payload size errors
    if (error.type === 'entity.too.large' || error.message.includes('PayloadTooLargeError')) {
      return res.status(413).json({ 
        error: 'Request payload too large. Try sending events in smaller batches.',
        maxSize: '50MB',
        suggestion: 'Split your events into batches of 100-500 events each'
      });
    }
    
    res.status(500).json({ 
      error: 'Internal server error while storing analytics events' 
    });
  }
});

async function getLocationFromIP(ip) {
  // In a real implementation, you would use a service like ipapi.co, ipstack.com, etc.
  // For now, we'll return mock data for common IP patterns
  if (ip === '127.0.0.1' || ip === 'localhost' || ip === '::1') {
    return { city: 'Localhost', region: 'Local', country: 'Local Development' };
  }
  
  if (ip && ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) {
    return { city: 'Internal Network', region: 'Private', country: 'Corporate Network' };
  }
  
  // For demo purposes, return generic info
  return { 
    city: 'Unknown', 
    region: 'Unknown', 
    country: 'Unknown',
    note: 'Geographic lookup not implemented - would use service like ipapi.co in production'
  };
}

/**
 * @swagger
 * /analytics/events/{id}:
 *   get:
 *     summary: Get detailed information about a specific event
 *     tags: [Analytics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Event ID
 *     responses:
 *       200:
 *         description: Event details
 *       404:
 *         description: Event not found
 */
router.get('/analytics/events/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const events = await readJsonFile(EVENTS_FILE, []);
    
    const event = events.find(e => e.id === id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    // Provide enriched details (use canonical field names from events.json)
    const eventDetails = {
      ...event,
      formatted_timestamp: new Date(event.timestamp).toLocaleString(),
      formatted_server_timestamp: event.serverTimestamp ? new Date(event.serverTimestamp).toLocaleString() : null,
      age_in_minutes: Math.round((Date.now() - event.timestamp) / (1000 * 60)),
      clientIp: event.clientIP || null,
      loadtime: typeof event.loadTime !== 'undefined' ? event.loadTime : null,
      userId: event.userId || null,
      login_status: typeof event.metadata?.success === 'boolean' ? event.metadata.success : (event.metadata && 'success' in event.metadata ? Boolean(event.metadata.success) : null),
      location_info: event.clientIP ? await getLocationFromIP(event.clientIP) : null
    };

    res.json({ success: true, event: eventDetails });
    
  } catch (error) {
    console.error('Analytics event detail error:', error);
    res.status(500).json({ 
      error: 'Internal server error while retrieving event details' 
    });
  }
});

// Initialize data files on module load
initializeDataFiles();

/**
 * @swagger
 * /analytics/config:
 *   get:
 *     summary: Get analytics configuration
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Analytics configuration
 */
router.get('/analytics/config', async (req, res) => {
  try {
    const config = await readConfig();
    // Ensure response includes maxSessionEvents for clients
    res.json({ success: true, config });
  } catch (error) {
    console.error('Analytics config get error:', error);
    res.status(500).json({ 
      error: 'Internal server error while retrieving analytics configuration' 
    });
  }
});

/**
 * @swagger
 * /analytics/config:
 *   post:
 *     summary: Update analytics configuration
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               trackingSettings:
 *                 type: object
 *                 properties:
 *                   trackPageViews:
 *                     type: boolean
 *                   trackClicks:
 *                     type: boolean
 *                   trackInteractions:
 *                     type: boolean
 *                   trackLogins:
 *                     type: boolean
 *               dataSettings:
 *                 type: object
 *                 properties:
 *                   maxEvents:
 *                     type: integer
 *                   maxSessionEvents:
 *                     type: integer
 *                   autoCleanup:
 *                     type: boolean
 *                   retentionDays:
 *                     type: integer
 *               displaySettings:
 *                 type: object
 *                 properties:
 *                   autoRefresh:
 *                     type: boolean
 *                   refreshInterval:
 *                     type: integer
 *     responses:
 *       200:
 *         description: Configuration updated successfully
 */
router.post('/analytics/config', async (req, res) => {
  try {
    const newConfig = req.body;
    const savedConfig = await saveConfig(newConfig);
    res.json({ success: true, config: savedConfig, message: 'Configuration updated successfully' });
  } catch (error) {
    console.error('Analytics config save error:', error);
    res.status(500).json({ 
      error: 'Internal server error while saving analytics configuration' 
    });
  }
});

/**
 * @swagger
 * /analytics/clear:
 *   delete:
 *     summary: Clear all analytics data
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Analytics data cleared successfully
 */
router.delete('/analytics/clear', async (req, res) => {
  try {
    return await withEventsLock(async () => {
      console.log('[DEBUG] CLEARING ALL ANALYTICS DATA - DELETE /analytics/clear called');
      // Reset all data files
      await writeJsonFile(EVENTS_FILE, []);
      await writeJsonFile(SESSIONS_FILE, { sessions: [], unique_ips: [] });
      await writeJsonFile(AGGREGATES_FILE, {
        page_views: {},
        page_views_count: 0,
        clicks: 0,
        interactions: 0,
        unique_sessions: 0,
        unique_ips: 0,
        daily_stats: {},
        mfe_usage: {},
        user_sessions: []
      });
      
      res.json({ 
        success: true, 
        message: 'All analytics data has been cleared successfully' 
      });
    });
    
    
  } catch (error) {
    console.error('Analytics clear data error:', error);
    res.status(500).json({ 
      error: 'Internal server error while clearing analytics data' 
    });
  }
});

// Ensure helper utilities exist before the storage endpoint
async function _getFileSizeSafe(fp) {
  try { const s = await fs.stat(fp); return s.size || 0 } catch { return 0 }
}

// Execute a shell command and return stdout
function execPromise(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, { encoding: 'utf8' }, (err, stdout, stderr) => {
      if (err) return reject(err)
      resolve(stdout)
    })
  })
}

// Cross-platform disk usage helper. Returns { totalBytes, freeBytes, totalHuman, freeHuman }
async function getDiskUsageSafe() {
  try {
    const platform = process.platform
    if (platform === 'win32') {
      // Use wmic to list logical disks. Sum across drives to get total/free.
      const out = await execPromise('wmic logicaldisk get size,freespace,caption');
      const lines = out.split(/\r?\n/).map(l => l.trim()).filter(l => l)
      if (lines.length <= 1) return null
      let total = 0
      let free = 0
      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(/\s+/)
        if (parts.length >= 3) {
          const cap = parts[0]
          const fr = parseInt(parts[1], 10)
          const sz = parseInt(parts[2], 10)
          if (!isNaN(fr)) free += fr
          if (!isNaN(sz)) total += sz
        }
      }
      return { totalBytes: total, freeBytes: free }
    } else {
      // Unix-like: use df for current working directory
      const out = await execPromise('df -k .')
      const lines = out.split(/\r?\n/).map(l => l.trim()).filter(l => l)
      const last = lines[lines.length - 1]
      const parts = last.split(/\s+/)
      // df output: Filesystem 1K-blocks Used Available Use% Mounted on
      if (parts.length >= 6) {
        const totalKB = parseInt(parts[1], 10)
        const availKB = parseInt(parts[3], 10)
        if (!isNaN(totalKB) && !isNaN(availKB)) {
          return { totalBytes: totalKB * 1024, freeBytes: availKB * 1024 }
        }
      }
    }
  } catch (err) {
    // best-effort; return null on failure
    return null
  }
  return null
}

async function _getFileCountSafe(fp, defVal) {
  try {
    const d = await readJsonFile(fp, defVal);
    if (Array.isArray(d)) return d.length;
    if (d && typeof d === 'object') return Object.keys(d).length;
    return 0;
  } catch { return 0 }
}

function _formatBytesSafe(b) {
  if (!b && b !== 0) return '0 B';
  if (b === 0) return '0 B';
  const k = 1024; const sizes = ['B','KB','MB','GB','TB']; const i = Math.floor(Math.log(b)/Math.log(k));
  return `${(b/Math.pow(k,i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * @swagger
 * /analytics/storage:
 *   get:
 *     summary: Get analytics storage information
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Storage summary (files, sizes, counts, sample)
 */
router.get('/analytics/storage', async (req, res) => {
  try {
    // Ensure data directory
    try {
      await fs.access(ANALYTICS_DATA_DIR);
    } catch {
      return res.status(200).json({
        exists: false,
        message: 'Analytics data directory does not exist',
        dataDir: ANALYTICS_DATA_DIR
      });
    }

    const eventsSize = await _getFileSizeSafe(EVENTS_FILE);
    const aggregatesSize = await _getFileSizeSafe(AGGREGATES_FILE);
    const sessionsSize = await _getFileSizeSafe(SESSIONS_FILE);

    const eventsCount = await _getFileCountSafe(EVENTS_FILE, []);
    const aggregatesKeys = await _getFileCountSafe(AGGREGATES_FILE, {});
    const sessionsCount = await _getFileCountSafe(SESSIONS_FILE, {});

    const totalSize = eventsSize + aggregatesSize + sessionsSize;

    // Attempt to read overall disk usage for the host (best-effort)
    const disk = await getDiskUsageSafe()
    const diskInfo = disk ? { totalBytes: disk.totalBytes, freeBytes: disk.freeBytes, totalHuman: _formatBytesSafe(disk.totalBytes), freeHuman: _formatBytesSafe(disk.freeBytes) } : null

    // no sample event returned anymore

    const recommendations = [];
    if (totalSize > 50 * 1024 * 1024) recommendations.push('Large storage detected — consider archival.');

    // Determine configured max events and threshold (10% less than max)
    const currentConfig = await readConfig();
    const maxEventsConfigured = currentConfig?.dataSettings?.maxEvents ?? 10000;
    const highThreshold = Math.floor(maxEventsConfigured * 0.9);

    if (eventsCount > highThreshold) {
      recommendations.push(`High event count — events auto-pruned at ${maxEventsConfigured}.`);
    }

    // Get archive files
    const archiveFiles = [];
    try {
      const files = await fs.readdir(ANALYTICS_DATA_DIR);
      for (const file of files.filter(f => f.startsWith('events-archive-') && f.endsWith('.json.gz'))) {
        const filePath = path.join(ANALYTICS_DATA_DIR, file);
        const stats = await fs.stat(filePath);
        archiveFiles.push({
          name: file,
          sizeBytes: stats.size,
          sizeHuman: _formatBytesSafe(stats.size),
          created: stats.birthtime.toISOString()
        });
      }
    } catch (error) {
      console.warn('Failed to list archive files:', error.message);
    }

    res.json({
      exists: true,
      dataDir: ANALYTICS_DATA_DIR,
      files: {
        events: { path: EVENTS_FILE, sizeBytes: eventsSize, sizeHuman: _formatBytesSafe(eventsSize), count: eventsCount },
        aggregates: { path: AGGREGATES_FILE, sizeBytes: aggregatesSize, sizeHuman: _formatBytesSafe(aggregatesSize), keys: aggregatesKeys },
        sessions: { path: SESSIONS_FILE, sizeBytes: sessionsSize, sizeHuman: _formatBytesSafe(sessionsSize), sessions: sessionsCount }
      },
      archives: archiveFiles,
      total: { sizeBytes: totalSize, sizeHuman: _formatBytesSafe(totalSize) },
      disk: diskInfo,
      recommendations
    });

  } catch (error) {
    console.error('Analytics storage info error:', error);
    res.status(500).json({ error: 'Internal server error while retrieving storage info' });
  }
});

// Manual rotation endpoint
router.post('/analytics/rotate', async (req, res) => {
  try {
    const rotated = await rotateEventsFile(true); // Force manual rotation
    res.json({ 
      success: true, 
      rotated,
      message: rotated ? 'Events file rotated successfully' : 'Rotation failed - check logs'
    });
  } catch (error) {
    console.error('Manual rotation error:', error);
    res.status(500).json({ error: 'Failed to rotate events file' });
  }
});

// Download archive file
router.get('/analytics/archives/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    if (!filename.startsWith('events-archive-') || !filename.endsWith('.json.gz')) {
      return res.status(400).json({ error: 'Invalid archive filename' });
    }
    
    const filePath = path.join(ANALYTICS_DATA_DIR, filename);
    const stats = await fs.stat(filePath);
    
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/gzip');
    res.setHeader('Content-Length', stats.size);
    
    const fileStream = require('fs').createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Archive download error:', error);
    res.status(404).json({ error: 'Archive file not found' });
  }
});

// Delete archive file
router.delete('/analytics/archives/:filename', async (req, res) => {
  try {
    const { filename } = req.params;
    if (!filename.startsWith('events-archive-') || !filename.endsWith('.json.gz')) {
      return res.status(400).json({ error: 'Invalid archive filename' });
    }
    
    const filePath = path.join(ANALYTICS_DATA_DIR, filename);
    await fs.unlink(filePath);
    
    console.log(`[CRITICAL] Archive file deleted: ${filename}`);
    res.json({ 
      success: true, 
      message: `Archive ${filename} deleted successfully` 
    });
  } catch (error) {
    console.error('Archive delete error:', error);
    if (error.code === 'ENOENT') {
      res.status(404).json({ error: 'Archive file not found' });
    } else {
      res.status(500).json({ error: 'Failed to delete archive file' });
    }
  }
});

/**
 * Export endpoints for raw JSON files
 * - /analytics/export/events
 * - /analytics/export/aggregates
 * - /analytics/export/sessions
 * - /analytics/export/config
 * Optional query param `download=true` will set Content-Disposition to trigger file download
 */
// Small helper for timestamped filenames
const filenameTimestamp = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

// Helper: get file size in bytes (returns 0 if file missing)
async function getFileSize(filePath) {
  try {
    const st = await fs.stat(filePath);
    return st.size || 0;
  } catch (err) {
    return 0;
  }
}

// Helper: get item count for JSON file. If file contains array, return length;
// if object, return number of keys. Returns 0 on error.
async function getFileCount(filePath, defaultValue) {
  try {
    const data = await readJsonFile(filePath, defaultValue);
    if (Array.isArray(data)) return data.length;
    if (data && typeof data === 'object') return Object.keys(data).length;
    return 0;
  } catch (err) {
    return 0;
  }
}

// Human-readable byte formatter
function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '0 B';
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * @swagger
 * /analytics/export/events:
 *   get:
 *     summary: Export events JSON
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: download
 *         schema:
 *           type: boolean
 *         description: If true, returns as attachment with timestamped filename
 *     responses:
 *       200:
 *         description: Events JSON array
 */
router.get('/analytics/export/events', async (req, res) => {
  try {
    const data = await readJsonFile(EVENTS_FILE, []);
    if (String(req.query.download) === 'true') {
      const ts = filenameTimestamp();
      res.setHeader('Content-Disposition', `attachment; filename="events-${ts}.json"`);
    }
    res.json(data);
  } catch (err) {
    console.error('Export events error:', err);
    res.status(500).json({ error: 'Failed to read events file' });
  }
});

/**
 * @swagger
 * /analytics/export/aggregates:
 *   get:
 *     summary: Export aggregates JSON
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: download
 *         schema:
 *           type: boolean
 *         description: If true, returns as attachment with timestamped filename
 *     responses:
 *       200:
 *         description: Aggregates JSON
 */
router.get('/analytics/export/aggregates', async (req, res) => {
  try {
    const data = await readJsonFile(AGGREGATES_FILE, {});
    if (String(req.query.download) === 'true') {
      const ts = filenameTimestamp();
      res.setHeader('Content-Disposition', `attachment; filename="aggregates-${ts}.json"`);
    }
    res.json(data);
  } catch (err) {
    console.error('Export aggregates error:', err);
    res.status(500).json({ error: 'Failed to read aggregates file' });
  }
});

/**
 * @swagger
 * /analytics/export/sessions:
 *   get:
 *     summary: Export sessions JSON
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: download
 *         schema:
 *           type: boolean
 *         description: If true, returns as attachment with timestamped filename
 *     responses:
 *       200:
 *         description: Sessions JSON
 */
router.get('/analytics/export/sessions', async (req, res) => {
  try {
    const data = await readJsonFile(SESSIONS_FILE, {});
    if (String(req.query.download) === 'true') {
      const ts = filenameTimestamp();
      res.setHeader('Content-Disposition', `attachment; filename="sessions-${ts}.json"`);
    }
    res.json(data);
  } catch (err) {
    console.error('Export sessions error:', err);
    res.status(500).json({ error: 'Failed to read sessions file' });
  }
});

/**
 * @swagger
 * /analytics/export/config:
 *   get:
 *     summary: Export analytics config JSON
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: download
 *         schema:
 *           type: boolean
 *         description: If true, returns as attachment with timestamped filename
 *     responses:
 *       200:
 *         description: Config JSON
 */
router.get('/analytics/export/config', async (req, res) => {
  try {
    const data = await readJsonFile(CONFIG_FILE, DEFAULT_CONFIG);
    if (String(req.query.download) === 'true') {
      const ts = filenameTimestamp();
      res.setHeader('Content-Disposition', `attachment; filename="config-${ts}.json"`);
    }
    res.json(data);
  } catch (err) {
    console.error('Export config error:', err);
    res.status(500).json({ error: 'Failed to read config file' });
  }
});


/**
 * @swagger
 * /analytics/summary:
 *   get:
 *     summary: Get summary data for analytics UI (reads aggregates.json)
 *     tags: [Analytics]
 *     responses:
 *       200:
 *         description: Summary JSON built from aggregates.json
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 meta:
 *                   type: object
 *                   properties:
 *                     title:
 *                       type: string
 *                     timestamp:
 *                       type: string
 *                     source:
 *                       type: string
 *                 summary:
 *                   type: object
 *                   properties:
 *                     total_events:
 *                       type: integer
 *                     total_page_views:
 *                       type: integer
 *                     total_clicks:
 *                       type: integer
 *                     total_logins:
 *                       type: integer
 *                     unique_ips:
 *                       type: integer
 *                     unique_sessions:
 *                       type: integer
 *                 mfe_page_statistics:
 *                   type: object
 *                   properties:
 *                     mfe:
 *                       type: object
 *                       additionalProperties:
 *                         type: integer
 *                 popular_pages:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       url:
 *                         type: string
 *                       views:
 *                         type: integer
 *                       mfe:
 *                         type: string
 */
router.get('/analytics/summary', async (req, res) => {
  try {
    const aggregates = await readJsonFile(AGGREGATES_FILE, {});

    const meta = {
      title: 'Events Data for ECP Portal',
      timestamp: new Date().toISOString(),
      source: 'aggregates.json'
    };

    const total_page_views = Number(aggregates.page_views_count || 0);
    const total_clicks = Number(aggregates.clicks || 0);
    const total_interactions = Number(aggregates.interactions || 0) + Number(aggregates.clicks || 0);
    const total_logins = Number(aggregates.login_stats?.success_count + aggregates.login_stats?.failure_count || 0);
    const unique_ips = Number(aggregates.unique_ips || aggregates.uniqueIPs || 0);
    const unique_sessions = Number(aggregates.unique_sessions || 0);

    // Estimate total events as sum of the main counters available in aggregates
    const total_events = total_page_views + total_clicks + total_interactions + total_logins;

    // Build MFE statistics (sum page_views + interactions where available)
    const mfes = ['portal', 'compute', 'storage', 'network', 'identity'];
    const mfeStats = {};
    let allCount = 0;
    mfes.forEach(mfe => {
      const mfeEntry = aggregates.mfe_usage?.[mfe] || {};
      const pv = Number(mfeEntry.page_views || 0);
      const inter = Number(mfeEntry.interactions || 0);
      const count = pv + inter;
      mfeStats[mfe] = count;
      allCount += count;
    });
    mfeStats['all'] = allCount;

    // Build popular pages list from mfe_usage popular_pages
    const popular = [];
    if (aggregates.mfe_usage && typeof aggregates.mfe_usage === 'object') {
      Object.keys(aggregates.mfe_usage).forEach(mfe => {
        const popular_pages = aggregates.mfe_usage[mfe].popular_pages || {};
        Object.entries(popular_pages).forEach(([url, views]) => {
          popular.push({ url, views: Number(views || 0), mfe });
        });
      });
    }
    // Fallback: if aggregates.page_views exists but mfe mapping not present, include those
    if ((!popular || popular.length === 0) && aggregates.page_views) {
      Object.entries(aggregates.page_views).forEach(([url, views]) => {
        popular.push({ url, views: Number(views || 0), mfe: 'portal' });
      });
    }

    // Sort popular pages by views desc
    popular.sort((a, b) => b.views - a.views);

    const response = {
      meta,
      summary: {
        total_events,
        total_page_views,
        total_clicks,
        total_interactions,
        total_logins,
        unique_ips,
        unique_sessions,
        // expose login breakdown when available
        login_success: aggregates.login_stats?.success_count || 0,
        login_failures: aggregates.login_stats?.failure_count || 0
      },
      mfe_page_statistics: { mfe: mfeStats },
      popular_pages: popular,
      // include raw login_stats for richer UIs
      login_stats: aggregates.login_stats || {}
    };

    res.json(response);
  } catch (err) {
    console.error('Summary endpoint error:', err);
    res.status(500).json({ error: 'Failed to build analytics summary' });
  }
});

/**
 * @swagger
 * /analytics/charts/timeline:
 *   get:
 *     summary: Get timeline chart data for events by date
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-01-24"
 *         description: Date in YYYY-MM-DD format (defaults to current date if not provided)
 *     responses:
 *       200:
 *         description: Timeline chart data with events for the specified date
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 eventsData:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       event_id:
 *                         type: integer
 *                       event_type:
 *                         type: string
 *                       timestamp:
 *                         type: integer
 *                         description: Unix timestamp in seconds
 *       400:
 *         description: Invalid date format
 *       500:
 *         description: Server error
 */
router.get('/analytics/charts/timeline', async (req, res) => {
  try {
    // Use current date if no date provided
    const dateParam = req.query.date || new Date().toISOString().split('T')[0];
    
    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      return res.status(400).json({ 
        error: 'Valid date parameter required in YYYY-MM-DD format' 
      });
    }

    // Read events.json file
    const events = await readJsonFile(EVENTS_FILE, []);
    
    // Compute UTC day start/end for the given date (YYYY-MM-DD)
    // This makes the endpoint deterministic regardless of server local timezone.
    const pad = (n) => String(n).padStart(2, '0');
    let rangeStart = Math.floor(new Date(`${dateParam}T00:00:00.000Z`).getTime() / 1000);
    let rangeEnd = Math.floor(new Date(`${dateParam}T23:59:59.999Z`).getTime() / 1000);

    // Filter events for the specified range
    const dayEvents = events.filter(event => {
      let eventTime = event.timestamp || 0;

      // Convert from milliseconds to seconds if needed
      if (eventTime > 1000000000000) {
        eventTime = Math.floor(eventTime / 1000);
      }

      return eventTime >= rangeStart && eventTime <= rangeEnd;
    });

    // Format response to match the required structure
    const eventsData = dayEvents.map((event, index) => {
      let timestamp = event.timestamp || 0;
      
      // Convert from milliseconds to seconds if needed
      if (timestamp > 1000000000000) {
        timestamp = Math.floor(timestamp / 1000);
      }
      
      return {
        event_id: event.event_id || event.id || index + 1,
        event_type: event.event_type || event.type || 'unknown',
        timestamp: timestamp
      };
    });

    res.json({ eventsData });
  } catch (err) {
    console.error('Timeline endpoint error:', err);
    res.status(500).json({ error: 'Failed to fetch timeline data' });
  }
});

/**
 * @swagger
 * /analytics/detailed/events:
 *   post:
 *     summary: Get filtered, paginated, and sorted events
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               page:
 *                 type: integer
 *                 default: 1
 *               pageSize:
 *                 type: integer
 *                 enum: [10, 20, 50]
 *                 default: 10
 *               sortBy:
 *                 type: string
 *                 default: timestamp
 *               sortOrder:
 *                 type: string
 *                 enum: [asc, desc]
 *                 default: desc
 *               id:
 *                 type: string
 *               mfe:
 *                 type: string
 *               type:
 *                 type: string
 *               session_id:
 *                 type: string
 *               client_ip:
 *                 type: string
 *               datetime_from:
 *                 type: string
 *                 format: date-time
 *               datetime_to:
 *                 type: string
 *                 format: date-time
 *     x-codeSamples:
 *       - lang: JSON
 *         label: Example Request
 *         source: |
 *           {
 *             "page": 1,
 *             "pageSize": 20,
 *             "sortBy": "timestamp",
 *             "sortOrder": "desc",
 *             "id": "12345",
 *             "mfe": "portal",
 *             "type": "page_view",
 *             "session_id": "abcdefg123",
 *             "client_ip": "192.168.1.1",
 *             "datetime_from": "2024-01-01T00:00:00.000Z",
 *             "datetime_to": "2024-01-31T23:59:59.999Z"
 *           }
 *     responses:
 *       200:
 *         description: Paginated, filtered events
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalRecords:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 pageSize:
 *                   type: integer
 *                 events:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       event_id:
 *                         type: string
 *                       session_id:
 *                         type: string
 *                       mfe:
 *                         type: string
 *                       type:
 *                         type: string
 *                       timestamp:
 *                         type: integer
 *                       loadtime:
 *                         type: number
 *                       pagetitle:
 *                         type: string
 *                       path:
 *                         type: string
 *                       clientIp:
 *                         type: string
 */
router.post('/analytics/detailed/events', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      sortBy = 'timestamp',
      sortOrder = 'desc',
      id,
      mfe,
      type,
      session_id,
      client_ip,
      datetime_from,
      datetime_to,
      combineInteractionEvents
    } = req.body || {};

    const allowedPageSizes = [10, 20, 50];
    const finalPageSize = allowedPageSizes.includes(Number(pageSize)) ? Number(pageSize) : 10;
    const finalPage = Math.max(1, Number(page) || 1);

    // Read all events
    const events = await readJsonFile(EVENTS_FILE, []);

    // Use fixed field names as present in events.json
    const getFieldValue = (ev, key) => {
      if (!ev || !key) return undefined;
      switch (key) {
        case 'session_id':
        case 'sessionId':
          return ev.sessionId;
        case 'client_ip':
        case 'clientIp':
          return ev.clientIP;
        case 'event_id':
        case 'id':
          return ev.id;
        case 'loadtime':
        case 'loadTime':
          return ev.loadTime;
        case 'pagetitle':
        case 'pageTitle':
          return ev.pageTitle;
        case 'username':
          return ev.metadata && typeof ev.metadata.username !== 'undefined' ? ev.metadata.username : undefined;
        case 'user_id':
        case 'userId':
          return ev.userId;
        case 'action':
          return ev.action || ev.metadata?.action || ev.metadata?.button_name || ev.metadata?.event || undefined;
        case 'label':
          return ev.label || ev.metadata?.label || undefined;
        case 'timestamp':
          return Number(ev.timestamp) || 0;
        default:
          return ev[key];
      }
    };

    // Filtering - normalize incoming query values for robust comparisons
    const combine = typeof combineInteractionEvents === 'boolean' ? combineInteractionEvents : true
    const qId = id ? String(id).trim() : null
    let qMfe = mfe ? String(mfe).trim().toLowerCase() : null
    let qType = type ? String(type).trim().toLowerCase() : null
    // treat explicit 'all' (any case) as no filter
    if (qMfe === 'all') qMfe = null
    if (qType === 'all') qType = null
    const qSession = session_id ? String(session_id).trim().toLowerCase() : null
    const qClient = client_ip ? String(client_ip).trim().toLowerCase() : null
    const qUser = req.body.user_id ? String(req.body.user_id).trim().toLowerCase() : null

    let filtered = events.filter(event => {
      // If `id` is provided, require exact ID match (as part of AND semantics).
      if (qId) {
        const evId = String(getFieldValue(event, 'id') || '').trim()
        if (evId !== qId) return false
      }

      // MFE: compare case-insensitively
      if (qMfe) {
        const evMfe = String(event.mfe || '').trim().toLowerCase()
        if (evMfe !== qMfe) return false
      }

      // Type: support combining click/interaction when requested
      if (qType) {
        const t = qType
        const evType = String(event.type || '').trim().toLowerCase()
        if (t === 'click' || t === 'interaction') {
          if (combine) {
            if (!(evType === 'click' || evType === 'interaction')) return false
          } else {
            if (evType !== t) return false
          }
        } else {
          if (evType !== t) return false
        }
      }

      // Session ID: case-insensitive exact match
      if (qSession) {
        const evSession = String(getFieldValue(event, 'sessionId') || '').trim().toLowerCase()
        if (evSession !== qSession) return false
      }
      // User ID: case-insensitive exact match
      if (qUser) {
        const evUser = String(getFieldValue(event, 'userId') || '').trim().toLowerCase()
        if (evUser !== qUser) return false
      }

      // Client IP: allow partial match (e.g., user supplies '::1')
      if (qClient) {
        const evClient = String(getFieldValue(event, 'clientIp') || '').trim().toLowerCase()
        if (!evClient.includes(qClient)) return false
      }

      // Datetime range checks: accept ISO strings, date-only (YYYY-MM-DD), or timestamps
      const toMilliseconds = (v) => {
        if (v === null || typeof v === 'undefined') return null;
        // If already a number, assume milliseconds (but handle seconds-sized values)
        if (typeof v === 'number') {
          return v < 10000000000 ? v * 1000 : v;
        }
        // Trim strings
        const s = String(v).trim();
        // YYYY-MM-DD -> interpret as start of day in UTC when used as "from",
        // and end of day in UTC when used as "to" (handled by callers below).
        if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
          return new Date(s + 'T00:00:00.000Z').getTime();
        }
        // Numeric string (epoch seconds or ms)
        const n = Number(s);
        if (!Number.isNaN(n)) {
          return n < 10000000000 ? n * 1000 : n;
        }
        // Fallback to Date parse
        return new Date(s).getTime();
      };

      if (datetime_from) {
        let fromTs = toMilliseconds(datetime_from);
        // If user supplied a date-only string like YYYY-MM-DD we interpreted as start-of-day above
        if (String(datetime_from).trim().match(/^\d{4}-\d{2}-\d{2}$/)) {
          // ensure start-of-day (already the case)
          fromTs = new Date(String(datetime_from).trim() + 'T00:00:00.000Z').getTime();
        }
        if (!event.timestamp || Number(event.timestamp) < fromTs) return false;
      }
      if (datetime_to) {
        let toTs = toMilliseconds(datetime_to);
        // If the user provided YYYY-MM-DD treat it as end of that day (inclusive)
        if (String(datetime_to).trim().match(/^\d{4}-\d{2}-\d{2}$/)) {
          toTs = new Date(String(datetime_to).trim() + 'T23:59:59.999Z').getTime();
        }
        if (!event.timestamp || Number(event.timestamp) > toTs) return false;
      }

      return true;
    });

    // Sorting using canonical fields. Normalize keys like 'loadtime' -> 'loadTime' so
    // numeric comparisons work regardless of casing used by clients.
    const numericKeys = new Set(['timestamp', 'loadTime']);
    let key = sortBy || 'timestamp';
    if (typeof key === 'string' && key.toLowerCase() === 'loadtime') key = 'loadTime';

    filtered.sort((a, b) => {
      const aVal = getFieldValue(a, key);
      const bVal = getFieldValue(b, key);
      if (numericKeys.has(key)) {
        const aNum = Number(aVal || 0);
        const bNum = Number(bVal || 0);
        return sortOrder === 'asc' ? aNum - bNum : bNum - aNum;
      }
      // default string compare
      const aStr = aVal == null ? '' : String(aVal);
      const bStr = bVal == null ? '' : String(bVal);
      if (sortOrder === 'asc') return aStr.localeCompare(bStr);
      return bStr.localeCompare(aStr);
    });

    // Pagination
    const totalRecords = filtered.length;
    const startIdx = (finalPage - 1) * finalPageSize;
    const paged = filtered.slice(startIdx, startIdx + finalPageSize);

    // Output fields (use canonical names from events.json)
    const eventsOut = paged.map(event => ({
      event_id: event.id || '',
      session_id: event.sessionId || '',
      mfe: event.mfe || '',
      type: event.type || '',
      timestamp: event.timestamp || '',
      loadtime: typeof event.loadTime !== 'undefined' ? event.loadTime : null,
      pagetitle: event.pageTitle || '',
      path: event.path || '',
      clientIp: event.clientIP || '',
      userId: event.userId || null,
      // Expose interaction-specific fields for UI convenience
      action: event.action || event.metadata?.action || null,
      label: event.label || event.metadata?.label || null,
      username: event.metadata?.username || null,
      // For login events include a normalized login status (true/false/null)
      login_status: typeof event.metadata?.success === 'boolean' ? event.metadata.success : (event.metadata && 'success' in event.metadata ? Boolean(event.metadata.success) : null)
    }));

    const totalPages = Math.ceil(totalRecords / finalPageSize) || 1;
    res.json({
      metadata: {
        page: finalPage,
        pageSize: finalPageSize,
        totalRecords,
        totalPages,
        returnedCount: eventsOut.length
      },
      events: eventsOut
    });
  } catch (err) {
    console.error('Error in /analytics/events:', err);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

/**
 * @swagger
 * /analytics/daily-stats:
 *   get:
 *     summary: Get daily aggregated event stats for the last X days
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 7
 *         description: Number of days to include (e.g. 7, 15, 30)
 *     responses:
 *       200:
 *         description: Daily stats object keyed by date (descending)
 */
/**
 * New endpoint: /analytics/daily-stats
 * Returns date-wise aggregated event counts for the last `days` days (default 7).
 * Query: ?days=7
 */
router.get('/analytics/daily-stats', async (req, res) => {
  try {
    const days = Number(req.query.days) || 7;
    // Ensure reasonable bounds
    const safeDays = Math.min(Math.max(parseInt(days, 10) || 7, 1), 365);

    const events = await readJsonFile(EVENTS_FILE, []);

    // Build date keys for the last `safeDays` days (including today)
    // Use UTC-based day boundaries anchored to the later of server time or latest event timestamp
    // so that pre-loaded future-dated events are included in the window.
    const eventToMs = v => {
      if (v === null || typeof v === 'undefined') return null;
      if (typeof v === 'number') return v < 1000000000000 ? v * 1000 : v;
      const n = Number(v);
      if (!Number.isNaN(n)) return n < 1000000000000 ? n * 1000 : n;
      const parsed = new Date(String(v)).getTime();
      return Number.isNaN(parsed) ? null : parsed;
    };

    const maxEventMs = events.reduce((acc, e) => {
      const t = eventToMs(e.timestamp) || 0;
      return t > acc ? t : acc;
    }, 0);

    const referenceMs = Math.max(Date.now(), maxEventMs || 0);
    const ref = new Date(referenceMs);
    const endDate = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), 23, 59, 59, 999));
    const startDate = new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate(), 0, 0, 0, 0));
    startDate.setUTCDate(startDate.getUTCDate() - (safeDays - 1));

    // Initialize map with zeroed stats for each date in range
    const dateMap = {};
    for (let i = 0; i < safeDays; i++) {
      const d = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      dateMap[dateStr] = {
        total_events: 0,
        page_views: 0,
        interactions: 0, // clicks + interaction
        logins: 0
      };
    }

    // Helper: normalize various timestamp formats into milliseconds
    const _toMs = (v) => {
      if (v === null || typeof v === 'undefined') return null;
      if (typeof v === 'number') return v < 1000000000000 ? v * 1000 : v; // seconds -> ms
      const n = Number(v);
      if (!Number.isNaN(n)) return n < 1000000000000 ? n * 1000 : n;
      const parsed = new Date(String(v)).getTime();
      return Number.isNaN(parsed) ? null : parsed;
    };

    // Filter events within range and aggregate (use normalized ms timestamps)
    const filtered = events.filter(evt => {
      const tms = _toMs(evt.timestamp);
      if (tms === null) return false;
      const t = new Date(tms);
      return t >= startDate && t <= endDate;
    });

    filtered.forEach(evt => {
      const tms = _toMs(evt.timestamp);
      if (tms === null) return;
      const dateStr = new Date(tms).toISOString().split('T')[0];
      if (!dateMap[dateStr]) return; // ignore events outside computed range

      switch (evt.type) {
        case 'page_view':
          dateMap[dateStr].page_views++;
          break;
        case 'click':
        case 'interaction':
          dateMap[dateStr].interactions++;
          break;
        case 'login':
          dateMap[dateStr].logins++;
          break;
        default:
          // other event types are currently ignored for these metrics
          break;
      }
    });

    // Compute total_events as sum of page_views + interactions + logins
    Object.keys(dateMap).forEach(k => {
      const d = dateMap[k];
      d.total_events = (d.page_views || 0) + (d.interactions || 0) + (d.logins || 0);
    });

    // Build descending-sorted object
    const sortedDates = Object.keys(dateMap).sort((a, b) => (a < b ? 1 : -1));
    const daily_stats = {};
    sortedDates.forEach(dateKey => {
      daily_stats[dateKey] = dateMap[dateKey];
    });

    res.json({
      days: safeDays,
      daily_stats
    });
  } catch (error) {
    console.error('daily-stats endpoint error:', error);
    res.status(500).json({ error: 'Internal server error while computing daily stats' });
  }
});

/**
 * @swagger
 * /analytics/daily-stats/download:
 *   get:
 *     summary: Download CSV of all events for a specific date
 *     tags: [Analytics]
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *         required: true
 *         description: Date in YYYY-MM-DD format for which to download events
 *     responses:
 *       200:
 *         description: CSV file download
 */
router.get('/analytics/daily-stats/download', async (req, res) => {
  try {
    const date = req.query.date
    if (!date || typeof date !== 'string') {
      return res.status(400).json({ error: 'Missing required `date` query parameter (YYYY-MM-DD)' })
    }

    const events = await readJsonFile(EVENTS_FILE, [])
    // Filter events that fall on the requested date
    const filtered = events.filter(e => {
      try {
        const d = new Date(e.timestamp).toISOString().split('T')[0]
        return d === date
      } catch {
        return false
      }
    })

    // CSV headers
    const headers = ['id','timestamp','sessionId','userId','type','path','mfe','clientIP','loadTime','metadata']

    const escapeCsv = (v) => {
      if (v === null || typeof v === 'undefined') return ''
      const s = typeof v === 'string' ? v : (typeof v === 'object' ? JSON.stringify(v) : String(v))
      return '"' + s.replace(/"/g, '""') + '"'
    }

    const rows = filtered.map(evt => headers.map(h => escapeCsv(evt[h] ?? evt[h === 'clientIP' ? 'clientIP' : h] ?? (evt.metadata && h === 'metadata' ? evt.metadata : ''))).join(','))

    const csv = [headers.join(','), ...rows].join('\n')

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="daily-events-${date}.csv"`)
    res.send(csv)
  } catch (error) {
    console.error('daily-stats download error:', error)
    res.status(500).json({ error: 'Internal server error while generating CSV' })
  }
})

/**
 * Upload/replace analytics data files (developer convenience)
 * POST body must be JSON content to write into the target file.
 * Examples:
 *  - POST /analytics/upload/events    -> body: [ ...events array... ]
 *  - POST /analytics/upload/aggregates -> body: { ...aggregates object... }
 *  - POST /analytics/upload/sessions  -> body: { sessions: [...], unique_ips: [...] }
 */
/**
 * @swagger
 * /analytics/upload/events:
 *   post:
 *     summary: Replace the server's events.json with uploaded content (dev only)
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *     responses:
 *       200:
 *         description: events.json replaced successfully
 *       400:
 *         description: Invalid payload (expected JSON array)
 *       500:
 *         description: Server error while writing file
 */
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.post('/analytics/upload/events', upload.single('file'), async (req, res) => {
  try {
      if (!req.file || !req.file.buffer) return res.status(400).json({ error: 'No file uploaded' });
    // Write the uploaded file buffer to the canonical events file
    await fs.writeFile(EVENTS_FILE, req.file.buffer);
    return res.json({ ok: true, message: 'events.json replaced' });
  } catch (err) {
    console.error('Upload events error:', err);
    return res.status(500).json({ error: 'Failed to replace events file' });
  }
});

/**
 * @swagger
 * /analytics/upload/aggregates:
 *   post:
 *     summary: Replace the server's aggregates.json with uploaded content (dev only)
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: aggregates.json replaced successfully
 *       400:
 *         description: Invalid payload (expected JSON object)
 *       500:
 *         description: Server error while writing file
 */
router.post('/analytics/upload/aggregates', upload.single('file'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) return res.status(400).json({ error: 'No file uploaded' });
    await fs.writeFile(AGGREGATES_FILE, req.file.buffer);
    return res.json({ ok: true, message: 'aggregates.json replaced' });
  } catch (err) {
    console.error('Upload aggregates error:', err);
    return res.status(500).json({ error: 'Failed to replace aggregates file' });
  }
});

/**
 * @swagger
 * /analytics/upload/sessions:
 *   post:
 *     summary: Replace the server's sessions.json with uploaded content (dev only)
 *     tags: [Analytics]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sessions:
 *                 type: array
 *                 items:
 *                   type: object
 *               unique_ips:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: sessions.json replaced successfully
 *       400:
 *         description: Invalid payload (expected JSON object)
 *       500:
 *         description: Server error while writing file
 */
router.post('/analytics/upload/sessions', upload.single('file'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) return res.status(400).json({ error: 'No file uploaded' });
    await fs.writeFile(SESSIONS_FILE, req.file.buffer);
    return res.json({ ok: true, message: 'sessions.json replaced' });
  } catch (err) {
    console.error('Upload sessions error:', err);
    return res.status(500).json({ error: 'Failed to replace sessions file' });
  }
});

module.exports = router;