/**
 * db.js — JSON flat-file data layer using lowdb v1 (pure JS, no native deps)
 *
 * Schema (scores.json)
 * ────────────────────
 * {
 *   "scores": [
 *     { "id": 1, "username": "Alice", "game": "snake",
 *       "score": 120, "created_at": "2024-01-01T12:00:00.000Z" }
 *   ],
 *   "nextId": 2
 * }
 */

'use strict';

const low    = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const path   = require('path');

const DB_PATH = path.join(__dirname, 'scores.json');
const adapter = new FileSync(DB_PATH);
const db      = low(adapter);

// Set defaults (creates the file if it doesn't exist)
db.defaults({ scores: [], nextId: 1 }).write();

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Save a new score entry.
 */
function saveScore(username, game, score) {
  const id         = db.get('nextId').value();
  const created_at = new Date().toISOString();
  const entry      = { id, username, game, score, created_at };

  db.get('scores').push(entry).write();
  db.update('nextId', n => n + 1).write();

  return entry;
}

/**
 * Get the leaderboard (top scores).
 * @param {string|null} game  — filter by game, or null for all
 * @param {number}      limit — max rows (default 10, max 100)
 */
function getLeaderboard(game = null, limit = 10) {
  const n = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  let chain = db.get('scores');
  if (game) chain = chain.filter({ game });
  return chain
    .orderBy(['score'], ['desc'])
    .take(n)
    .value();
}

/**
 * Get all scores for a user, optionally filtered by game.
 */
function getUserScores(username, game = null) {
  let chain = db.get('scores').filter({ username });
  if (game) chain = chain.filter({ game });
  return chain.orderBy(['score'], ['desc']).value();
}

/**
 * Get the personal best score for a user in a game.
 * Returns 0 if no scores exist.
 */
function getPersonalBest(username, game) {
  const scores = db.get('scores')
    .filter({ username, game })
    .map('score')
    .value();
  return scores.length ? Math.max(...scores) : 0;
}

/**
 * Delete a score by id.
 * Returns true if a row was deleted.
 */
function deleteScore(id) {
  const before = db.get('scores').size().value();
  db.get('scores').remove({ id }).write();
  const after  = db.get('scores').size().value();
  return after < before;
}

module.exports = { saveScore, getLeaderboard, getUserScores, getPersonalBest, deleteScore };

