// src/handlers/messageHandler.js
const { extractEventFromText } = require('../services/geminiService');
const { parseGeminiResponse } = require('../utils/parseGeminiResponse');
const { createCalendarEvent } = require('../services/calendarService');
const { isDuplicate, markAsProcessed } = require('../utils/duplicateDetector');
const logger = require('../utils/logger');

function formatConfirmationMessage(event, calendarLink) {
  const lines = [
    '✅ Event Added to Calendar',
    '',
    `📌 Title: ${event.title || 'N/A'}`,
    `📅 Date: ${event.date || 'N/A'}`,
    `🕒 Start: ${event.startTime || 'N/A'}`,
  ];

  if (event.endTime) lines.push(`🕓 End: ${event.endTime}`);
  if (event.location) lines.push(`📍 Location: ${event.location}`);
  if (event.meetingLink) lines.push(`🔗 Link: ${event.meetingLink}`);
  if (event.description) lines.push(`📝 Notes: ${event.description}`);

  lines.push('', `📆 View in Calendar: ${calendarLink}`);

  return lines.join('\n');
}

function isValidEnoughToProcess(event) {
  return Boolean(event.title && event.date);
}

async function handleIncomingMessage(bot, msg) {
  const chatId = msg.chat.id;
  const text = msg.text;

  if (!text) {
    return;
  }

  try {
    const rawGeminiOutput = await extractEventFromText(text);
    const event = parseGeminiResponse(rawGeminiOutput);

    if (!event.isEvent) {
      logger.info('Message did not contain an event', { chatId });
      await bot.sendMessage(chatId, "🤔 I didn't detect an event in that message.");
      return;
    }

    if (!isValidEnoughToProcess(event)) {
      await bot.sendMessage(chatId, "⚠️ I found something event-like, but couldn't confidently extract a title and date. Try forwarding a clearer message.");
      return;
    }

    // New: check for duplicates BEFORE creating the calendar event.
    if (isDuplicate(event)) {
      await bot.sendMessage(chatId, `⚠️ This looks like a duplicate of an event I already added ("${event.title}" on ${event.date}). Skipping.`);
      return;
    }

    const createdEvent = await createCalendarEvent(event);

    // Mark as processed only AFTER successful creation.
    markAsProcessed(event);

    const confirmation = formatConfirmationMessage(event, createdEvent.htmlLink);
    await bot.sendMessage(chatId, confirmation);

    logger.info('Event processed and added to calendar', {
      chatId,
      title: event.title,
      calendarEventId: createdEvent.id,
    });
  } catch (error) {
    logger.error('Error handling message', { chatId, error: error.message });
    await bot.sendMessage(chatId, '❌ Something went wrong while processing that message. Please try again.');
  }
}

module.exports = { handleIncomingMessage };