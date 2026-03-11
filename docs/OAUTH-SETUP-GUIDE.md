# 🔐 Gmail OAuth Setup Guide

**For:** SubSlayer Gmail Integration  
**Time Required:** 15-30 minutes  
**Status:** Required for Gmail scanning (CSV upload works without this)

---

## 📋 Overview

This guide walks you through setting up Google OAuth credentials for Gmail API access.

**Note:** SubSlayer MVP works with CSV upload alone. Gmail OAuth is optional for enhanced scanning.

---

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **Create Project** (or select existing)
3. Name it: `SubSlayer` (or your choice)
4. Click **Create**

---

## Step 2: Enable Gmail API

1. In your project, go to **APIs & Services** → **Library**
2. Search for "Gmail API"
3. Click **Gmail API**
4. Click **Enable**

---

## Step 3: Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** (unless you have Google Workspace)
3. Click **Create**

### App Information
- **App name:** SubSlayer
- **User support email:** Your email
- **App logo:** (optional)
- **App domain:** Leave blank for testing
- **Developer contact:** Your email
- Click **Save and Continue**

### Scopes
1. Click **Add or Remove Scopes**
2. Add these scopes:
   - `.../auth/gmail.readonly` - Read Gmail messages
3. Click **Update**
4. Click **Save and Continue**

### Test Users
1. Click **Add Users**
2. Add your Gmail address(es) for testing
3. Click **Save and Continue**

---

## Step 4: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Web application**
4. Name: `SubSlayer Web Client`

### Authorized Redirect URIs
Add these URIs:
- `http://localhost:3001/auth/google/callback` (development)
- `https://yourdomain.com/auth/google/callback` (production)

5. Click **Create**

### Save Your Credentials
Copy these values:
- **Client ID:** `xxxxxxxxx.apps.googleusercontent.com`
- **Client Secret:** `GOCSPX-xxxxxxxxxxxxx`

---

## Step 5: Configure SubSlayer

Create `.env` file in `backend/` directory:

```bash
# backend/.env

# Google OAuth (Gmail API)
GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3001/auth/google/callback

# Server
PORT=3001
NODE_ENV=development
```

---

## Step 6: Test OAuth Flow

### Option A: Manual Testing
1. Start backend: `cd backend && npm run dev`
2. Visit OAuth URL (you'll need to implement OAuth route)
3. Complete Google login
4. Verify access token works

### Option B: Use Existing Tool
Use Google's [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/):
1. Select Gmail API v1 scopes
2. Authorize APIs
3. Copy access token
4. Test with SubSlayer backend

---

## 🔒 Security Notes

### Production Requirements
Before going live, you must:

1. **Verify your app** with Google (takes 3-5 days)
   - Submit privacy policy URL
   - Submit terms of service URL
   - Complete security assessment

2. **Update OAuth consent screen**
   - Change from "Testing" to "In production"
   - Add real domain URLs

3. **Implement secure token storage**
   - Encrypt refresh tokens
   - Use environment variables
   - Never commit credentials to git

### Read-Only Access
SubSlayer only requests `gmail.readonly` scope:
- ✅ Can read emails
- ❌ Cannot send emails
- ❌ Cannot delete emails
- ❌ Cannot modify settings

---

## 🛠️ Troubleshooting

### Error: "Access blocked: This app's request is invalid"
- Check redirect URI matches exactly
- Verify OAuth consent screen is configured
- Ensure your email is added as test user

### Error: "Invalid grant"
- Token may have expired
- Re-authenticate to get new token
- Check refresh token logic

### Error: "API not enabled"
- Enable Gmail API in Google Cloud Console
- Wait 5 minutes for propagation

---

## 📚 Resources

- [Gmail API Documentation](https://developers.google.com/gmail/api)
- [OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Google Cloud Console](https://console.cloud.google.com/)
- [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/)

---

## ✅ Checklist

- [ ] Google Cloud project created
- [ ] Gmail API enabled
- [ ] OAuth consent screen configured
- [ ] OAuth credentials created
- [ ] `.env` file configured
- [ ] Test user added
- [ ] OAuth flow tested
- [ ] Access token working

---

**Last Updated:** 2026-03-11  
**Status:** Ready for implementation
