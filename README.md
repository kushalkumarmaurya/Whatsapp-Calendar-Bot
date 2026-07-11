# 📅 WhatsApp → Google Calendar Bot

A fully self-hosted automation system that converts event-related WhatsApp messages into Google Calendar events — built entirely from scratch with **Node.js**, **Express**, **Telegram Bot API**, **Gemini API**, and the **Google Calendar API**. No paid automation platforms (n8n, Zapier, Make) involved — every piece of this pipeline is custom-built.

## 🧠 The Idea

WhatsApp doesn't offer a way to auto-extract calendar events from chats, and third-party automation tools either cost money or require scanning your entire chat history. This project solves that with a simple, privacy-conscious workflow:

1. You **manually forward** any event-related WhatsApp message (meeting, class, interview, birthday, etc.) to your own private Telegram bot.
2. The bot sends the message to **Gemini AI**, which extracts structured event data (title, date, time, location, links).
3. The bot validates the extracted data and creates a real event directly in your **Google Calendar**.
4. You get a confirmation message back on Telegram with a link to the new event.

Because forwarding is manual, **no WhatsApp chats are ever automatically scanned** — only messages you deliberately choose to send.

## ⚙️ How It Works

```
WhatsApp message (forwarded by you)
        │
        ▼
  Telegram Bot (receives text)
        │
        ▼
  Gemini AI (extracts structured JSON:
  title, date, time, location, links)
        │
        ▼
  Validation + Duplicate Check
        │
        ▼
  Google Calendar API (creates event)
        │
        ▼
  Telegram confirmation (with Calendar link)
```

## ✨ Features

**Core**
- Receives Telegram messages and processes them in real time
- Sends message text to Gemini AI with a strict JSON-output prompt
- Safely parses and validates Gemini's response (handles malformed/fenced output)
- Creates real Google Calendar events via OAuth2
- Sends a formatted confirmation back on Telegram with a direct Calendar link

**Smart handling**
- Ignores messages that don't describe an event (Gemini-driven classification, not keyword matching)
- Prevents duplicate calendar entries using a fingerprint hash (title + date + time)
- Resolves relative dates ("tomorrow", "next Monday") and multiple date/time formats
- Extracts meeting links (Zoom/Meet/Teams) and locations when present
- Applies a default 1-hour duration when no end time is mentioned
- Handles long, multi-paragraph, noisy real-world forwarded messages

## 🛠️ Tech Stack

| Piece | Tool |
|---|---|
| Server | Node.js + Express |
| Bot interface | Telegram Bot API (`node-telegram-bot-api`) |
| AI extraction | Google Gemini API (free tier) |
| Calendar | Google Calendar API (OAuth2) |
| Hosting | Render (free tier) |

## 📁 Project Structure

```
whatsapp-to-calendar/
├── src/
│   ├── config/
│   │   ├── env.js            # Centralized, validated environment variables
│   │   └── googleOAuth.js    # Configured Google OAuth2 client
│   ├── services/
│   │   ├── telegramService.js   # Telegram bot setup & message listener
│   │   ├── geminiService.js     # Prompt building + Gemini API calls + retry logic
│   │   └── calendarService.js   # Google Calendar event creation
│   ├── utils/
│   │   ├── logger.js               # Simple structured logger
│   │   ├── parseGeminiResponse.js  # Safe JSON parsing/validation
│   │   └── duplicateDetector.js    # Fingerprint-based duplicate prevention
│   ├── handlers/
│   │   └── messageHandler.js  # Orchestrates the full pipeline per message
│   └── app.js                 # Express app setup
├── index.js                   # Entry point
├── .env.example                # Template for required environment variables
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Telegram bot token ([via @BotFather](https://t.me/BotFather))
- A Gemini API key ([Google AI Studio](https://aistudio.google.com/apikey))
- A Google Cloud project with the Calendar API enabled and OAuth2 credentials

### Setup

```bash
git clone https://github.com/kushalkumarmaurya/Whatsapp-Calendar-Bot.git
cd Whatsapp-Calendar-Bot
npm install
```

Copy `.env.example` to `.env` and fill in your credentials:

```
TELEGRAM_BOT_TOKEN=
GEMINI_API_KEY=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=
GOOGLE_REFRESH_TOKEN=
PORT=3000
NODE_ENV=development
```

Run locally:

```bash
npm run dev
```

## 🔒 Privacy

This bot only processes messages **you explicitly forward to it**. It never accesses or scans WhatsApp automatically. All API keys and tokens are kept in environment variables and are never committed to the repository.

## 📌 Roadmap

- [ ] OCR support for forwarded event posters/screenshots
- [ ] Voice note transcription
- [ ] Recurring event detection
- [ ] Inline edit-before-confirm flow

## 👤 Author

Built by [Kushal Kumar Maurya](https://github.com/kushalkumarmaurya) — B.Tech Chemical Engineering student at IIT (BHU) Varanasi, learning backend development through real projects.
