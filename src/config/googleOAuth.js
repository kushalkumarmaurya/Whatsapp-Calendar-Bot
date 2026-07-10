const { google } = require('googleapis');
const env = require('../config/env');

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

oauth2Client.setCredentials({
  refresh_token: env.googleRefreshToken,
});

module.exports = oauth2Client;