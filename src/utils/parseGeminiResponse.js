// src/utils/parseGeminiResponse.js
const logger = require('./logger');

// Strips markdown code fences if Gemini adds them despite our prompt instructions.
// e.g. turns "```json\n{...}\n```" into "{...}"
function stripCodeFences(text) {
  return text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
}

// The required shape we expect from Gemini. Used to validate that
// parsed JSON actually has the fields we depend on downstream —
// protects us from a "valid JSON but wrong shape" response.
const REQUIRED_FIELDS = [
  'isEvent', 'title', 'date', 'startTime',
  'endTime', 'location', 'meetingLink', 'description',
];

function validateShape(obj) {
  for (const field of REQUIRED_FIELDS) {
    if (!(field in obj)) {
      return false;
    }
  }
  return true;
}

// Main export: takes Gemini's raw text, returns a validated object,
// or throws a clear error if it can't be trusted.
function parseGeminiResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Gemini returned empty or non-string response');
  }

  const cleaned = stripCodeFences(rawText);

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (error) {
    logger.error('Failed to parse Gemini JSON', { rawText: cleaned, error: error.message });
    throw new Error('Gemini response was not valid JSON');
  }

  if (!validateShape(parsed)) {
    logger.error('Gemini JSON missing required fields', { parsed });
    throw new Error('Gemini response missing expected fields');
  }

  return parsed;
}

module.exports = { parseGeminiResponse };