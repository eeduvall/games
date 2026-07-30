/**
 * Example: How to integrate analytics into Snake game
 * 
 * This file demonstrates how to add analytics tracking to snake.html
 * Copy the relevant sections into your game file.
 */

// 1. Add this script tag in the <head> section:
// <script src="analytics.js"></script>

// 2. Initialize analytics after the existing game variables:
const analytics = new GameAnalytics({
  apiUrl: 'http://localhost:3000/api/analytics',
  game: 'snake',
  batchSize: 5,
  flushInterval: 5000
});

// Track page view (automatically done by analytics library)
// analytics.trackPageView(); // Called automatically on init

// 3. Track game start in the startGame() function:
function startGame() {
  if (gameRunning) return;

  initGame();
  gameRunning = true;
  startButton.textContent = 'Restart Game';
  lastDirection = { dx: 1, dy: 0 };

  // Track game start
  analytics.trackGameStart({
    difficulty: 'normal',
    gridSize: GRID_SIZE
  });

  gameLoop = setInterval(update, INITIAL_SPEED);
}

// 4. Track score updates in the update() function when food is eaten:
// Inside the food collision check:
if (head.x === food.x && head.y === food.y) {
  score += 10;
  scoreElement.textContent = score;
  
  // Track score update
  analytics.trackScore(score, {
    snakeLength: snake.length
  });
  
  generateFood();
}

// 5. Track game end in the endGame() function:
function endGame() {
  gameRunning = false;
  clearInterval(gameLoop);

  // Calculate game duration
  const gameDuration = Date.now() - gameStartTime;

  // Track game end with final score
  analytics.trackGameEnd(score, {
    duration: gameDuration,
    snakeLength: snake.length,
    reason: 'collision'
  });

  // Update high score
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('snakeHighScore', highScore);
    highScoreElement.textContent = highScore;
  }

  // Show game over screen
  finalScoreElement.textContent = score;
  overlayElement.classList.add('show');
  gameOverElement.classList.add('show');
}

// 6. Track custom events for specific actions:
// Example: Track direction changes
document.addEventListener('keydown', (e) => {
  if (!gameRunning) return;

  let directionChanged = false;
  
  switch (e.key) {
    case 'ArrowUp':
      if (lastDirection.dy === 0) {
        dx = 0;
        dy = -1;
        directionChanged = true;
      }
      e.preventDefault();
      break;
    // ... other cases
  }

  if (directionChanged) {
    analytics.trackAction('direction_change', {
      direction: e.key,
      score: score
    });
  }

  lastDirection = { dx, dy };
});

// 7. Track errors (optional):
window.addEventListener('error', (event) => {
  analytics.trackError(event.error, {
    game: 'snake',
    score: score,
    gameRunning: gameRunning
  });
});

// 8. Complete example of modified startGame() and endGame():

// Store game start time
let gameStartTime = 0;

function startGame() {
  if (gameRunning) return;

  initGame();
  gameRunning = true;
  startButton.textContent = 'Restart Game';
  lastDirection = { dx: 1, dy: 0 };
  
  // Track game start
  gameStartTime = Date.now();
  analytics.trackGameStart({
    difficulty: 'normal',
    gridSize: GRID_SIZE,
    tileCount: TILE_COUNT
  });

  gameLoop = setInterval(update, INITIAL_SPEED);
}

function endGame() {
  gameRunning = false;
  clearInterval(gameLoop);

  // Calculate game duration
  const gameDuration = Date.now() - gameStartTime;

  // Track game end
  analytics.trackGameEnd(score, {
    duration: gameDuration,
    snakeLength: snake.length,
    foodEaten: Math.floor(score / 10),
    reason: 'collision'
  });

  // Update high score
  if (score > highScore) {
    highScore = score;
    localStorage.setItem('snakeHighScore', highScore);
    highScoreElement.textContent = highScore;
    
    // Track new high score achievement
    analytics.track('high_score_achieved', {
      newHighScore: highScore,
      previousHighScore: highScore - score
    });
  }

  // Show game over screen
  finalScoreElement.textContent = score;
  overlayElement.classList.add('show');
  gameOverElement.classList.add('show');
}

/**
 * Summary of Analytics Events for Snake Game:
 * 
 * 1. page_view - When player visits the game page
 * 2. game_start - When player starts a new game
 * 3. score_update - When player eats food and score increases
 * 4. game_end - When game ends (collision)
 * 5. direction_change - When player changes snake direction
 * 6. high_score_achieved - When player beats their high score
 * 7. error - If any JavaScript errors occur
 * 
 * All events include:
 * - sessionId (automatic)
 * - timestamp (automatic)
 * - game: 'snake'
 * - Additional custom metadata
 */
