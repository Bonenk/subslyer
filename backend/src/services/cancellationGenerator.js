/**
 * Cancellation Email Generator
 * Generates personalized cancellation emails for various subscription services
 */

// Cancellation email templates for different services
const TEMPLATES = {
  netflix: {
    serviceName: 'Netflix',
    difficulty: 'easy',
    email: 'cancel@netflix.com',
    subject: 'Cancel My Netflix Subscription',
    template: `Dear Netflix Support,

I would like to cancel my Netflix subscription effective immediately.

Account Information:
- Account Holder: {{userName}}
- Email: {{userEmail}}
- Account ID: {{accountId}}

Please confirm the cancellation and ensure no further charges will be made to my account.

Thank you,
{{userName}}`
  },
  
  spotify: {
    serviceName: 'Spotify',
    difficulty: 'easy',
    email: 'support@spotify.com',
    subject: 'Subscription Cancellation Request',
    template: `Hello Spotify Team,

Please cancel my Spotify Premium subscription immediately.

My Account Details:
- Username: {{userName}}
- Email: {{userEmail}}
- Subscription: Spotify Premium

I understand I will retain access until the end of my current billing period.

Best regards,
{{userName}}`
  },
  
  amazon_prime: {
    serviceName: 'Amazon Prime',
    difficulty: 'medium',
    email: 'amazon-prime-support@amazon.com',
    subject: 'Cancel Amazon Prime Membership',
    template: `Dear Amazon Prime Support,

I am writing to cancel my Amazon Prime membership.

Account Information:
- Name: {{userName}}
- Email: {{userEmail}}
- Phone: {{userPhone}}

Please process this cancellation immediately and confirm via email. I do not want my membership to renew.

Thank you,
{{userName}}`
  },
  
  adobe: {
    serviceName: 'Adobe Creative Cloud',
    difficulty: 'hard',
    email: 'support@adobe.com',
    subject: 'URGENT: Cancel Adobe Creative Cloud Subscription',
    template: `Dear Adobe Support,

I am requesting immediate cancellation of my Adobe Creative Cloud subscription.

Account Details:
- Name: {{userName}}
- Email: {{userEmail}}
- Adobe ID: {{accountId}}

IMPORTANT: I am aware of Adobe's cancellation policy. If there are any early termination fees, please inform me BEFORE processing. However, I still wish to proceed with cancellation.

Please confirm:
1. Cancellation date
2. Any final charges
3. Confirmation number

I expect this to be processed within 24 hours.

Regards,
{{userName}}`
  },
  
  gym: {
    serviceName: 'Gym Membership',
    difficulty: 'hard',
    email: 'membership@gym.com',
    subject: 'Membership Cancellation - {{userName}}',
    template: `Dear Gym Management,

I am formally requesting cancellation of my gym membership, effective immediately.

Member Information:
- Name: {{userName}}
- Member ID: {{accountId}}
- Email: {{userEmail}}
- Phone: {{userPhone}}

Per my membership agreement, I am providing {{noticePeriod}} days notice. Please confirm:
1. Final membership date
2. Any outstanding balance
3. Cancellation confirmation number

Please send written confirmation within 5 business days.

Sincerely,
{{userName}}
{{date}}`
  },
  
  microsoft_365: {
    serviceName: 'Microsoft 365',
    difficulty: 'easy',
    email: 'support@microsoft.com',
    subject: 'Cancel Microsoft 365 Subscription',
    template: `Hello Microsoft Support,

Please cancel my Microsoft 365 subscription.

Account Information:
- Name: {{userName}}
- Email: {{userEmail}}
- Microsoft Account: {{accountId}}

Please confirm cancellation and that no future charges will occur.

Thank you,
{{userName}}`
  },
  
  hulu: {
    serviceName: 'Hulu',
    difficulty: 'easy',
    email: 'support@hulu.com',
    subject: 'Hulu Subscription Cancellation',
    template: `Hi Hulu Team,

I would like to cancel my Hulu subscription.

Account Details:
- Name: {{userName}}
- Email: {{userEmail}}

Please confirm the cancellation and my access end date.

Thanks,
{{userName}}`
  },
  
  disney_plus: {
    serviceName: 'Disney+',
    difficulty: 'easy',
    email: 'support@disneyplus.com',
    subject: 'Cancel Disney+ Subscription',
    template: `Dear Disney+ Support,

Please cancel my Disney+ subscription effective immediately.

Account Information:
- Name: {{userName}}
- Email: {{userEmail}}

Confirm cancellation via email.

Thank you,
{{userName}}`
  },
  
  new_york_times: {
    serviceName: 'New York Times',
    difficulty: 'medium',
    email: 'support@nytimes.com',
    subject: 'Subscription Cancellation Request',
    template: `Dear New York Times Customer Service,

I wish to cancel my digital subscription to The New York Times.

Subscriber Information:
- Name: {{userName}}
- Email: {{userEmail}}
- Account Number: {{accountId}}

Please cancel effective immediately and confirm no further charges.

Regards,
{{userName}}`
  },
  
  audible: {
    serviceName: 'Audible',
    difficulty: 'easy',
    email: 'support@audible.com',
    subject: 'Cancel Audible Membership',
    template: `Hello Audible Support,

Please cancel my Audible membership.

Account Details:
- Name: {{userName}}
- Email: {{userEmail}}
- Member Since: {{memberSince}}

Confirm cancellation and any remaining credits.

Thank you,
{{userName}}`
  },
  
  planet_fitness: {
    serviceName: 'Planet Fitness',
    difficulty: 'hard',
    email: 'customercare@planetfitness.com',
    subject: 'Membership Cancellation - {{accountId}}',
    template: `Dear Planet Fitness,

I am requesting cancellation of my Planet Fitness membership.

Member Details:
- Name: {{userName}}
- Member ID: {{accountId}}
- Home Club: {{homeClub}}
- Email: {{userEmail}}

I understand your cancellation policy and am providing proper notice. Please send written confirmation of cancellation within 10 business days.

Sincerely,
{{userName}}
{{date}}`
  },
  
  classpass: {
    serviceName: 'ClassPass',
    difficulty: 'medium',
    email: 'support@classpass.com',
    subject: 'Cancel ClassPass Membership',
    template: `Hi ClassPass Team,

Please cancel my ClassPass membership immediately.

Account Information:
- Name: {{userName}}
- Email: {{userEmail}}

Confirm cancellation and final billing date.

Thanks,
{{userName}}`
  },
  
  dropbox: {
    serviceName: 'Dropbox',
    difficulty: 'easy',
    email: 'support@dropbox.com',
    subject: 'Dropbox Plus/Professional Cancellation',
    template: `Dear Dropbox Support,

I would like to cancel my Dropbox paid subscription.

Account:
- Name: {{userName}}
- Email: {{userEmail}}

Please downgrade to free plan and confirm no future charges.

Thank you,
{{userName}}`
  },
  
  icloud: {
    serviceName: 'iCloud+',
    difficulty: 'easy',
    email: 'support@apple.com',
    subject: 'Cancel iCloud+ Storage Plan',
    template: `Dear Apple Support,

Please cancel my iCloud+ storage subscription.

Apple ID: {{userEmail}}
Name: {{userName}}

Confirm cancellation via email.

Regards,
{{userName}}`
  },
  
  google_one: {
    serviceName: 'Google One',
    difficulty: 'easy',
    email: 'support@google.com',
    subject: 'Google One Cancellation',
    template: `Hello Google Support,

Cancel my Google One subscription please.

Account: {{userEmail}}
Name: {{userName}}

Thank you,
{{userName}}`
  },
  
  linkedin_premium: {
    serviceName: 'LinkedIn Premium',
    difficulty: 'easy',
    email: 'premium-support@linkedin.com',
    subject: 'LinkedIn Premium Cancellation',
    template: `Dear LinkedIn,

Please cancel my LinkedIn Premium subscription.

Account:
- Name: {{userName}}
- Email: {{userEmail}}
- Profile: {{profileUrl}}

Confirm cancellation.

Best,
{{userName}}`
  },
  
  grammarly: {
    serviceName: 'Grammarly',
    difficulty: 'easy',
    email: 'support@grammarly.com',
    subject: 'Cancel Grammarly Premium',
    template: `Hi Grammarly Team,

Cancel my Grammarly Premium subscription.

Account: {{userEmail}}
Name: {{userName}}

Thanks,
{{userName}}`
  },
  
  notion: {
    serviceName: 'Notion',
    difficulty: 'easy',
    email: 'team@notion.so',
    subject: 'Notion Plus Cancellation',
    template: `Hello Notion,

Please cancel my Notion Plus/Team subscription.

Workspace: {{workspaceName}}
Email: {{userEmail}}
Name: {{userName}}

Confirm cancellation.

Thank you,
{{userName}}`
  },
  
  canva: {
    serviceName: 'Canva Pro',
    difficulty: 'easy',
    email: 'support@canva.com',
    subject: 'Cancel Canva Pro',
    template: `Dear Canva Support,

Cancel my Canva Pro subscription.

Account: {{userEmail}}
Name: {{userName}}

Please confirm.

Regards,
{{userName}}`
  },
  
  playstation_plus: {
    serviceName: 'PlayStation Plus',
    difficulty: 'medium',
    email: 'support@playstation.com',
    subject: 'PlayStation Plus Cancellation',
    template: `Dear PlayStation Support,

Please cancel my PlayStation Plus subscription and turn off auto-renewal.

PSN ID: {{psnId}}
Email: {{userEmail}}
Name: {{userName}}

Confirm cancellation and any refund eligibility.

Thank you,
{{userName}}`
  },
  
  xbox_live: {
    serviceName: 'Xbox Live Gold',
    difficulty: 'medium',
    email: 'support@xbox.com',
    subject: 'Xbox Live Gold Cancellation',
    template: `Hello Xbox Support,

Cancel my Xbox Live Gold/Game Pass subscription.

Gamertag: {{gamertag}}
Email: {{userEmail}}
Name: {{userName}}

Please confirm.

Thanks,
{{userName}}`
  },
  
  medium: {
    serviceName: 'Medium',
    difficulty: 'easy',
    email: 'help@medium.com',
    subject: 'Medium Membership Cancellation',
    template: `Hi Medium Team,

Please cancel my Medium membership.

Account: {{userEmail}}
Name: {{userName}}

Thank you,
{{userName}}`
  },
  
  substack: {
    serviceName: 'Substack',
    difficulty: 'easy',
    email: 'support@substack.com',
    subject: 'Cancel Substack Subscriptions',
    template: `Hello Substack,

I want to cancel my paid Substack subscriptions.

Account: {{userEmail}}
Name: {{userName}}

Please confirm which subscriptions were cancelled.

Thanks,
{{userName}}`
  },
  
  hellofresh: {
    serviceName: 'HelloFresh',
    difficulty: 'medium',
    email: 'support@hellofresh.com',
    subject: 'Cancel HelloFresh Subscription',
    template: `Dear HelloFresh,

Please cancel my meal subscription immediately.

Account:
- Name: {{userName}}
- Email: {{userEmail}}
- Customer ID: {{accountId}}

Confirm cancellation and no further deliveries.

Regards,
{{userName}}`
  },
  
  peloton: {
    serviceName: 'Peloton',
    difficulty: 'medium',
    email: 'support@onepeloton.com',
    subject: 'Peloton Membership Cancellation',
    template: `Dear Peloton Support,

Cancel my Peloton All-Access Membership.

Account:
- Name: {{userName}}
- Email: {{userEmail}}
- Bike/Tread ID: {{deviceId}}

Confirm cancellation date.

Thank you,
{{userName}}`
  }
};

/**
 * Generate cancellation email for a subscription
 * @param {Object} subscription - Subscription details
 * @param {Object} userPreferences - User information and preferences
 * @returns {Object} Generated email
 */
function generate(subscription, userPreferences = {}) {
  const serviceKey = subscription.service.toLowerCase().replace(/[^a-z0-9]/g, '_');
  let template = TEMPLATES[serviceKey];
  
  // Fallback to generic template if no specific template found
  if (!template) {
    template = generateGenericTemplate(subscription.service);
  }
  
  // Fill in template variables
  const emailBody = fillTemplate(template.template, {
    userName: userPreferences.name || 'User',
    userEmail: userPreferences.email || '',
    userPhone: userPreferences.phone || '',
    accountId: subscription.accountId || 'N/A',
    date: new Date().toLocaleDateString(),
    noticePeriod: '30',
    homeClub: 'Home Club',
    memberSince: 'N/A',
    profileUrl: 'N/A',
    workspaceName: 'Workspace',
    psnId: 'PSN ID',
    gamertag: 'Gamertag',
    deviceId: 'Device ID'
  });
  
  return {
    to: template.email,
    subject: fillTemplate(template.subject, {
      userName: userPreferences.name || 'User',
      accountId: subscription.accountId || 'N/A'
    }),
    body: emailBody,
    serviceName: template.serviceName,
    difficulty: template.difficulty,
    subscriptionId: subscription.id
  };
}

/**
 * Fill template variables
 * @param {string} template - Template string
 * @param {Object} variables - Variable values
 * @returns {string} Filled template
 */
function fillTemplate(template, variables) {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }
  return result;
}

/**
 * Generate generic template for unknown services
 * @param {string} serviceName - Name of the service
 * @returns {Object} Generic template
 */
function generateGenericTemplate(serviceName) {
  return {
    serviceName: serviceName,
    difficulty: 'medium',
    email: 'support@' + serviceName.toLowerCase().replace(/\s+/g, '') + '.com',
    subject: `Cancel ${serviceName} Subscription`,
    template: `Dear ${serviceName} Support,

I would like to cancel my ${serviceName} subscription effective immediately.

Account Information:
- Name: {{userName}}
- Email: {{userEmail}}
- Account ID: {{accountId}}

Please confirm the cancellation and ensure no further charges will be made.

Thank you,
{{userName}}`
  };
}

/**
 * Get all available templates
 * @returns {Array} Array of template info
 */
function getTemplates() {
  return Object.values(TEMPLATES).map(t => ({
    serviceName: t.serviceName,
    difficulty: t.difficulty,
    email: t.email
  }));
}

module.exports = {
  generate,
  getTemplates,
  TEMPLATES
};
