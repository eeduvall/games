/**
 * Simple test suite for analytics backend
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';
let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✓ ${message}`);
    testsPassed++;
  } else {
    console.error(`✗ ${message}`);
    testsFailed++;
  }
}

function makeRequest(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function runTests() {
  console.log('\n🧪 Running Analytics Backend Tests\n');

  try {
    // Test 1: Health check
    console.log('Test 1: Health Check');
    const health = await makeRequest('/api/health');
    assert(health.status === 200, 'Health endpoint returns 200');
    assert(health.data.status === 'ok', 'Health status is ok');

    // Test 2: Track single event
    console.log('\nTest 2: Track Single Event');
    const sessionId = `test_session_${Date.now()}`;
    const event = {
      eventType: 'game_start',
      sessionId: sessionId,
      game: 'test-game'
    };
    const trackResult = await makeRequest('/api/analytics/event', 'POST', event);
    assert(trackResult.status === 201, 'Event tracking returns 201');
    assert(trackResult.data.success === true, 'Event tracking succeeds');
    assert(trackResult.data.eventId !== undefined, 'Event ID is returned');

    // Test 3: Track batch events
    console.log('\nTest 3: Track Batch Events');
    const batchEvents = [
      { eventType: 'score_update', sessionId: sessionId, game: 'test-game', score: 100 },
      { eventType: 'score_update', sessionId: sessionId, game: 'test-game', score: 200 },
      { eventType: 'game_end', sessionId: sessionId, game: 'test-game', score: 250 }
    ];
    const batchResult = await makeRequest('/api/analytics/batch', 'POST', { events: batchEvents });
    assert(batchResult.status === 201, 'Batch tracking returns 201');
    assert(batchResult.data.count === 3, 'Batch tracking processes all events');

    // Test 4: Get statistics
    console.log('\nTest 4: Get Statistics');
    const stats = await makeRequest('/api/analytics/stats');
    assert(stats.status === 200, 'Stats endpoint returns 200');
    assert(stats.data.success === true, 'Stats request succeeds');
    assert(stats.data.stats.totalEvents > 0, 'Total events count is greater than 0');

    // Test 5: Get events with filtering
    console.log('\nTest 5: Get Events');
    const events = await makeRequest('/api/analytics/events?game=test-game&limit=10');
    assert(events.status === 200, 'Events endpoint returns 200');
    assert(events.data.success === true, 'Events request succeeds');
    assert(Array.isArray(events.data.events), 'Events data is an array');

    // Test 6: Get sessions
    console.log('\nTest 6: Get Sessions');
    const sessions = await makeRequest('/api/analytics/sessions?limit=10');
    assert(sessions.status === 200, 'Sessions endpoint returns 200');
    assert(sessions.data.success === true, 'Sessions request succeeds');
    assert(Array.isArray(sessions.data.sessions), 'Sessions data is an array');

    // Test 7: Get dashboard
    console.log('\nTest 7: Get Dashboard');
    const dashboard = await makeRequest('/api/analytics/dashboard');
    assert(dashboard.status === 200, 'Dashboard endpoint returns 200');
    assert(dashboard.data.success === true, 'Dashboard request succeeds');
    assert(dashboard.data.dashboard.overall !== undefined, 'Dashboard has overall stats');

    // Test 8: Invalid event (missing required fields)
    console.log('\nTest 8: Invalid Event Handling');
    const invalidEvent = { game: 'test-game' }; // missing eventType and sessionId
    const invalidResult = await makeRequest('/api/analytics/event', 'POST', invalidEvent);
    assert(invalidResult.status === 400, 'Invalid event returns 400');

  } catch (error) {
    console.error('\n❌ Test error:', error.message);
    testsFailed++;
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`Tests Passed: ${testsPassed}`);
  console.log(`Tests Failed: ${testsFailed}`);
  console.log('='.repeat(50) + '\n');

  process.exit(testsFailed > 0 ? 1 : 0);
}

// Check if server is running
console.log('Checking if server is running on port 3000...');
makeRequest('/api/health')
  .then(() => {
    console.log('Server is running. Starting tests...');
    runTests();
  })
  .catch(() => {
    console.error('\n❌ Error: Server is not running on port 3000');
    console.error('Please start the server with: npm start\n');
    process.exit(1);
  });
