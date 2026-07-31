const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('.')); // Serve static HTML files

// In-memory storage for analytics
let analyticsData = {
  events: [],
  sessions: {},
  stats: {
    totalSessions: 0,
    totalEvents: 0,
    gameStats: {}
  }
};

// Data persistence file
const DATA_FILE = path.join(__dirname, 'analytics-data.json');

// Load existing data on startup
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      analyticsData = JSON.parse(data);
      console.log('Loaded existing analytics data');
    }
  } catch (error) {
    console.error('Error loading analytics data:', error);
  }
}

// Save data periodically
function saveData() {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(analyticsData, null, 2));
  } catch (error) {
    console.error('Error saving analytics data:', error);
  }
}

// Auto-save every 30 seconds
setInterval(saveData, 30000);

// Save on process exit
process.on('SIGINT', () => {
  saveData();
  process.exit();
});

process.on('SIGTERM', () => {
  saveData();
  process.exit();
});

// Helper function to update stats
function updateStats(event) {
  analyticsData.stats.totalEvents++;
  
  const game = event.game || 'unknown';
  if (!analyticsData.stats.gameStats[game]) {
    analyticsData.stats.gameStats[game] = {
      sessions: 0,
      events: 0,
      totalScore: 0,
      highScore: 0,
      averageScore: 0,
      totalPlayTime: 0,
      completions: 0
    };
  }
  
  const gameStats = analyticsData.stats.gameStats[game];
  gameStats.events++;
  
  if (event.eventType === 'game_start') {
    gameStats.sessions++;
  }
  
  if (event.eventType === 'game_end' && event.score !== undefined) {
    gameStats.totalScore += event.score;
    gameStats.highScore = Math.max(gameStats.highScore, event.score);
    gameStats.averageScore = gameStats.totalScore / gameStats.sessions;
    gameStats.completions++;
  }
  
  if (event.duration !== undefined) {
    gameStats.totalPlayTime += event.duration;
  }
}

// API Routes

// POST /api/analytics/event - Track an analytics event
app.post('/api/analytics/event', (req, res) => {
  try {
    const event = {
      ...req.body,
      timestamp: new Date().toISOString(),
      id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    // Validate required fields
    if (!event.eventType || !event.sessionId) {
      return res.status(400).json({ 
        error: 'Missing required fields: eventType and sessionId' 
      });
    }
    
    analyticsData.events.push(event);
    updateStats(event);
    
    // Update session info
    if (!analyticsData.sessions[event.sessionId]) {
      analyticsData.sessions[event.sessionId] = {
        id: event.sessionId,
        startTime: event.timestamp,
        events: [],
        userAgent: req.headers['user-agent']
      };
      analyticsData.stats.totalSessions++;
    }
    
    analyticsData.sessions[event.sessionId].events.push(event.id);
    analyticsData.sessions[event.sessionId].lastActivity = event.timestamp;
    
    res.status(201).json({ 
      success: true, 
      eventId: event.id 
    });
  } catch (error) {
    console.error('Error tracking event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/analytics/batch - Track multiple events at once
app.post('/api/analytics/batch', (req, res) => {
  try {
    const { events } = req.body;
    
    if (!Array.isArray(events)) {
      return res.status(400).json({ error: 'events must be an array' });
    }
    
    const eventIds = [];
    
    events.forEach(eventData => {
      const event = {
        ...eventData,
        timestamp: eventData.timestamp || new Date().toISOString(),
        id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };
      
      if (event.eventType && event.sessionId) {
        analyticsData.events.push(event);
        updateStats(event);
        eventIds.push(event.id);
        
        if (!analyticsData.sessions[event.sessionId]) {
          analyticsData.sessions[event.sessionId] = {
            id: event.sessionId,
            startTime: event.timestamp,
            events: [],
            userAgent: req.headers['user-agent']
          };
          analyticsData.stats.totalSessions++;
        }
        
        analyticsData.sessions[event.sessionId].events.push(event.id);
        analyticsData.sessions[event.sessionId].lastActivity = event.timestamp;
      }
    });
    
    res.status(201).json({ 
      success: true, 
      eventIds,
      count: eventIds.length
    });
  } catch (error) {
    console.error('Error tracking batch events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/stats - Get overall statistics
app.get('/api/analytics/stats', (req, res) => {
  try {
    res.json({
      success: true,
      stats: analyticsData.stats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/events - Get events with optional filtering
app.get('/api/analytics/events', (req, res) => {
  try {
    const { game, eventType, sessionId, limit = 100, offset = 0 } = req.query;
    
    let filteredEvents = [...analyticsData.events];
    
    if (game) {
      filteredEvents = filteredEvents.filter(e => e.game === game);
    }
    
    if (eventType) {
      filteredEvents = filteredEvents.filter(e => e.eventType === eventType);
    }
    
    if (sessionId) {
      filteredEvents = filteredEvents.filter(e => e.sessionId === sessionId);
    }
    
    // Sort by timestamp descending (newest first)
    filteredEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    const total = filteredEvents.length;
    const paginatedEvents = filteredEvents.slice(
      parseInt(offset), 
      parseInt(offset) + parseInt(limit)
    );
    
    res.json({
      success: true,
      events: paginatedEvents,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/sessions - Get session information
app.get('/api/analytics/sessions', (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    const sessions = Object.values(analyticsData.sessions)
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    
    const total = sessions.length;
    const paginatedSessions = sessions.slice(
      parseInt(offset),
      parseInt(offset) + parseInt(limit)
    );
    
    res.json({
      success: true,
      sessions: paginatedSessions,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/analytics/dashboard - Get dashboard data
app.get('/api/analytics/dashboard', (req, res) => {
  try {
    const now = new Date();
    const last24h = new Date(now - 24 * 60 * 60 * 1000);
    const last7d = new Date(now - 7 * 24 * 60 * 60 * 1000);
    
    const recentEvents = analyticsData.events.filter(
      e => new Date(e.timestamp) > last24h
    );
    
    const weekEvents = analyticsData.events.filter(
      e => new Date(e.timestamp) > last7d
    );
    
    res.json({
      success: true,
      dashboard: {
        overall: analyticsData.stats,
        last24Hours: {
          events: recentEvents.length,
          sessions: new Set(recentEvents.map(e => e.sessionId)).size
        },
        last7Days: {
          events: weekEvents.length,
          sessions: new Set(weekEvents.map(e => e.sessionId)).size
        },
        recentEvents: analyticsData.events
          .slice(-10)
          .reverse()
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    eventsCount: analyticsData.events.length,
    sessionsCount: Object.keys(analyticsData.sessions).length
  });
});

// Load data on startup
loadData();

// Start server
app.listen(PORT, () => {
  console.log(`Analytics server running on port ${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api/analytics`);
});

module.exports = app;
