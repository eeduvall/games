# Games Collection with Analytics

A collection of classic browser games with a built-in analytics backend to track user behavior and game statistics.

## Games Included

- 🐍 **Snake** - Classic snake game
- 👾 **Space Invaders** - Defend Earth from alien invaders

## Features

### Analytics Backend
- RESTful API for collecting user analytics
- Track game sessions, scores, and user actions
- Real-time statistics and dashboard
- Persistent data storage
- Batch event processing for performance

### Analytics Dashboard
- View overall statistics (sessions, events, scores)
- Game-specific metrics (high scores, average scores, play time)
- Recent events timeline
- Auto-refreshing data

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/eeduvall/games.git
cd games
```

2. Install dependencies:
```bash
npm install
```

3. Start the analytics server:
```bash
npm start
```

The server will start on `http://localhost:3000`

### Usage

1. **Play Games**: Open `http://localhost:3000/index.html` in your browser
2. **View Analytics**: Open `http://localhost:3000/analytics-dashboard.html`

## API Documentation

### Endpoints

#### POST /api/analytics/event
Track a single analytics event.

**Request Body:**
```json
{
  "eventType": "game_start",
  "sessionId": "session_123",
  "game": "snake",
  "score": 100
}
```

**Response:**
```json
{
  "success": true,
  "eventId": "evt_1234567890_abc123"
}
```

#### POST /api/analytics/batch
Track multiple events at once.

**Request Body:**
```json
{
  "events": [
    {
      "eventType": "game_start",
      "sessionId": "session_123",
      "game": "snake"
    },
    {
      "eventType": "score_update",
      "sessionId": "session_123",
      "game": "snake",
      "score": 50
    }
  ]
}
```

#### GET /api/analytics/stats
Get overall statistics.

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalSessions": 42,
    "totalEvents": 256,
    "gameStats": {
      "snake": {
        "sessions": 20,
        "highScore": 150,
        "averageScore": 75
      }
    }
  }
}
```

#### GET /api/analytics/events
Get events with optional filtering.

**Query Parameters:**
- `game` - Filter by game name
- `eventType` - Filter by event type
- `sessionId` - Filter by session ID
- `limit` - Number of results (default: 100)
- `offset` - Pagination offset (default: 0)

#### GET /api/analytics/sessions
Get session information.

**Query Parameters:**
- `limit` - Number of results (default: 50)
- `offset` - Pagination offset (default: 0)

#### GET /api/analytics/dashboard
Get dashboard data with recent activity.

#### GET /api/health
Health check endpoint.

## Event Types

The analytics system supports the following event types:

- `page_view` - User visits a page
- `game_start` - Game begins
- `game_end` - Game ends (includes final score)
- `score_update` - Score changes during gameplay
- `level_complete` - Level or wave completed
- `user_action` - Custom user action
- `error` - Error occurred

## Client Library

The `analytics.js` library provides an easy way to integrate analytics into your games:

```javascript
// Initialize analytics
const analytics = new GameAnalytics({
  apiUrl: 'http://localhost:3000/api/analytics',
  game: 'snake',
  batchSize: 10,
  flushInterval: 5000
});

// Track game start
analytics.trackGameStart({ difficulty: 'normal' });

// Track score
analytics.trackScore(100);

// Track game end
analytics.trackGameEnd(150, { duration: 60000 });

// Track custom event
analytics.track('power_up_collected', { type: 'speed_boost' });
```

## Data Storage

Analytics data is stored in two ways:
1. **In-memory** - For fast access during runtime
2. **File-based** - Persisted to `analytics-data.json` every 30 seconds and on server shutdown

## Testing

Run the test suite:

```bash
# Start the server in one terminal
npm start

# Run tests in another terminal
npm test
```

## Development

### Project Structure
```
.
├── server.js                 # Express server with analytics API
├── analytics.js              # Client-side analytics library
├── analytics-dashboard.html  # Analytics dashboard UI
├── index.html               # Games menu
├── snake.html               # Snake game
├── space-invaders.html      # Space Invaders game
├── test/
│   └── analytics.test.js    # API tests
└── package.json             # Dependencies and scripts
```

### Adding Analytics to a New Game

1. Include the analytics library:
```html
<script src="analytics.js"></script>
```

2. Initialize analytics:
```javascript
const analytics = new GameAnalytics({
  game: 'your-game-name'
});
```

3. Track events at key points:
```javascript
// When game starts
analytics.trackGameStart();

// When score changes
analytics.trackScore(currentScore);

// When game ends
analytics.trackGameEnd(finalScore);
```

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
