import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [view, setView] = useState('landing'); // landing, dashboard

  // Mock data for demo
  const mockSubscriptions = [
    { id: 1, service: 'Netflix', cost: 15.99, billingCycle: 'monthly', nextBilling: '2026-03-15', confidence: 95 },
    { id: 2, service: 'Spotify', cost: 9.99, billingCycle: 'monthly', nextBilling: '2026-03-12', confidence: 98 },
    { id: 3, service: 'Adobe Creative Cloud', cost: 54.99, billingCycle: 'monthly', nextBilling: '2026-03-20', confidence: 92 },
    { id: 4, service: 'Amazon Prime', cost: 139, billingCycle: 'yearly', nextBilling: '2027-01-15', confidence: 97 },
    { id: 5, service: 'Gym Membership', cost: 49.99, billingCycle: 'monthly', nextBilling: '2026-03-01', confidence: 85 },
    { id: 6, service: 'New York Times', cost: 17, billingCycle: 'monthly', nextBilling: '2026-03-08', confidence: 90 },
    { id: 7, service: 'Audible', cost: 14.95, billingCycle: 'monthly', nextBilling: '2026-03-18', confidence: 94 },
    { id: 8, service: 'Dropbox', cost: 11.99, billingCycle: 'monthly', nextBilling: '2026-03-22', confidence: 88 },
  ];

  const handleScanEmail = async () => {
    setScanning(true);
    // Simulate API call
    setTimeout(() => {
      setSubscriptions(mockSubscriptions);
      const monthlyTotal = mockSubscriptions
        .filter(s => s.billingCycle === 'monthly')
        .reduce((sum, s) => sum + s.cost, 0);
      const yearlyTotal = mockSubscriptions
        .filter(s => s.billingCycle === 'yearly')
        .reduce((sum, s) => sum + s.cost, 0) / 12;
      setTotalSavings(monthlyTotal + yearlyTotal);
      setScanning(false);
      setScanComplete(true);
      setView('dashboard');
    }, 2000);
  };

  const handleCSVUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setScanning(true);
      // Simulate CSV processing
      setTimeout(() => {
        setSubscriptions(mockSubscriptions.slice(0, 5));
        setTotalSavings(98.96);
        setScanning(false);
        setScanComplete(true);
        setView('dashboard');
      }, 1500);
    }
  };

  return (
    <div className="App">
      {view === 'landing' ? (
        <LandingView 
          onScanEmail={handleScanEmail}
          onCSVUpload={handleCSVUpload}
          scanning={scanning}
        />
      ) : (
        <DashboardView 
          subscriptions={subscriptions}
          totalSavings={totalSavings}
          onBack={() => setView('landing')}
        />
      )}
    </div>
  );
}

function LandingView({ onScanEmail, onCSVUpload, scanning }) {
  return (
    <div className="landing-view">
      <header className="app-header">
        <h1>🗡️ SubSlayer</h1>
        <p>Find and cancel subscriptions you forgot about</p>
      </header>

      <main className="landing-main">
        <div className="scan-options">
          <div className="scan-card">
            <h2>📧 Scan Gmail</h2>
            <p>Connect your Gmail to find all subscription confirmation emails</p>
            <button 
              className="scan-button gmail"
              onClick={onScanEmail}
              disabled={scanning}
            >
              {scanning ? 'Scanning...' : 'Connect Gmail'}
            </button>
          </div>

          <div className="scan-card">
            <h2>📊 Upload Bank Statements</h2>
            <p>Upload CSV from your bank to find recurring charges</p>
            <label className="scan-button bank">
              {scanning ? 'Processing...' : 'Upload CSV'}
              <input 
                type="file" 
                accept=".csv"
                onChange={onCSVUpload}
                disabled={scanning}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>

        <div className="security-note">
          🔒 Bank-level security • Read-only access • Delete anytime
        </div>
      </main>
    </div>
  );
}

function DashboardView({ subscriptions, totalSavings, onBack }) {
  const [selectedSub, setSelectedSub] = useState(null);
  const [generatedEmail, setGeneratedEmail] = useState(null);

  const monthlySavings = subscriptions
    .filter(s => s.billingCycle === 'monthly')
    .reduce((sum, s) => sum + s.cost, 0);
  
  const yearlySavings = monthlySavings * 12;

  const handleGenerateCancel = (subscription) => {
    setSelectedSub(subscription);
    // Simulate email generation
    setGeneratedEmail({
      to: `support@${subscription.service.toLowerCase().replace(/\s+/g, '')}.com`,
      subject: `Cancel ${subscription.service} Subscription`,
      body: `Dear ${subscription.service} Support,\n\nI would like to cancel my subscription effective immediately.\n\nAccount: user@email.com\nName: User\n\nPlease confirm cancellation.\n\nThank you`
    });
  };

  return (
    <div className="dashboard-view">
      <header className="app-header dashboard-header">
        <button className="back-button" onClick={onBack}>← Back</button>
        <h1>🗡️ Your Subscriptions</h1>
      </header>

      <div className="savings-hero">
        <div className="savings-amount">
          <span className="dollar-sign">$</span>
          {yearlySavings.toFixed(2)}
        </div>
        <div className="savings-label">Potential Yearly Savings</div>
        <div className="savings-monthly">${monthlySavings.toFixed(2)}/month</div>
      </div>

      <div className="subscriptions-list">
        <h2>Found {subscriptions.length} Subscriptions</h2>
        {subscriptions.map(sub => (
          <div key={sub.id} className="subscription-card">
            <div className="sub-header">
              <h3>{sub.service}</h3>
              <div className="sub-cost">${sub.cost}/{sub.billingCycle === 'monthly' ? 'mo' : 'yr'}</div>
            </div>
            <div className="sub-details">
              <span>Next billing: {sub.nextBilling}</span>
              <span className="confidence">Confidence: {sub.confidence}%</span>
            </div>
            <button 
              className="cancel-button"
              onClick={() => handleGenerateCancel(sub)}
            >
              ✉️ Generate Cancellation Email
            </button>
          </div>
        ))}
      </div>

      {generatedEmail && (
        <div className="email-modal">
          <div className="email-content">
            <h3>Cancellation Email for {selectedSub?.service}</h3>
            <div className="email-field">
              <label>To:</label>
              <input type="text" value={generatedEmail.to} readOnly />
            </div>
            <div className="email-field">
              <label>Subject:</label>
              <input type="text" value={generatedEmail.subject} readOnly />
            </div>
            <div className="email-field">
              <label>Body:</label>
              <textarea value={generatedEmail.body} readOnly rows={8} />
            </div>
            <div className="email-actions">
              <button className="copy-button" onClick={() => navigator.clipboard.writeText(generatedEmail.body)}>
                📋 Copy to Clipboard
              </button>
              <button className="close-button" onClick={() => setGeneratedEmail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
