#!/usr/bin/env node

/**
 * SubSlayer Backend Test Script
 * Tests core functionality without requiring API keys
 */

const fs = require('fs');
const path = require('path');

console.log('🗡️ SubSlayer Backend Tests\n');
console.log('=' .repeat(50));

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passed++;
  } catch (error) {
    console.log(`❌ ${name}`);
    console.log(`   Error: ${error.message}`);
    failed++;
  }
}

// Test subscription detector
test('Subscription Detector - Load module', () => {
  const detector = require('./src/services/subscriptionDetector');
  if (!detector.detectSubscriptions) throw new Error('detectSubscriptions not found');
});

test('Subscription Detector - Parse CSV', () => {
  const detector = require('./src/services/subscriptionDetector');
  const csvData = fs.readFileSync(path.join(__dirname, '../docs/sample-transactions.csv'), 'utf8');
  const transactions = detector.parseCSV(csvData);
  if (transactions.length === 0) throw new Error('No transactions parsed');
  if (transactions.length !== 23) throw new Error(`Expected 23 transactions, got ${transactions.length}`);
});

test('Subscription Detector - Detect from transactions', () => {
  const detector = require('./src/services/subscriptionDetector');
  const csvData = fs.readFileSync(path.join(__dirname, '../docs/sample-transactions.csv'), 'utf8');
  const transactions = detector.parseCSV(csvData);
  const subscriptions = detector.detectFromTransactions(transactions);
  if (subscriptions.length === 0) throw new Error('No subscriptions detected');
  console.log(`   Found ${subscriptions.length} recurring subscriptions`);
});

test('Subscription Detector - Billing cycle inference', () => {
  const detector = require('./src/services/subscriptionDetector');
  const dates = ['2026-03-01', '2026-04-01', '2026-05-01'];
  const cycle = detector.inferBillingCycle(dates);
  if (cycle !== 'monthly') throw new Error(`Expected monthly, got ${cycle}`);
});

// Test cancellation generator
test('Cancellation Generator - Load module', () => {
  const generator = require('./src/services/cancellationGenerator');
  if (!generator.generate) throw new Error('generate not found');
});

test('Cancellation Generator - Get templates', () => {
  const generator = require('./src/services/cancellationGenerator');
  const templates = generator.getTemplates();
  if (templates.length === 0) throw new Error('No templates found');
  if (templates.length < 20) throw new Error(`Expected 20+ templates, got ${templates.length}`);
  console.log(`   Loaded ${templates.length} cancellation templates`);
});

test('Cancellation Generator - Generate Netflix email', () => {
  const generator = require('./src/services/cancellationGenerator');
  const subscription = { service: 'Netflix', cost: 15.99, accountId: 'test123' };
  const email = generator.generate(subscription, { name: 'Test User', email: 'test@example.com' });
  if (!email.to) throw new Error('No recipient');
  if (!email.subject) throw new Error('No subject');
  if (!email.body) throw new Error('No body');
  if (!email.body.includes('Test User')) throw new Error('Template variables not filled');
});

test('Cancellation Generator - Generate Adobe email (hard difficulty)', () => {
  const generator = require('./src/services/cancellationGenerator');
  const subscription = { service: 'Adobe', cost: 54.99 };
  const email = generator.generate(subscription, { name: 'Test User', email: 'test@example.com' });
  if (email.difficulty !== 'hard') throw new Error('Adobe should be hard difficulty');
  if (!email.body.includes('early termination')) throw new Error('Adobe email should mention termination fees');
});

test('Cancellation Generator - Generic template fallback', () => {
  const generator = require('./src/services/cancellationGenerator');
  const subscription = { service: 'Unknown Service XYZ', cost: 9.99 };
  const email = generator.generate(subscription, { name: 'Test User', email: 'test@example.com' });
  if (!email.body.includes('Unknown Service XYZ')) throw new Error('Generic template should use service name');
});

// Test email scanner constants
test('Email Scanner - Load module', () => {
  const scanner = require('./src/services/emailScanner');
  if (!scanner.scanGmail) throw new Error('scanGmail not found');
});

test('Email Scanner - Has subscription keywords', () => {
  const scanner = require('./src/services/emailScanner');
  if (scanner.SUBSCRIPTION_KEYWORDS.length === 0) throw new Error('No keywords defined');
  if (!scanner.SUBSCRIPTION_KEYWORDS.includes('subscription')) throw new Error('Missing keyword: subscription');
  console.log(`   Loaded ${scanner.SUBSCRIPTION_KEYWORDS.length} keywords`);
});

test('Email Scanner - Has known services', () => {
  const scanner = require('./src/services/emailScanner');
  if (scanner.KNOWN_SERVICES.length === 0) throw new Error('No services defined');
  if (!scanner.KNOWN_SERVICES.includes('Netflix')) throw new Error('Missing service: Netflix');
  if (!scanner.KNOWN_SERVICES.includes('Spotify')) throw new Error('Missing service: Spotify');
  console.log(`   Loaded ${scanner.KNOWN_SERVICES.length} known services`);
});

// Summary
console.log('\n' + '='.repeat(50));
console.log(`\nResults: ${passed} passed, ${failed} failed\n`);

if (failed === 0) {
  console.log('🎉 All tests passed! Backend is ready.\n');
  process.exit(0);
} else {
  console.log('⚠️  Some tests failed. Check errors above.\n');
  process.exit(1);
}
