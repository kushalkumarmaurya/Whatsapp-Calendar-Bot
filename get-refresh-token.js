// get-refresh-token.js
// Run this ONCE manually to get a refresh token. Not part of the main app.
const express = require('express');
const oauth2Client = require('./src/config/googleOAuth');

const app = express();
const PORT = 3000;

// The "scope" defines exactly what permission we're asking for.
// This scope allows creating/reading/modifying calendar events —
// but not, for example, deleting your entire calendar or accessing Gmail.
const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

// Step A: generate the consent screen URL
const authUrl = oauth2Client.generateAuthUrl({
  access_type: 'offline', // REQUIRED to get a refresh token, not just a short-lived access token
  scope: SCOPES,
  prompt: 'consent', // forces Google to always show consent screen + issue a fresh refresh token
});

console.log('\n👉 Visit this URL in your browser to authorize:\n');
console.log(authUrl);
console.log('\nWaiting for you to complete authorization...\n');

// Step B: handle Google's redirect back to us with the auth code
app.get('/oauth2callback', async (req, res) => {
  const code = req.query.code;

  if (!code) {
    res.send('❌ No authorization code received.');
    return;
  }

  try {
    // Exchange the temporary code for real tokens
    const { tokens } = await oauth2Client.getToken(code);

    console.log('\n✅ Authorization successful!\n');
    console.log('Add this to your .env file:\n');
    console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`);

    res.send('✅ Authorization successful! Check your terminal for the refresh token, then close this tab.');

    // We only needed this server for the one callback — shut it down after.
    setTimeout(() => process.exit(0), 1000);
  } catch (error) {
    console.error('Error exchanging code for tokens:', error.message);
    res.send('❌ Something went wrong. Check the terminal.');
  }
});

app.listen(PORT, () => {
  console.log(`Waiting for OAuth redirect on http://localhost:${PORT}/oauth2callback`);
});