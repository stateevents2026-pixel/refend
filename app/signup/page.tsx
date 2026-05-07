'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('USD');

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  ];

  useEffect(() => {
    const amt = sessionStorage.getItem('refund_amount');
    const curr = sessionStorage.getItem('selected_currency');
    if (!amt) { router.push('/'); return; }
    setRefundAmount(amt);
    if (curr) setSelectedCurrency(curr);
  }, [router]);

  const handleSubmit = async () => {
    setError('');
    if (!email || !email.includes('@')) { setError('Please enter a valid email address.'); return; }
    if (!password || password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, refundAmount: parseFloat(refundAmount) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Something went wrong.'); setLoading(false); return; }
      sessionStorage.setItem('user_email', email);
      sessionStorage.setItem('user_id', data.userId);
      router.push('/code');
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', display: 'flex', flexDirection: 'column' }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #e0e4e8', padding: '0 24px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" className="pp-logo" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', lineHeight: 1 }}>
          <img
            src="/icon.jfif"
            alt="PayPal"
            width={28}
            height={28}
            style={{ borderRadius: '6px', objectFit: 'cover', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}
          />
          <span aria-hidden="true">Pay<span>Pal</span></span>
        </Link>
        <div style={{ display: 'flex', gap: '16px' }}>
          <a href="#" className="pp-link">Help</a>
        </div>
      </header>

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }} className="fade-in">

          {refundAmount && (
            <div style={{
              background: '#fff', border: '1px solid #e0e4e8', borderRadius: '8px',
              padding: '14px 20px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <div>
                <div style={{ fontSize: '11px', color: '#6c7378', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Refund Amount</div>
                <div style={{ fontSize: '22px', fontWeight: '700', color: '#003087' }}>
                  {currencies.find(c => c.code === selectedCurrency)?.symbol || '$'}{parseFloat(refundAmount).toFixed(2)}
                </div>
              </div>
              <div style={{ background: '#e3f6f0', borderRadius: '20px', padding: '4px 12px', fontSize: '12px', color: '#00875a', fontWeight: '600' }}>
                ✓ Verified
              </div>
            </div>
          )}

          <div className="pp-card">
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <div className="pp-logo" style={{ fontSize: '32px', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', lineHeight: 1 }}>
                <img
                  src="/icon.jfif"
                  alt="PayPal"
                  width={32}
                  height={32}
                  style={{ borderRadius: '8px', objectFit: 'cover', boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }}
                />
                <span aria-hidden="true">Pay<span>Pal</span></span>
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#2c2e2f', margin: '0 0 6px' }}>Log in to your account</h2>
              <p style={{ fontSize: '13px', color: '#6c7378', margin: 0 }}>to process your refund request</p>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>Email address</label>
              <input
                type="email"
                className="pp-input"
                placeholder="email@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                autoFocus
              />
            </div>

            <div style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600' }}>Password</label>
                <a href="#" className="pp-link" style={{ fontSize: '13px' }}>Forgot password?</a>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="pp-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6c7378', padding: '4px' }}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ background: '#fde8e8', border: '1px solid #f5c6c6', borderRadius: '4px', padding: '10px 12px', marginBottom: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#d20000" style={{ flexShrink: 0, marginTop: '1px' }}><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                <span className="error-msg" style={{ margin: 0 }}>{error}</span>
              </div>
            )}

            <button
              className="pp-btn pp-btn-primary"
              onClick={handleSubmit}
              disabled={loading}
              style={{ marginTop: '8px', marginBottom: '16px' }}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite' }}>
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Logging in...
                </span>
              ) : 'Log In & Continue'}
            </button>

            <div className="divider">New to PayPal?</div>

            <button
              className="pp-btn pp-btn-outline"
              onClick={handleSubmit}
              disabled={loading}
            >
              Create an Account
            </button>

            <p style={{ textAlign: 'center', fontSize: '11px', color: '#9ca3af', marginTop: '20px', lineHeight: '1.6' }}>
              By clicking "Log In", you agree to our{' '}
              <a href="#" className="pp-link" style={{ fontSize: '11px' }}>User Agreement</a> and{' '}
              <a href="#" className="pp-link" style={{ fontSize: '11px' }}>Privacy Policy</a>.
            </p>
          </div>
        </div>
      </main>

      <footer style={{ background: '#fff', borderTop: '1px solid #e0e4e8', padding: '16px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap', marginBottom: '8px' }}>
          {['Privacy', 'Legal', 'Contact', 'Fees'].map(item => (
            <a key={item} href="#" className="pp-link" style={{ fontSize: '12px', color: '#6c7378' }}>{item}</a>
          ))}
        </div>
        <p style={{ margin: 0, fontSize: '11px', color: '#9ca3af' }}>© 2024 PayPal, Inc. All rights reserved.</p>
      </footer>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
