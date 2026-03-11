const { KNOWN_SERVICES } = require('./emailScanner');

// Regex patterns for detecting subscription info
const PATTERNS = {
  price: /\$([\d,]+\.?\d*)\s*(?:per\s*)?(month|mo|year|yr|annual|monthly)?/i,
  renewal: /(?:renewal|renews|next\s*billing)\s*(?:date)?[:\s]+([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i,
  account: /(?:account|member)\s*(?:id|number)?[:\s]+([A-Z0-9\-]+)/i,
  service: new RegExp(`(${KNOWN_SERVICES.join('|')})`, 'i')
};

/**
 * Detect subscriptions from email data
 * @param {Array} emails - Array of email objects
 * @returns {Array} Detected subscriptions
 */
function detectSubscriptions(emails) {
  const subscriptions = [];
  const seenServices = new Map();

  for (const email of emails) {
    const detected = extractSubscriptionFromEmail(email);
    
    if (detected && !seenServices.has(detected.service.toLowerCase())) {
      subscriptions.push(detected);
      seenServices.set(detected.service.toLowerCase(), true);
    }
  }

  return subscriptions;
}

/**
 * Extract subscription details from a single email
 * @param {Object} email - Email object
 * @returns {Object|null} Subscription object or null
 */
function extractSubscriptionFromEmail(email) {
  const { subject, body, from, date } = email;
  const text = `${subject} ${body}`.toLowerCase();
  
  // Check if this is likely a subscription email
  const isSubscriptionEmail = text.includes('subscription') || 
                              text.includes('renewal') || 
                              text.includes('billing') ||
                              text.includes('payment confirmation');

  if (!isSubscriptionEmail) return null;

  // Try to identify the service
  let service = null;
  for (const knownService of KNOWN_SERVICES) {
    if (text.includes(knownService.toLowerCase())) {
      service = knownService;
      break;
    }
  }

  // If no known service, try to extract from sender
  if (!service) {
    const senderMatch = from.match(/(?:noreply|billing|accounts)@([^.]+)/i);
    if (senderMatch) {
      service = senderMatch[1].charAt(0).toUpperCase() + senderMatch[1].slice(1);
    } else {
      service = 'Unknown Service';
    }
  }

  // Extract price
  const priceMatch = text.match(PATTERNS.price);
  const cost = priceMatch ? parseFloat(priceMatch[1].replace(',', '')) : null;
  const billingCycle = priceMatch && priceMatch[2] ? priceMatch[2].toLowerCase() : 'month';

  // Extract renewal date
  const renewalMatch = text.match(PATTERNS.renewal);
  const nextBilling = renewalMatch ? renewalMatch[1] : null;

  // Extract account ID
  const accountMatch = text.match(PATTERNS.account);
  const accountId = accountMatch ? accountMatch[1] : null;

  return {
    id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    service,
    cost,
    billingCycle: billingCycle === 'year' || billingCycle === 'annual' || billingCycle === 'yr' ? 'yearly' : 'monthly',
    nextBilling,
    accountId,
    source: 'email',
    emailId: email.id,
    detectedAt: new Date().toISOString(),
    confidence: calculateConfidence(service, cost, email)
  };
}

/**
 * Calculate confidence score for subscription detection
 * @param {string} service - Service name
 * @param {number} cost - Detected cost
 * @param {Object} email - Email object
 * @returns {number} Confidence score (0-100)
 */
function calculateConfidence(service, cost, email) {
  let score = 50;

  // Known service boosts confidence
  if (KNOWN_SERVICES.includes(service)) {
    score += 20;
  }

  // Price detected boosts confidence
  if (cost && cost > 0) {
    score += 15;
  }

  // From billing/noreply address boosts confidence
  if (email.from.toLowerCase().includes('billing') || 
      email.from.toLowerCase().includes('noreply')) {
    score += 15;
  }

  return Math.min(score, 100);
}

/**
 * Parse CSV transaction data
 * @param {string} csvData - CSV content
 * @returns {Array} Parsed transactions
 */
function parseCSV(csvData) {
  const lines = csvData.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const transactions = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length !== headers.length) continue;

    const transaction = {};
    headers.forEach((header, index) => {
      transaction[header] = values[index]?.trim();
    });

    transactions.push(transaction);
  }

  return transactions;
}

/**
 * Detect subscriptions from bank transactions
 * @param {Array} transactions - Array of transaction objects
 * @returns {Array} Detected subscriptions
 */
function detectFromTransactions(transactions) {
  const subscriptions = [];
  const recurringPatterns = new Map();

  // Group transactions by merchant
  for (const transaction of transactions) {
    const merchant = transaction.description || transaction.merchant || transaction.payee;
    const amount = Math.abs(parseFloat(transaction.amount) || 0);
    
    if (!merchant || amount === 0) continue;

    const key = `${merchant.toLowerCase()}_${amount.toFixed(2)}`;
    
    if (!recurringPatterns.has(key)) {
      recurringPatterns.set(key, {
        merchant,
        amount,
        count: 1,
        dates: [transaction.date]
      });
    } else {
      const pattern = recurringPatterns.get(key);
      pattern.count++;
      pattern.dates.push(transaction.date);
    }
  }

  // Identify recurring charges (2+ occurrences)
  for (const [key, pattern] of recurringPatterns) {
    if (pattern.count >= 2) {
      // Determine billing cycle from date patterns
      const billingCycle = inferBillingCycle(pattern.dates);
      
      subscriptions.push({
        id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        service: pattern.merchant,
        cost: pattern.amount,
        billingCycle,
        source: 'bank',
        transactionCount: pattern.count,
        detectedAt: new Date().toISOString(),
        confidence: Math.min(50 + (pattern.count * 10), 100)
      });
    }
  }

  return subscriptions;
}

/**
 * Infer billing cycle from transaction dates
 * @param {Array} dates - Array of date strings
 * @returns {string} Billing cycle ('monthly' | 'yearly' | 'weekly')
 */
function inferBillingCycle(dates) {
  if (dates.length < 2) return 'monthly';

  const dateObjects = dates.map(d => new Date(d)).filter(d => !isNaN(d));
  if (dateObjects.length < 2) return 'monthly';

  dateObjects.sort((a, b) => a - b);
  
  const intervals = [];
  for (let i = 1; i < dateObjects.length; i++) {
    const diffDays = (dateObjects[i] - dateObjects[i-1]) / (1000 * 60 * 60 * 24);
    intervals.push(diffDays);
  }

  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;

  if (avgInterval < 10) return 'weekly';
  if (avgInterval > 300) return 'yearly';
  return 'monthly';
}

module.exports = {
  detectSubscriptions,
  extractSubscriptionFromEmail,
  parseCSV,
  detectFromTransactions,
  inferBillingCycle,
  PATTERNS
};
