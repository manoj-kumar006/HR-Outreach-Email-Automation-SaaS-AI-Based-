import { useState, useEffect } from 'react';
import { Shield, Check, X, Edit2, CreditCard, ShieldCheck, User, Trash2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

export default function AdminManage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editCredits, setEditCredits] = useState(0);
  const [editLimit, setEditLimit] = useState(10);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/admin/users`, { headers: getAuthHeader() });
      setUsers(res.data);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (user) => {
    try {
      await axios.put(`${API_BASE}/admin/users/${user.id}/credits`, {
        credits: parseInt(editCredits),
        daily_limit: parseInt(editLimit)
      }, { 
        params: { credits: editCredits, daily_limit: editLimit }, // Backend uses query params for this one as per main.py logic
        headers: getAuthHeader() 
      });
      toast.success('User updated successfully');
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user');
    }
  };

  const toggleAdminRole = async (user) => {
    try {
      await axios.put(`${API_BASE}/admin/users/${user.id}/role`, null, {
        params: { is_admin: !user.is_admin },
        headers: getAuthHeader()
      });
      toast.success('Role updated');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '3rem' }}>Loading Users...</div>;
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <ShieldCheck size={32} color="var(--primary)" />
        <div>
          <h1 style={{ margin: 0 }}>Admin Panel</h1>
          <p>Manage users, credits, and permissions.</p>
        </div>
      </div>

      <div className="glass-panel">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={20} /> User Directory ({users.length})
        </h2>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Credits</th>
                <th>Daily Limit</th>
                <th>Today's Usage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{user.email}</div>
                  </td>
                  <td>
                    <button 
                      onClick={() => !user.is_main_admin && toggleAdminRole(user)}
                      className={`badge ${user.is_admin ? 'badge-primary' : ''}`}
                      style={{ 
                        border: 'none', 
                        cursor: user.is_main_admin ? 'default' : 'pointer',
                        background: user.is_main_admin ? 'linear-gradient(135deg, #a855f7, var(--primary))' : (user.is_admin ? 'var(--primary)' : 'rgba(255,255,255,0.05)'),
                        color: 'white'
                      }}
                    >
                      {user.is_main_admin ? 'Main Admin' : (user.is_admin ? 'Admin' : 'User')}
                    </button>
                  </td>
                  <td>
                    {editingId === user.id ? (
                      <input 
                        type="number" 
                        value={editCredits} 
                        onChange={e => setEditCredits(e.target.value)}
                        style={{ width: '80px', padding: '0.25rem' }}
                      />
                    ) : (
                      <span style={{ fontWeight: 500 }}>{user.credits}</span>
                    )}
                  </td>
                  <td>
                    {editingId === user.id ? (
                      <input 
                        type="number" 
                        value={editLimit} 
                        onChange={e => setEditLimit(e.target.value)}
                        style={{ width: '80px', padding: '0.25rem' }}
                      />
                    ) : (
                      <span>{user.daily_limit}</span>
                    )}
                  </td>
                  <td>
                    <span style={{ color: user.emails_sent_today >= user.daily_limit ? 'var(--error)' : 'inherit' }}>
                      {user.emails_sent_today} / {user.daily_limit}
                    </span>
                  </td>
                  <td>
                    {editingId === user.id ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleUpdateUser(user)} className="btn btn-primary" style={{ padding: '4px' }}><Check size={16} /></button>
                        <button onClick={() => setEditingId(null)} className="btn" style={{ padding: '4px' }}><X size={16} /></button>
                      </div>
                    ) : (
                      <button 
                        onClick={() => {
                          setEditingId(user.id);
                          setEditCredits(user.credits);
                          setEditLimit(user.daily_limit);
                        }} 
                        className="btn" 
                        style={{ padding: '6px' }}
                      >
                        <Edit2 size={16} /> Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
