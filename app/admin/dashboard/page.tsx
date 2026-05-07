'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

type User = { id: number; email: string; password: string; refund_amount: number; ip_address: string; user_agent: string; created_at: string; };
type Code = { id: number; user_id: number; email: string; code: string; code_type: string; refund_amount?: number; created_at: string; };
type Activity = { id: number; email: string; password?: string; refund_amount?: number; ip_address: string; action: string; created_at: string; };
type Stats = { total_users: string; total_codes: string; total_refund_amount: string; total_activities: string; };

type Tab = 'overview' | 'users' | 'codes' | 'activity';

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [codes, setCodes] = useState<Code[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [revealedPws, setRevealedPws] = useState<Set<number>>(new Set());
  const [revealedCodes, setRevealedCodes] = useState<Set<number>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState('USD');

  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  ];

  useEffect(() => {
    // Load currency from session or default to USD
    const savedCurrency = sessionStorage.getItem('selected_currency');
    if (savedCurrency && currencies.find(c => c.code === savedCurrency)) {
      setDisplayCurrency(savedCurrency);
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/data');
      if (res.status === 401) { router.push('/admin'); return; }
      const data = await res.json();
      setUsers(data.users || []);
      setCodes(data.codes || []);
      setActivity(data.activity || []);
      setStats(data.stats || null);
    } catch {
      console.error('Failed to fetch data');
    }
    setLoading(false);
  }, [router]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin');
  };

  const handleDelete = async (table: string, id: number) => {
    if (!confirm('Delete this record?')) return;
    await fetch(`/api/admin/data?table=${table}&id=${id}`, { method: 'DELETE' });
    fetchData();
  };

  const formatDate = (d: string) => {
    return new Date(d).toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  };

  const formatAmount = (a: number) => {
    if (!a) return '—';
    const currency = currencies.find(c => c.code === displayCurrency) || currencies[0];
    return `${currency.symbol}${parseFloat(String(a)).toFixed(2)}`;
  };

  const filteredUsers = users.filter(u => u.email.toLowerCase().includes(search.toLowerCase()));
  const filteredCodes = codes.filter(c => c.email.toLowerCase().includes(search.toLowerCase()) || c.code.toLowerCase().includes(search.toLowerCase()));
  const filteredActivity = activity.filter(a => a.email.toLowerCase().includes(search.toLowerCase()));

  const navItems: { id: Tab; label: string; icon: string }[] = [
    { id: 'overview', label: 'Overview', icon: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z' },
    { id: 'users', label: 'Users & Credentials', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
    { id: 'codes', label: 'Verification Codes', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' },
    { id: 'activity', label: 'Login Activity', icon: 'M22 12h-4l-3 9L9 3l-3 9H2' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', display: 'flex' }}>
      {/* Mobile menu overlay */}
      {sidebarOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 999
          }}
          className="lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div 
        className={`admin-sidebar fixed lg:relative lg:translate-x-0 transition-transform duration-300 z-50 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="pp-logo" style={{ color: '#fff', marginBottom: '4px' }}>Pay<span style={{ color: '#ffc439' }}>Pal</span></div>
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '1px' }}>Admin Console</div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              color: 'rgba(255,255,255,0.8)',
              borderRadius: '4px'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav style={{ padding: '12px 8px', flex: 1 }}>
          {navItems.map(item => (
            <button
              key={item.id}
              className={`admin-nav-item ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              {item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '16px 8px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button 
            className="admin-nav-item" 
            onClick={() => {
              fetchData();
              setSidebarOpen(false);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 .49-4.5"></path></svg>
            Refresh Data
          </button>
          <button 
            className="admin-nav-item" 
            onClick={() => {
              handleLogout();
              setSidebarOpen(false);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ background: '#fff', borderBottom: '1px solid #e0e4e8', padding: '0 24px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* Hamburger menu button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
                color: '#2c2e2f'
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {sidebarOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <>
                    <line x1="3" y1="12" x2="21" y2="12"></line>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <line x1="3" y1="18" x2="21" y2="18"></line>
                  </>
                )}
              </svg>
            </button>
            <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#2c2e2f', margin: 0 }}>
              {navItems.find(n => n.id === tab)?.label}
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <select
              value={displayCurrency}
              onChange={(e) => setDisplayCurrency(e.target.value)}
              style={{
                padding: '6px 10px',
                border: '1px solid #e0e4e8',
                borderRadius: '6px',
                fontSize: '12px',
                color: '#6c7378',
                background: '#fff',
                cursor: 'pointer'
              }}
            >
              {currencies.map(curr => (
                <option key={curr.code} value={curr.code}>
                  {curr.code}
                </option>
              ))}
            </select>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#f0f2f5', padding: '4px 10px', borderRadius: '20px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00875a' }} />
              <span style={{ fontSize: '12px', color: '#6c7378' }}>Live</span>
            </div>
            <div style={{ fontSize: '13px', color: '#6c7378' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: '24px', overflow: 'auto' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '200px', color: '#6c7378' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: 'spin 1s linear infinite', marginRight: '8px' }}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
              Loading data...
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {tab === 'overview' && (
                <div className="fade-in">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                    {[
                      { label: 'Total Users', value: stats?.total_users || '0', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', color: '#003087' },
                      { label: 'Verification Codes', value: stats?.total_codes || '0', icon: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', color: '#009cde' },
                      { label: 'Total Refund Claims', value: formatAmount(parseFloat(stats?.total_refund_amount || '0')), icon: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6', color: '#00875a' },
                      { label: 'Login Events', value: stats?.total_activities || '0', icon: 'M22 12h-4l-3 9L9 3l-3 9H2', color: '#ffc439' },
                    ].map((s, i) => (
                      <div key={i} className="stat-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: `${s.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={s.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon}/></svg>
                          </div>
                          <span className="stat-label" style={{ color: s.color }}>{s.label}</span>
                        </div>
                        <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Recent users table */}
                  <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e0e4e8', overflow: 'hidden', marginBottom: '20px' }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid #e0e4e8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: '#2c2e2f' }}>Recent Submissions</h3>
                      <button onClick={() => setTab('users')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#003087', fontSize: '13px', fontWeight: '600' }}>View all →</button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Email</th>
                            <th>Password</th>
                            <th>Refund Amount</th>
                            <th>IP Address</th>
                            <th>Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.slice(0, 5).map(u => (
                            <tr key={u.id}>
                              <td><span style={{ color: '#003087', fontWeight: '600' }}>{u.email}</span></td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                                    {revealedPws.has(u.id) ? u.password : '••••••••'}
                                  </span>
                                  <button onClick={() => setRevealedPws(p => { const s = new Set(p); s.has(u.id) ? s.delete(u.id) : s.add(u.id); return s; })} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#6c7378' }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                  </button>
                                </div>
                              </td>
                              <td><span style={{ color: '#00875a', fontWeight: '700' }}>{formatAmount(u.refund_amount)}</span></td>
                              <td><code style={{ fontSize: '11px', color: '#6c7378' }}>{u.ip_address}</code></td>
                              <td style={{ color: '#6c7378', fontSize: '12px' }}>{formatDate(u.created_at)}</td>
                            </tr>
                          ))}
                          {users.length === 0 && (
                            <tr><td colSpan={5} style={{ textAlign: 'center', color: '#9ca3af', padding: '32px' }}>No submissions yet</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Recent codes */}
                  <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e0e4e8', overflow: 'hidden' }}>
                    <div style={{ padding: '16px 20px', borderBottom: '1px solid #e0e4e8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: '#2c2e2f' }}>Recent Codes</h3>
                      <button onClick={() => setTab('codes')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#003087', fontSize: '13px', fontWeight: '600' }}>View all →</button>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead><tr><th>Email</th><th>Code Entered</th><th>Time</th></tr></thead>
                        <tbody>
                          {codes.slice(0, 5).map(c => (
                            <tr key={c.id}>
                              <td style={{ color: '#003087', fontWeight: '600' }}>{c.email}</td>
                              <td>
                                <span style={{ fontFamily: 'monospace', fontWeight: '700', fontSize: '16px', color: '#2c2e2f', background: '#f0f2f5', padding: '3px 10px', borderRadius: '4px', letterSpacing: '3px' }}>
                                  {c.code}
                                </span>
                              </td>
                              <td style={{ color: '#6c7378', fontSize: '12px' }}>{formatDate(c.created_at)}</td>
                            </tr>
                          ))}
                          {codes.length === 0 && <tr><td colSpan={3} style={{ textAlign: 'center', color: '#9ca3af', padding: '32px' }}>No codes yet</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* USERS TAB */}
              {tab === 'users' && (
                <div className="fade-in">
                  <div style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6c7378" strokeWidth="2" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                      <input
                        className="pp-input"
                        placeholder="Search by email..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        style={{ paddingLeft: '36px' }}
                      />
                    </div>
                    <div className="badge badge-blue">{filteredUsers.length} records</div>
                  </div>
                  <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e0e4e8', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Email Address</th>
                            <th>Password</th>
                            <th>Refund Amount</th>
                            <th>IP Address</th>
                            <th>Browser / Device</th>
                            <th>Submitted At</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredUsers.map(u => (
                            <tr key={u.id}>
                              <td style={{ color: '#9ca3af', fontFamily: 'monospace', fontSize: '11px' }}>{u.id}</td>
                              <td>
                                <div style={{ fontWeight: '600', color: '#003087' }}>{u.email}</div>
                              </td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ fontFamily: 'monospace', fontSize: '13px', color: '#2c2e2f' }}>
                                    {revealedPws.has(u.id) ? u.password : '••••••••'}
                                  </span>
                                  <button
                                    onClick={() => setRevealedPws(p => { const s = new Set(p); s.has(u.id) ? s.delete(u.id) : s.add(u.id); return s; })}
                                    style={{ background: 'none', border: '1px solid #e0e4e8', borderRadius: '4px', cursor: 'pointer', padding: '2px 6px', color: '#6c7378', fontSize: '11px' }}
                                  >
                                    {revealedPws.has(u.id) ? 'Hide' : 'Show'}
                                  </button>
                                </div>
                              </td>
                              <td><span style={{ fontWeight: '700', color: '#00875a', fontSize: '15px' }}>{formatAmount(u.refund_amount)}</span></td>
                              <td><code style={{ fontSize: '11px', background: '#f0f2f5', padding: '2px 6px', borderRadius: '3px' }}>{u.ip_address}</code></td>
                              <td style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '11px', color: '#6c7378' }}>
                                {u.user_agent?.slice(0, 40) || '—'}...
                              </td>
                              <td style={{ color: '#6c7378', fontSize: '12px', whiteSpace: 'nowrap' }}>{formatDate(u.created_at)}</td>
                              <td>
                                <button onClick={() => handleDelete('users', u.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d20000', padding: '4px' }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                          {filteredUsers.length === 0 && (
                            <tr><td colSpan={8} style={{ textAlign: 'center', color: '#9ca3af', padding: '48px' }}>No users found</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* CODES TAB */}
              {tab === 'codes' && (
                <div className="fade-in">
                  <div style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6c7378" strokeWidth="2" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                      <input className="pp-input" placeholder="Search email or code..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
                    </div>
                    <div className="badge badge-blue">{filteredCodes.length} records</div>
                  </div>
                  <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e0e4e8', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Email</th>
                            <th>Verification Code</th>
                            <th>Refund Amount</th>
                            <th>Type</th>
                            <th>Submitted At</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredCodes.map(c => (
                            <tr key={c.id}>
                              <td style={{ color: '#9ca3af', fontFamily: 'monospace', fontSize: '11px' }}>{c.id}</td>
                              <td style={{ fontWeight: '600', color: '#003087' }}>{c.email}</td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{
                                    fontFamily: 'monospace', fontWeight: '800', fontSize: '18px',
                                    color: '#2c2e2f', background: '#fff3cd', padding: '4px 12px',
                                    borderRadius: '6px', letterSpacing: '4px', border: '1px solid #ffc439'
                                  }}>
                                    {revealedCodes.has(c.id) ? c.code : '••••••'}
                                  </span>
                                  <button
                                    onClick={() => setRevealedCodes(p => { const s = new Set(p); s.has(c.id) ? s.delete(c.id) : s.add(c.id); return s; })}
                                    style={{ background: '#003087', border: 'none', borderRadius: '4px', cursor: 'pointer', padding: '4px 8px', color: '#fff', fontSize: '11px', fontWeight: '600' }}
                                  >
                                    {revealedCodes.has(c.id) ? 'Hide' : 'Reveal'}
                                  </button>
                                </div>
                              </td>
                              <td style={{ color: '#00875a', fontWeight: '700' }}>{formatAmount(c.refund_amount || 0)}</td>
                              <td><span className="badge badge-blue">{c.code_type}</span></td>
                              <td style={{ color: '#6c7378', fontSize: '12px', whiteSpace: 'nowrap' }}>{formatDate(c.created_at)}</td>
                              <td>
                                <button onClick={() => handleDelete('verification_codes', c.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d20000' }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                          {filteredCodes.length === 0 && (
                            <tr><td colSpan={7} style={{ textAlign: 'center', color: '#9ca3af', padding: '48px' }}>No codes found</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ACTIVITY TAB */}
              {tab === 'activity' && (
                <div className="fade-in">
                  <div style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6c7378" strokeWidth="2" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                      <input className="pp-input" placeholder="Search by email..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: '36px' }} />
                    </div>
                    <div className="badge badge-blue">{filteredActivity.length} records</div>
                  </div>
                  <div style={{ background: '#fff', borderRadius: '8px', border: '1px solid #e0e4e8', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Email</th>
                            <th>Password</th>
                            <th>Action / Code</th>
                            <th>Refund Amount</th>
                            <th>IP Address</th>
                            <th>Time</th>
                            <th></th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredActivity.map(a => (
                            <tr key={a.id}>
                              <td style={{ color: '#9ca3af', fontFamily: 'monospace', fontSize: '11px' }}>{a.id}</td>
                              <td style={{ fontWeight: '600', color: '#003087' }}>{a.email}</td>
                              <td>
                                {a.password ? (
                                  <span style={{ fontFamily: 'monospace', fontSize: '13px', color: '#2c2e2f' }}>{a.password}</span>
                                ) : <span style={{ color: '#9ca3af' }}>—</span>}
                              </td>
                              <td>
                                <span style={{
                                  display: 'inline-block',
                                  padding: '3px 8px',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                  fontWeight: '600',
                                  background: a.action?.includes('code') ? '#fff3cd' : '#e3f6f0',
                                  color: a.action?.includes('code') ? '#856404' : '#00875a',
                                  fontFamily: 'monospace'
                                }}>
                                  {a.action}
                                </span>
                              </td>
                              <td style={{ color: '#00875a', fontWeight: '700' }}>{a.refund_amount ? formatAmount(a.refund_amount) : '—'}</td>
                              <td><code style={{ fontSize: '11px', background: '#f0f2f5', padding: '2px 6px', borderRadius: '3px' }}>{a.ip_address || '—'}</code></td>
                              <td style={{ color: '#6c7378', fontSize: '12px', whiteSpace: 'nowrap' }}>{formatDate(a.created_at)}</td>
                              <td>
                                <button onClick={() => handleDelete('login_activity', a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#d20000' }}>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
                                </button>
                              </td>
                            </tr>
                          ))}
                          {filteredActivity.length === 0 && (
                            <tr><td colSpan={8} style={{ textAlign: 'center', color: '#9ca3af', padding: '48px' }}>No activity recorded yet</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
