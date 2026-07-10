// src/services/calendarService.js
const { google } = require('googleapis');
const oauth2Client = require('../config/googleOAuth');
const logger = require('../utils/logger');

const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

// Default duration (in minutes) applied when Gemini couldn't find an end time.
// This satisfies your "Smart Feature" requirement: handle missing end times
// by assigning a default duration.
const DEFAULT_DURATION_MINUTES = 60;

// Combines a date string ("2026-07-11") and time string ("15:00") into
// a full ISO datetime. We rely on the server's local timezone here —
// good enough since this is a personal, single-user bot.
function combineDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00+05:30`);
}

// If no end time was extracted, we add DEFAULT_DURATION_MINUTES to the start.
function resolveEndDateTime(startDateTime, endTimeStr, dateStr) {
  if (endTimeStr) {
    return combineDateTime(dateStr, endTimeStr);
  }
  const end = new Date(startDateTime);
  end.setMinutes(end.getMinutes() + DEFAULT_DURATION_MINUTES);
  return end;
}

// Main export: takes our validated event object, creates it in Google Calendar,
// and returns the created event's data (including its Calendar link).
async function createCalendarEvent(event) {
  // Default to current time if startTime is missing — rare edge case,
  // but better than crashing (e.g. "event tomorrow" with no time at all).
  const startTimeStr = event.startTime || '09:00';
  const startDateTime = combineDateTime(event.date, startTimeStr);
  const endDateTime = resolveEndDateTime(startDateTime, event.endTime, event.date);

  // Build the description field, folding in the meeting link if present —
  // Calendar has a separate "location" field, but meeting links read
  // better inside the description alongside other notes.
  const descriptionParts = [];
  if (event.description) descriptionParts.push(event.description);
  if (event.meetingLink) descriptionParts.push(`Meeting link: ${event.meetingLink}`);

  const requestBody = {
    summary: event.title,
    description: descriptionParts.join('\n\n') || undefined,
    location: event.location || undefined,
    start: {
      dateTime: startDateTime.toISOString(),
      timeZone: 'Asia/Kolkata', // adjust if you're in a different timezone
    },
    end: {
      dateTime: endDateTime.toISOString(),
      timeZone: 'Asia/Kolkata',
    },
  };

  try {
    const response = await calendar.events.insert({
      calendarId: 'primary', // "primary" = your main calendar
      requestBody,
    });

    logger.info('Calendar event created', {
      eventId: response.data.id,
      link: response.data.htmlLink,
    });

    return response.data; // includes .htmlLink, .id, etc.
  } catch (error) {
    logger.error('Failed to create calendar event', { message: error.message });
    throw error;
  }
}

module.exports = { createCalendarEvent };