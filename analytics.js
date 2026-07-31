/**
 * Analytics Client Library
 * Collects and sends user analytics to the backend
 */

class GameAnalytics {
  constructor(config = {}) {
    this.apiUrl = config.apiUrl || 'http://localhost:3000/api/analytics';
    this.sessionId = this.generateSessionId();
    this.game = config.game || 'unknown';
    this.eventQueue = [];
    this.batchSize = config.batchSize || 10;
    this.flushInterval = config.flushInterval || 5000; // 5 seconds
    this.enabled = config.enabled !== false;
    
    // Start auto-flush
    if (this.enabled) {
      this.startAutoFlush();
      this.trackPageView();
    }
  }
  
  /**
   * Generate a unique session ID
   */
  generateSessionId() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `session_${timestamp}_${random}`;
  }
  
  /**
   * Track a custom event
   */
  track(eventType, data = {}) {
    if (!this.enabled) return;
    
    const event = {
      eventType,
      sessionId: this.sessionId,
      game: this.game,
      timestamp: new Date().toISOString(),
      ...data
    };
    
    this.eventQueue.push(event);
    
    // Flush if queue is full
    if (this.eventQueue.length >= this.batchSize) {
      this.flush();
    }
    
    return event;
  }
  
  /**
   * Track page view
   */
  trackPageView() {
    this.track('page_view', {
      url: window.location.href,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height
    });
  }
  
  /**
   * Track game start
   */
  trackGameStart(metadata = {}) {
    return this.track('game_start', {
      ...metadata,
      startTime: Date.now()
    });
  }
  
  /**
   * Track game end
   */
  trackGameEnd(score, metadata = {}) {
    return this.track('game_end', {
      score,
      ...metadata,
      endTime: Date.now()
    });
  }
  
  /**
   * Track score update
   */
  trackScore(score, metadata = {}) {
    return this.track('score_update', {
      score,
      ...metadata
    });
  }
  
  /**
   * Track level/wave completion
   */
  trackLevelComplete(level, metadata = {}) {
    return this.track('level_complete', {
      level,
      ...metadata
    });
  }
  
  /**
   * Track user action
   */
  trackAction(action, metadata = {}) {
    return this.track('user_action', {
      action,
      ...metadata
    });
  }
  
  /**
   * Track error
   */
  trackError(error, metadata = {}) {
    return this.track('error', {
      error: error.message || error,
      stack: error.stack,
      ...metadata
    });
  }
  
  /**
   * Flush events to server
   */
  async flush() {
    if (this.eventQueue.length === 0) return;
    
    const events = [...this.eventQueue];
    this.eventQueue = [];
    
    try {
      const response = await fetch(`${this.apiUrl}/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ events })
      });
      
      if (!response.ok) {
        console.warn('Analytics: Failed to send events', response.status);
        // Re-queue events on failure
        this.eventQueue.push(...events);
      }
    } catch (error) {
      console.warn('Analytics: Error sending events', error);
      // Re-queue events on error
      this.eventQueue.push(...events);
    }
  }
  
  /**
   * Start auto-flush timer
   */
  startAutoFlush() {
    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.flushInterval);
    
    // Flush on page unload
    window.addEventListener('beforeunload', () => {
      this.flush();
    });
  }
  
  /**
   * Stop auto-flush timer
   */
  stopAutoFlush() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }
  
  /**
   * Disable analytics
   */
  disable() {
    this.enabled = false;
    this.stopAutoFlush();
  }
  
  /**
   * Enable analytics
   */
  enable() {
    this.enabled = true;
    this.startAutoFlush();
  }
}

// Export for use in browser
if (typeof window !== 'undefined') {
  window.GameAnalytics = GameAnalytics;
}

// Export for Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameAnalytics;
}
