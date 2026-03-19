import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Users, Send, Settings as SettingsIcon, Mail, Search, Shield, LogOut, User, BarChart3 } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

import Dashboard from './pages/Dashboard';
import Landing from './pages/Landing';
import CRM from './pages/CRM';
import Compose from './pages/Compose';
import Settings from './pages/Settings';
import LeadFinder from './pages/LeadFinder';
import Accounts from './pages/Accounts';
import Campaigns from './pages/Campaigns';
import Templates from './pages/Templates';
import AdminUsers from './pages/AdminUsers';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { getMe, logout } from './api/auth';

function Sidebar({ user }) {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Analytics', path: '/reports', icon: BarChart3 },
    { name: 'Contacts', path: '/crm', icon: Users },
    { name: 'Campaigns & Compose', path: '/compose', icon: Send },
    { name: 'Templates', path: '/templates', icon: Mail },
    ...(user.is_admin ? [
      { name: 'Lead Finder', path: '/prospecting', icon: Search },
      { name: 'Connected Accounts', path: '/accounts', icon: Mail },
      { name: 'Settings', path: '/settings', icon: SettingsIcon },
    ] : [
      { name: 'Connected Accounts', path: '/accounts', icon: Mail },
      { name: 'Settings', path: '/settings', icon: SettingsIcon },
    ])
  ];

  return (
    <div className="sidebar" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg, var(--primary), #4ade80)',
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <Mail size={18} color="black" />
        </div>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>MailAgent</h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem', flex: 1 }}>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.name}
              to={link.path}
              className={`btn ${isActive ? 'btn-primary' : ''}`}
              style={{
                justifyContent: 'flex-start',
                padding: '0.75rem 1rem',
                border: 'none',
                background: isActive ? 'var(--primary)' : 'transparent',
                color: isActive ? 'black' : 'var(--text-muted)'
              }}
            >
              <Icon size={18} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: '1rem', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <div style={{ marginBottom: '1rem' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
              <User size={16} /> <span style={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</span>
           </div>
           <div style={{ fontSize: '0.8rem', color: 'var(--primary)', marginTop: '0.25rem', fontWeight: 'bold' }}>
             {user.credits} Credits Available
           </div>
        </div>
        <button 
          className="btn"
          onClick={() => { logout(); window.location.href = '/login'; }}
          style={{ width: '100%', justifyContent: 'center', background: 'rgba(255,0,0,0.1)', color: '#ef4444' }}
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </div>
  );
}

function AuthenticatedLayout({ children, user }) {
  return (
    <div className="app-container">
      <Sidebar user={user} />
      <div className="main-content">
        <header style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1.5rem' }}>
          {user.is_admin && (
            <Link to="/admin" className="btn" style={{ 
              background: 'linear-gradient(135deg, var(--primary), #4ade80)', 
              color: 'black', 
              fontWeight: 'bold',
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(34, 197, 94, 0.2)'
            }}>
              <Shield size={18} /> Admin Panel
            </Link>
          )}
        </header>
        {children}
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const userData = await getMe();
        setUser(userData);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#000', color: 'var(--primary)' }}>
        Loading Application...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <Signup />} />
        
        <Route path="/*" element={
          user ? (
            <AuthenticatedLayout user={user}>
              <Routes>
                <Route path="/dashboard" element={<Dashboard user={user} />} />
                <Route path="/prospecting" element={<LeadFinder />} />
                <Route path="/crm" element={<CRM />} />
                <Route path="/compose" element={<Compose />} />
                <Route path="/reports" element={<Campaigns />} />
                <Route path="/accounts" element={<Accounts />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="/settings" element={<Settings user={user} />} />
                {user.is_admin && <Route path="/admin" element={<AdminUsers currentAdmin={user} />} />}
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </AuthenticatedLayout>
          ) : (
            <Navigate to="/login" />
          )
        } />
      </Routes>
      <Toaster position="bottom-right" />
    </BrowserRouter>
  );
}

export default App;

