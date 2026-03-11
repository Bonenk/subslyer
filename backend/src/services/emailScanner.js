const { google } = require('googleapis');

// Subscription-related keywords to search for
const SUBSCRIPTION_KEYWORDS = [
  'subscription', 'recurring', 'monthly', 'annual', 'yearly',
  'renewal', 'billing', 'payment', 'charge', 'invoice',
  'membership', 'premium', 'pro', 'plan', 'trial'
];

// Common subscription services
const KNOWN_SERVICES = [
  'Netflix', 'Spotify', 'Amazon Prime', 'Hulu', 'Disney+',
  'Adobe', 'Microsoft 365', 'Dropbox', 'iCloud', 'Google One',
  'Gym', 'Planet Fitness', 'ClassPass', 'Peloton',
  'New York Times', 'Washington Post', 'Medium', 'Substack',
  'Audible', 'Kindle Unlimited', 'Scribd',
  'HelloFresh', 'Blue Apron', 'Meal kit',
  'PlayStation Plus', 'Xbox Live', 'Nintendo Online',
  'LinkedIn Premium', 'Grammarly', 'Notion', 'Canva'
];

/**
 * Scan Gmail for subscription-related emails
 * @param {string} accessToken - Gmail API access token
 * @param {string} refreshToken - Gmail API refresh token
 * @returns {Promise<Array>} Array of subscription-related emails
 */
async function scanGmail(accessToken, refreshToken) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken
  });

  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

  // Search for subscription-related emails
  const searchQueries = SUBSCRIPTION_KEYWORDS.map(keyword => 
    `subject:(${keyword}) OR body:(${keyword})`
  );

  const emails = [];
  
  // Search last 2 years of emails
  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  const afterDate = twoYearsAgo.toISOString().split('T')[0];

  for (const query of searchQueries) {
    try {
      const response = await gmail.users.messages.list({
        userId: 'me',
        q: `${query} after:${afterDate} -from:me`,
        maxResults: 50
      });

      if (response.data.messages) {
        for (const message of response.data.messages) {
          const fullMessage = await gmail.users.messages.get({
            userId: 'me',
            id: message.id,
            format: 'full'
          });

          const emailData = extractEmailData(fullMessage.data);
          if (emailData && !emails.find(e => e.id === message.id)) {
            emails.push(emailData);
          }
        }
      }
    } catch (error) {
      console.error(`Error searching "${query}":`, error.message);
    }
  }

  return emails;
}

/**
 * Extract relevant data from Gmail message
 * @param {Object} message - Gmail message object
 * @returns {Object} Extracted email data
 */
function extractEmailData(message) {
  const headers = message.payload.headers;
  const from = headers.find(h => h.name === 'From')?.value || '';
  const subject = headers.find(h => h.name === 'Subject')?.value || '';
  const date = headers.find(h => h.name === 'Date')?.value || '';
  
  // Extract body
  let body = '';
  if (message.payload.parts) {
    for (const part of message.payload.parts) {
      if (part.mimeType === 'text/plain' && part.body.data) {
        body = Buffer.from(part.body.data, 'base64').toString('utf-8');
        break;
      }
    }
  } else if (message.payload.body.data) {
    body = Buffer.from(message.payload.body.data, 'base64').toString('utf-8');
  }

  return {
    id: message.id,
    from,
    subject,
    date,
    body: body.substring(0, 2000), // Limit body length
    snippet: message.snippet
  };
}

/**
 * Scan Outlook emails (placeholder for implementation)
 * @param {string} accessToken - Outlook API access token
 * @returns {Promise<Array>} Array of subscription-related emails
 */
async function scanOutlook(accessToken) {
  // TODO: Implement Outlook API integration
  console.log('Outlook scan not yet implemented');
  return [];
}

module.exports = {
  scanGmail,
  scanOutlook,
  SUBSCRIPTION_KEYWORDS,
  KNOWN_SERVICES
};
