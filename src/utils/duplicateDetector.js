// src/utils/duplicateDetector.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const logger = require('./logger');

// We store processed event fingerprints in a simple JSON file.
// This is intentionally simple — no database needed for a personal,
// low-volume bot like this.
const STORE_PATH = path.join(__dirname, '..', '..', 'data', 'processedEvents.json');

// Ensure the data folder/file exists before we try to read/write it.
function ensureStoreExists() {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify([]));
  }
}

// Creates a short, deterministic fingerprint from the event's key fields.
// Same title + date + startTime => same fingerprint => treated as duplicate.
function generateFingerprint(event) {
  const raw = `${event.title.trim().toLowerCase()}|${event.date}|${event.startTime}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function loadProcessedFingerprints() {
  ensureStoreExists();
  const content = fs.readFileSync(STORE_PATH, 'utf-8');
  return JSON.parse(content);
}

function saveFingerprint(fingerprint) {
  const existing = loadProcessedFingerprints();
  existing.push({ fingerprint, timestamp: new Date().toISOString() });
  fs.writeFileSync(STORE_PATH, JSON.stringify(existing, null, 2));
}

// Main export: checks if this event was already processed before.
function isDuplicate(event) {
  const fingerprint = generateFingerprint(event);
  const existing = loadProcessedFingerprints();
  const found = existing.some((entry) => entry.fingerprint === fingerprint);

  if (found) {
    logger.info('Duplicate event detected', { title: event.title, date: event.date });
  }

  return found;
}

// Call this AFTER successfully creating the calendar event,
// so a failed attempt doesn't get incorrectly marked as "already processed."
function markAsProcessed(event) {
  const fingerprint = generateFingerprint(event);
  saveFingerprint(fingerprint);
}

module.exports = { isDuplicate, markAsProcessed };