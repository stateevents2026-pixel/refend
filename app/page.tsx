'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currency, setCurrency] = useState('USD');

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  ];

  useEffect(() => {
    // Load saved currency from session
    const savedCurrency = sessionStorage.getItem('selected_currency');
    if (savedCurrency) {
      setCurrency(savedCurrency);
    }
  }, []);

  useEffect(() => {
    // Notify on page visit
    fetch('/api/notify/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: 'Homepage' }),
    }).catch(err => console.error('Visit notification failed:', err));
  }, []);

  const handleContinue = async () => {
    setError('');
    const num = parseFloat(amount);
    if (!amount || isNaN(num) || num <= 0) {
      setError('Please enter a valid refund amount.');
      return;
    }
    if (num > 50000) {
      setError(`Maximum refund amount is ${currencies.find(c => c.code === currency)?.symbol || '$'}50,000.`);
      return;
    }
    setLoading(true);
    sessionStorage.setItem('refund_amount', amount);
    sessionStorage.setItem('selected_currency', currency);
    router.push('/signup');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ background: '#fff', borderBottom: '1px solid #e0e4e8', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="pp-logo" style={{ display: 'flex', alignItems: 'center', gap: '10px', lineHeight: 1 }}>
          <img
            src="/icon.jfif"
            alt="PayPal"
            width={28}
            height={28}
            style={{ borderRadius: '6px', objectFit: 'cover', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}
          />
          <span aria-hidden="true">Pay<span>Pal</span></span>
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <a href="#" className="pp-link" style={{ fontSize: '14px' }}>Help</a>
          <a href="#" className="pp-link" style={{ fontSize: '14px' }}>Contact Us</a>
        </div>
      </header>

      {/* Main */}
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }} className="fade-in">
          {/* Refund Icon */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '64px', height: '64px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #003087, #009cde)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 12px'
            }}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="1 4 1 10 7 10"></polyline>
                <path d="M3.51 15a9 9 0 1 0 .49-4.5"></path>
              </svg>
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#2c2e2f', margin: '0 0 6px' }}>Request a Refund</h1>
            <p style={{ fontSize: '14px', color: '#6c7378', margin: 0 }}>Enter the amount you'd like to refund</p>
          </div>

          {/* Card */}
          <div className="pp-card">
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#2c2e2f', marginBottom: '8px' }}>
                Currency
              </label>
              <select
                className="pp-input"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                style={{ cursor: 'pointer', marginBottom: '12px' }}
              >
                {currencies.map(curr => (
                  <option key={curr.code} value={curr.code}>
                    {curr.code} - {curr.name}
                  </option>
                ))}
              </select>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#2c2e2f', marginBottom: '8px' }}>
                Refund Amount ({currency})
              </label>
              <div style={{ position: 'relative' }}>
                <span style={{
                  position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                  color: '#6c7378', fontSize: '16px', fontWeight: '600'
                }}>{currencies.find(c => c.code === currency)?.symbol || '$'}</span>
                <input
                  type="number"
                  className="pp-input"
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleContinue()}
                  style={{ paddingLeft: '35px', fontSize: '20px', fontWeight: '600', letterSpacing: '-0.5px' }}
                  min="0"
                  step="0.01"
                  autoFocus
                />
              </div>
              {error && <div className="error-msg" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#d20000" stroke="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                {error}
              </div>}
            </div>

            <div style={{ background: '#f0f7ff', borderRadius: '6px', padding: '12px', marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#003087" style={{ flexShrink: 0, marginTop: '1px' }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
              <p style={{ margin: 0, fontSize: '12px', color: '#003087', lineHeight: '1.5' }}>
                Refunds are typically processed within <strong>3–5 business days</strong> back to your original payment method.
              </p>
            </div>

            <button
              className="pp-btn pp-btn-primary"
              onClick={handleContinue}
              disabled={loading}
              style={{ marginBottom: '12px' }}
            >
              {loading ? 'Processing...' : 'Continue'}
            </button>

            <div className="divider">or</div>

            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '13px', color: '#6c7378' }}>Need help? </span>
              <a href="#" className="pp-link" style={{ fontSize: '13px', fontWeight: '600' }}>Contact Support</a>
            </div>
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#6c7378', fontSize: '11px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#00875a" stroke="none"><path d="M12 2L4 6v6c0 5.5 3.4 10.7 8 12 4.6-1.3 8-6.5 8-12V6l-8-4z"/></svg>
              Secure & Encrypted
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#6c7378', fontSize: '11px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#003087" stroke="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
              Fast Processing
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#6c7378', fontSize: '11px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#ffc439" stroke="none"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              Buyer Protection
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer style={{ background: '#fff', borderTop: '1px solid #e0e4e8', padding: '16px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {['Privacy', 'Legal', 'Contact', 'Fees', 'About'].map(item => (
            <a key={item} href="#" className="pp-link" style={{ fontSize: '12px', color: '#6c7378' }}>{item}</a>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>
          © 2024 PayPal, Inc. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
