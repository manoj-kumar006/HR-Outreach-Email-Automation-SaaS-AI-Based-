import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Plus, Trash2, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

export default function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [connecting, setConnecting] = useState(false);

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/accounts`, { headers: getAuthHeader() });
            setAccounts(res.data);
        } catch (err) {
            toast.error('Failed to load accounts');
        } finally {
            setLoading(false);
        }
    };

    const handleConnectAccount = async () => {
        setConnecting(true);
        // Note: This triggers a local server flow on the backend.
        // The backend will open a browser window for Google Auth.
        toast.loading('Check your browser to complete Google Auth...', { id: 'auth-toast' });
        
        try {
            const res = await axios.post(`${API_BASE}/accounts/connect`, {}, { headers: getAuthHeader() });
            toast.success(`Connected: ${res.data.email}`, { id: 'auth-toast' });
            fetchAccounts();
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Failed to connect account', { id: 'auth-toast' });
        } finally {
            setConnecting(false);
        }
    };

    const handleDeleteAccount = async (id) => {
        if (!window.confirm('Are you sure you want to disconnect this account?')) return;
        
        try {
            await axios.delete(`${API_BASE}/accounts/${id}`, { headers: getAuthHeader() });
            toast.success('Account disconnected');
            fetchAccounts();
        } catch (err) {
            toast.error('Failed to disconnect account');
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Connected Accounts</h1>
                    <p>Manage multiple Gmail accounts to send your outreach from.</p>
                </div>
                <button 
                    onClick={handleConnectAccount} 
                    className="btn btn-primary" 
                    disabled={connecting}
                    style={{ padding: '0.75rem 1.5rem' }}
                >
                    {connecting ? <RefreshCw className="animate-spin" size={18} /> : <Plus size={18} />}
                    Connect New Gmail Account
                </button>
            </div>

            <div className="glass-panel">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={20} /> Linked Mail IDs
                </h2>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem' }}>Fetching accounts...</div>
                ) : accounts.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                        <Mail size={48} color="var(--text-muted)" style={{ marginBottom: '1.5rem', opacity: 0.3 }} />
                        <h3 style={{ marginBottom: '0.5rem' }}>No accounts connected</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Connect your first Gmail account to start sending emails.</p>
                        <button onClick={handleConnectAccount} className="btn btn-primary">Connect Now</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                        {accounts.map(acc => (
                            <div key={acc.id} className="glass-panel" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                        <div style={{ 
                                            width: 48, height: 48, borderRadius: '12px', 
                                            background: 'linear-gradient(135deg, var(--primary), #a855f7)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            <Mail size={24} color="white" />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{acc.email}</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', color: acc.is_active ? 'var(--success)' : 'var(--error)' }}>
                                                {acc.is_active ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                                                {acc.is_active ? 'Active & Authenticated' : 'Needs Re-auth'}
                                            </div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleDeleteAccount(acc.id)}
                                        className="btn btn-icon" 
                                        style={{ color: 'var(--error)', background: 'transparent' }}
                                        title="Disconnect"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                                <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '1rem' }}>
                                    <button className="btn btn-sm" style={{ flex: 1, fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)' }}>Test Connection</button>
                                    <button className="btn btn-sm" style={{ flex: 1, fontSize: '0.8rem', background: 'rgba(255,255,255,0.05)' }}>Settings</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="glass-panel" style={{ marginTop: '2rem', border: '1px dashed rgba(255,255,255,0.1)' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertCircle size={18} color="var(--primary)" /> Multi-Account Strategy
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    Connecting multiple accounts helps bypass daily Gmail sending limits and protects your primary domain's reputation. 
                    We recommend rotating between accounts for large campaigns. Total daily limit across all accounts is currently <strong>10 emails</strong> for your plan.
                </p>
            </div>
        </motion.div>
    );
}
