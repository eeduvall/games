# Quick Start Guide - Analytics Backend

Get the analytics backend up and running in 5 minutes!

## Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

This installs:
- `express` - Web server framework
- `cors` - Cross-origin resource sharing
- `body-parser` - Request body parsing

### 2. Start the Server

```bash
npm start
```

You should see:
```
Analytics server running on port 3000
API endpoints available at http://localhost:3000/api/analytics
```

### 3. Test the Server

Open a new terminal and run:
```bash
npm test
```

Or manually test with curl:
```bash
# Health check
curl http://localhost:3000/api/health

# Get statistics
curl http://localhost:3000/api/analytics/stats
```

### 4. View the Dashboard

Open your browser and navigate to:
```
http://localhost:3000/analytics-dashboard.html
```

### 5. Play Games with Analytics

Open the games menu:
```
http://localhost:3000/index.html
```

Play Snake or Space Invaders, then check the dashboard to see your analytics!

## Quick Test

Want to see it in action immediately? Run this in your browser console on any page:

```javascript
// Load the analytics library
const script = document.createElement('script');
script.src = 'http://localhost:3000/analytics.js';
document.head.appendChild(script);

// Wait a moment for it to load, then:
const analytics = new GameAnalytics({ game: 'test' });
analytics.trackGameStart();
analytics.trackScore(100);
analytics.trackGameEnd(150);

// Check the dashboard to see your events!
```

## API Quick Reference

### Track an Event
```bash
curl -X POST http://localhost:3000/api/analytics/event \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "game_start",
    "sessionId": "test_session_123",
    "game": "snake"
  }'
```

### Get Statistics
```bash
curl http://localhost:3000/api/analytics/stats
```

### Get Recent Events
```bash
curl http://localhost:3000/api/analytics/events?limit=10
```

## Integrating with Your Game

### Step 1: Include the Library

Add to your HTML file:
```html
<script src="analytics.js"></script>
```

### Step 2: Initialize

Add to your JavaScript:
```javascript
const analytics = new GameAnalytics({
  game: 'your-game-name'
});
```

### Step 3: Track Events

```javascript
// When game starts
analytics.trackGameStart();

// When score changes
analytics.trackScore(currentScore);

// When game ends
analytics.trackGameEnd(finalScore);

// Custom events
analytics.track('level_complete', { level: 5 });
```

That's it! Your game is now tracking analytics.

## Troubleshooting

### Server won't start
- Check if port 3000 is already in use
- Try: `PORT=3001 npm start` to use a different port

### Dashboard shows no data
- Make sure the server is running
- Check browser console for errors
- Verify the API URL in analytics-dashboard.html matches your server

### Events not appearing
- Check browser console for network errors
- Verify CORS is enabled (it is by default)
- Make sure you're calling `analytics.flush()` or waiting for auto-flush

### Tests failing
- Ensure server is running before running tests
- Check if port 3000 is accessible
- Look at test output for specific failures

## What's Next?

1. **Integrate with existing games** - See `examples/snake-analytics-integration.js`
2. **Customize event types** - Track game-specific events
3. **Explore the API** - Check README.md for full API documentation
4. **View the dashboard** - Monitor your game statistics in real-time

## Production Deployment

For production use, consider:
- Using a real database (PostgreSQL, MongoDB)
- Adding authentication to API endpoints
- Setting up HTTPS
- Implementing rate limiting
- Adding data retention policies

See README.md for more details on production deployment.

## Need Help?

- Check the full README.md for detailed documentation
- Review the wiki page "Analytics Backend Architecture"
- Look at example integrations in the `examples/` folder
- Check the test file for API usage examples

Happy tracking! 📊
