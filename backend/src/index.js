require('dotenv').config();
const express = require('express');
const cors = require('cors');
const emailScanner = require('./services/emailScanner');
const subscriptionDetector = require('./services/subscriptionDetector');
const cancellationGenerator = require('./services/cancellationGenerator');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Scan Gmail for subscriptions
app.post('/api/scan/email', async (req, res) => {
  try {
    const { accessToken, refreshToken } = req.body;
    
    if (!accessToken) {
      return res.status(400).json({ error: 'Access token required' });
    }

    const emails = await emailScanner.scanGmail(accessToken, refreshToken);
    const subscriptions = subscriptionDetector.detectSubscriptions(emails);
    
    res.json({
      success: true,
      subscriptions,
      scannedCount: emails.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Email scan error:', error);
    res.status(500).json({ error: 'Failed to scan emails', details: error.message });
  }
});

// Upload CSV for transaction parsing
app.post('/api/scan/csv', async (req, res) => {
  try {
    const { csvData, source } = req.body; // source: 'bank' | 'email'
    
    if (!csvData) {
      return res.status(400).json({ error: 'CSV data required' });
    }

    const transactions = subscriptionDetector.parseCSV(csvData);
    const subscriptions = subscriptionDetector.detectFromTransactions(transactions);
    
    res.json({
      success: true,
      subscriptions,
      transactionCount: transactions.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('CSV scan error:', error);
    res.status(500).json({ error: 'Failed to parse CSV', details: error.message });
  }
});

// Generate cancellation email
app.post('/api/cancel/generate', async (req, res) => {
  try {
    const { subscription, userPreferences } = req.body;
    
    if (!subscription || !subscription.service) {
      return res.status(400).json({ error: 'Subscription details required' });
    }

    const cancellationEmail = await cancellationGenerator.generate(subscription, userPreferences);
    
    res.json({
      success: true,
      email: cancellationEmail,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Cancellation generation error:', error);
    res.status(500).json({ error: 'Failed to generate cancellation email', details: error.message });
  }
});

// Get cancellation templates
app.get('/api/templates', (req, res) => {
  const templates = cancellationGenerator.getTemplates();
  res.json({ success: true, templates });
});

// Calculate savings
app.post('/api/savings/calculate', (req, res) => {
  try {
    const { subscriptions } = req.body;
    
    if (!subscriptions || !Array.isArray(subscriptions)) {
      return res.status(400).json({ error: 'Subscriptions array required' });
    }

    const totalMonthly = subscriptions.reduce((sum, sub) => sum + (sub.cost || 0), 0);
    const totalYearly = totalMonthly * 12;
    
    res.json({
      success: true,
      monthly: totalMonthly,
      yearly: totalYearly,
      subscriptionCount: subscriptions.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Savings calculation error:', error);
    res.status(500).json({ error: 'Failed to calculate savings', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🗡️ SubSlayer Backend running on port ${PORT}`);
});
