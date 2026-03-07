import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Send, Settings as SettingsIcon, Mail } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

import Dashboard from './pages/Dashboard';
import Contacts from './pages/Contacts';
import Compose from './pages/Compose';
import Settings from './pages/Settings';

function Sidebar() {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Contacts', path: '/contacts', icon: Users },
    { name: 'Campaigns & Compose', path: '/compose', icon: Send },
    { name: 'Connected Accounts', path: '/accounts', icon: Mail },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <div className="sidebar">
      <div style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'linear-gradient(135deg, var(--primary), #a855f7)',
          display: 'flex', justifyContent: 'center', alignItems: 'center'
        }}>
          <Mail size={18} color="white" />
        </div>
        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>MailAgent</h2>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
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
                color: isActive ? 'white' : 'var(--text-muted)'
              }}
            >
              <Icon size={18} />
              {link.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/contacts" element={<Contacts />} />
            <Route path="/compose" element={<Compose />} />
            <Route path="/accounts" element={<div className="glass-panel"><h2>Connected Accounts</h2><p>Here you can add multiple Mail IDs to send from.</p></div>} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
      <Toaster position="bottom-right" />
    </BrowserRouter>
  );
}

export default App;
