/**
 * server.js — Express REST API for the Classic Games score-keeping system
 *
 * Endpoints
 * ─────────────────────────────────────────────────────────────────────────────
 * POST   /api/scores                  Submit a new score
 * GET    /api/scores/leaderboard      Top scores (query: game, limit)
 * GET    /api/scores/user/:username   All scores for a user (query: game)
 * GET    /api/scores/best/:username   Personal best per game (query: game)
 * DELETE /api/scores/:id              Delete a score entry
 */

'use strict';

const express = require('express');
const cors    = require('cors');
const db      = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the static game files from the project root
app.use(express.static(__dirname));

// ── Helpers ───────────────────────────────────────────────────────────────────
const VALID_GAMES = new Set(['snake', 'space-invaders']);

function validateGame(game) {
  return typeof game === 'string' && VALID_GAMES.has(game.toLowerCase());
}

function ok(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

function fail(res, message, status = 400) {
  return res.status(status).json({ success: false, error: message });
}

// ── Routes ────────────────────────────────────────────────────────────────────

/**
 * POST /api/scores
 * Body: { username: string, game: string, score: number }
 */
app.post('/api/scores', (req, res) => {
  const { username, game, score } = req.body;

  if (!username || typeof username !== 'string' || username.trim().length === 0) {
    return fail(res, 'username is required and must be a non-empty string.');
  }
  if (!validateGame(game)) {
    return fail(res, `game must be one of: ${[...VALID_GAMES].join(', ')}.`);
  }
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 0) {
    return fail(res, 'score must be a non-negative integer.');
  }

  const entry = db.saveScore(username.trim(), game.toLowerCase(), score);
  return ok(res, entry, 201);
});

/**
 * GET /api/scores/leaderboard
 * Query: game (optional), limit (optional, default 10, max 100)
 */
app.get('/api/scores/leaderboard', (req, res) => {
  const { game, limit } = req.query;

  if (game && !validateGame(game)) {
    return fail(res, `game must be one of: ${[...VALID_GAMES].join(', ')}.`);
  }

  const rows = db.getLeaderboard(game || null, limit || 10);
  return ok(res, rows);
});

/**
 * GET /api/scores/user/:username
 * Query: game (optional)
 */
app.get('/api/scores/user/:username', (req, res) => {
  const { username } = req.params;
  const { game }     = req.query;

  if (game && !validateGame(game)) {
    return fail(res, `game must be one of: ${[...VALID_GAMES].join(', ')}.`);
  }

  const rows = db.getUserScores(username.trim(), game || null);
  return ok(res, rows);
});

/**
 * GET /api/scores/best/:username
 * Query: game (required)
 */
app.get('/api/scores/best/:username', (req, res) => {
  const { username } = req.params;
  const { game }     = req.query;

  if (!validateGame(game)) {
    return fail(res, `game query param is required and must be one of: ${[...VALID_GAMES].join(', ')}.`);
  }

  const best = db.getPersonalBest(username.trim(), game.toLowerCase());
  return ok(res, { username: username.trim(), game: game.toLowerCase(), best });
});

/**
 * DELETE /api/scores/:id
 */
app.delete('/api/scores/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (isNaN(id)) {
    return fail(res, 'id must be a valid integer.');
  }

  const deleted = db.deleteScore(id);
  if (!deleted) {
    return fail(res, `No score found with id ${id}.`, 404);
  }

  return ok(res, { deleted: true, id });
});

// ── 404 catch-all for unknown API routes ──────────────────────────────────────
app.use('/api', (req, res) => {
  return fail(res, `Route ${req.method} ${req.path} not found.`, 404);
});

// ── Start (only when run directly, not when required by tests) ────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🎮 Classic Games Score Server running at http://localhost:${PORT}`);
    console.log(`   Leaderboard : GET  http://localhost:${PORT}/api/scores/leaderboard`);
    console.log(`   Submit score: POST http://localhost:${PORT}/api/scores`);
  });
}

module.exports = app;

