#!/usr/bin/env node

/**
 * SubSlayer Demo Script
 * Shows the backend functionality in action
 */

const detector = require('./src/services/subscriptionDetector');
const generator = require('./src/services/cancellationGenerator');
const fs = require('fs');
const path = require('path');

console.log('\n🗡️ SubSlayer Demo\n');
console.log('=' .repeat(60));

// Demo 1: CSV Transaction Analysis
console.log('\n📊 Demo 1: Bank Transaction Analysis\n');
console.log('-'.repeat(60));

const csvData = fs.readFileSync(path.join(__dirname, '../docs/sample-transactions.csv'), 'utf8');
const transactions = detector.parseCSV(csvData);
console.log(`Parsed ${transactions.length} transactions from CSV`);

const subscriptions = detector.detectFromTransactions(transactions);
console.log(`\n🔍 Detected ${subscriptions.length} recurring subscriptions:\n`);

subscriptions.forEach((sub, i) => {
  console.log(`${i + 1}. ${sub.service}`);
  console.log(`   💰 $${sub.cost}/${sub.billingCycle === 'monthly' ? 'mo' : 'yr'}`);
  console.log(`   📊 ${sub.transactionCount} transactions found`);
  console.log(`   🎯 Confidence: ${sub.confidence}%`);
  console.log('');
});

// Calculate total savings
const monthlyTotal = subscriptions
  .filter(s => s.billingCycle === 'monthly')
  .reduce((sum, s) => sum + s.cost, 0);
const yearlyTotal = monthlyTotal * 12;

console.log('💰 POTENTIAL SAVINGS:');
console.log(`   $${monthlyTotal.toFixed(2)}/month`);
console.log(`   $${yearlyTotal.toFixed(2)}/year`);

// Demo 2: Cancellation Email Generation
console.log('\n\n✉️ Demo 2: Cancellation Email Generation\n');
console.log('-'.repeat(60));

const sampleSub = subscriptions[0];
console.log(`Generating cancellation email for: ${sampleSub.service}\n`);

const email = generator.generate(sampleSub, {
  name: 'John Doe',
  email: 'john.doe@example.com',
  phone: '555-123-4567'
});

console.log(`To: ${email.to}`);
console.log(`Subject: ${email.subject}`);
console.log(`Difficulty: ${email.difficulty}`);
console.log('\nEmail Body:');
console.log('-'.repeat(60));
console.log(email.body);
console.log('-'.repeat(60));

// Demo 3: Template Library
console.log('\n\n📚 Demo 3: Cancellation Template Library\n');
console.log('-'.repeat(60));

const templates = generator.getTemplates();
const byDifficulty = {
  easy: templates.filter(t => t.difficulty === 'easy'),
  medium: templates.filter(t => t.difficulty === 'medium'),
  hard: templates.filter(t => t.difficulty === 'hard')
};

console.log(`Total Templates: ${templates.length}\n`);
console.log(`🟢 Easy: ${byDifficulty.easy.length} services`);
console.log(`🟡 Medium: ${byDifficulty.medium.length} services`);
console.log(`🔴 Hard: ${byDifficulty.hard.length} services\n`);

console.log('Sample templates by difficulty:');
console.log('\nEasy cancellations:');
byDifficulty.easy.slice(0, 5).forEach(t => console.log(`  • ${t.serviceName}`));

console.log('\nMedium cancellations:');
byDifficulty.medium.slice(0, 5).forEach(t => console.log(`  • ${t.serviceName}`));

console.log('\nHard cancellations:');
byDifficulty.hard.slice(0, 5).forEach(t => console.log(`  • ${t.serviceName}`));

console.log('\n' + '='.repeat(60));
console.log('\n✅ Demo complete!\n');
console.log('Next steps:');
console.log('  1. Start backend: npm run dev');
console.log('  2. Open frontend: npm start (in frontend directory)');
console.log('  3. View landing page: open ../landing-page/index.html');
console.log('');
