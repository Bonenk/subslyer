# SubSlayer Quick Start Guide

## Prerequisites
- Node.js v18+
- npm or yarn
- Gmail API credentials (for email scanning)
- Plaid credentials (optional, for bank integration)

---

## Backend Setup

### 1. Install Dependencies
```bash
cd subslyer/backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your API keys
```

### 3. Get Gmail API Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project
3. Enable Gmail API
4. Create OAuth 2.0 credentials
5. Add redirect URI: `http://localhost:3001/auth/google/callback`
6. Copy Client ID and Secret to `.env`

### 4. Start Backend Server
```bash
npm run dev
# Server runs on http://localhost:3001
```

### 5. Test API Endpoints
```bash
# Health check
curl http://localhost:3001/health

# Get cancellation templates
curl http://localhost:3001/api/templates

# Test savings calculation
curl -X POST http://localhost:3001/api/savings/calculate \
  -H "Content-Type: application/json" \
  -d '{"subscriptions":[{"cost":15.99},{"cost":9.99}]}'
```

---

## Frontend Setup

### 1. Install Dependencies
```bash
cd subslyer/frontend
npm install
```

### 2. Start Development Server
```bash
npm start
# App runs on http://localhost:3000
```

### 3. Test the App
1. Open http://localhost:3000
2. Click "Connect Gmail" or "Upload CSV"
3. View dashboard with mock subscriptions
4. Generate cancellation email
5. Copy to clipboard

---

## Landing Page

### View Landing Page
```bash
# Open directly in browser
open subslyer/landing-page/index.html
```

### Deploy to Vercel/Netlify
```bash
# Vercel
cd subslyer/landing-page
vercel deploy

# Netlify
netlify deploy --dir=landing-page --prod
```

---

## API Reference

### POST /api/scan/email
Scan Gmail for subscriptions

**Request:**
```json
{
  "accessToken": "gmail_oauth_token",
  "refreshToken": "gmail_refresh_token"
}
```

**Response:**
```json
{
  "success": true,
  "subscriptions": [...],
  "scannedCount": 50,
  "timestamp": "2026-03-10T14:00:00Z"
}
```

### POST /api/scan/csv
Parse bank transaction CSV

**Request:**
```json
{
  "csvData": "date,description,amount\n2026-03-01,Netflix,15.99",
  "source": "bank"
}
```

### POST /api/cancel/generate
Generate cancellation email

**Request:**
```json
{
  "subscription": {
    "service": "Netflix",
    "cost": 15.99,
    "accountId": "abc123"
  },
  "userPreferences": {
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### GET /api/templates
Get all cancellation templates

**Response:**
```json
{
  "success": true,
  "templates": [
    {
      "serviceName": "Netflix",
      "difficulty": "easy",
      "email": "cancel@netflix.com"
    }
  ]
}
```

---

## Troubleshooting

### Gmail API Errors
- Ensure OAuth scopes include: `https://www.googleapis.com/auth/gmail.readonly`
- Check redirect URI matches exactly
- Verify credentials are for the correct Google project

### CSV Parsing Issues
- Ensure CSV has headers: date, description, amount
- Check date format is parseable
- Verify amount column contains numeric values

### Frontend Not Connecting
- Verify backend is running on port 3001
- Check CORS settings in backend
- Ensure proxy is set in frontend package.json

---

## Development Tips

### Testing Email Scanning
Use a test Gmail account with known subscription emails:
- Netflix confirmation
- Spotify receipt
- Amazon Prime renewal

### Testing CSV Upload
Sample bank CSV format:
```csv
date,description,amount
2026-03-01,NETFLIX.COM,15.99
2026-03-01,SPOTIFY USA,9.99
2026-03-05,AMAZON PRIME,139.00
```

### Debugging
```bash
# Backend logs
tail -f backend/logs/app.log

# Frontend console
# Open browser DevTools → Console
```

---

## Next Steps

1. ✅ Complete backend setup
2. ✅ Test with real Gmail account
3. ✅ Deploy landing page
4. ⏳ Implement user auth
5. ⏳ Add database persistence
6. ⏳ Integrate Plaid for bank connections

---

*For questions, check docs/PROGRESS.md or README.md*
