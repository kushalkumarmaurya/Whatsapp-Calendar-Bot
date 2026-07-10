// src/services/geminiService.js
const { GoogleGenAI } = require('@google/genai');
const env = require('../config/env');
const logger = require('../utils/logger');

const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

function getTodayContext() {
  const now = new Date();
  return now.toISOString().split('T')[0]; // e.g. "2026-07-10"
}

function buildPrompt(messageText) {
  const today = getTodayContext();

  return `You are an assistant that extracts event information from casual, forwarded chat messages (often from WhatsApp).

Today's date is: ${today} (format YYYY-MM-DD). Use this to resolve relative dates like "tomorrow", "next Monday", etc.

Analyze the message below and respond with ONLY a valid JSON object — no markdown formatting, no code fences, no explanation text before or after. Just the raw JSON.

The JSON must follow this exact shape:
{
  "isEvent": boolean,
  "title": string or null,
  "date": string or null (format YYYY-MM-DD),
  "startTime": string or null (format HH:MM, 24-hour),
  "endTime": string or null (format HH:MM, 24-hour, null if not mentioned),
  "location": string or null,
  "meetingLink": string or null (any Zoom/Meet/Teams URL if present),
  "description": string or null (short summary of any extra context, e.g. agenda, purpose, who's involved)
}

Rules:
- If the message does NOT describe a specific event (meeting, class, workshop, interview, birthday, appointment, etc.), set "isEvent" to false and all other fields to null.
- If a field isn't mentioned, use null — do not guess or invent values.
- Resolve relative dates ("tomorrow", "next Friday") into actual YYYY-MM-DD dates using today's date as reference.
- If only a time is given with no date, assume today's date.
- If no year is given but a date is given, assume the current year unless the date has already passed this year, in which case assume next year.

Message to analyze:
"""
${messageText}
"""`;
}

async function extractEventFromText(messageText) {
  const prompt = buildPrompt(messageText);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
    });

    const rawText = response.text;
    logger.info('Gemini response received', { length: rawText?.length });
    return rawText;
  } catch (error) {
    logger.error('Gemini API call failed', { message: error.message });
    throw error;
  }
}

module.exports = { extractEventFromText };