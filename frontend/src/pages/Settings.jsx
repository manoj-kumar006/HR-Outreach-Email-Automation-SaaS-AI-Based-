import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Save, Clock, Zap, Key, CreditCard, ShieldCheck } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

export default function Settings({ user }) {
    const [interval, setInterval] = useState(1);
    const [apolloKey, setApolloKey] = useState('');
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await axios.get(`${API_BASE}/settings`, { headers: getAuthHeader() });
                setInterval(res.data.automation_interval);
                setStats(res.data);
                
                if (user.is_admin) {
                    const adminSettings = await axios.get(`${API_BASE}/admin/settings`, { headers: getAuthHeader() });
                    const apollo = adminSettings.data.find(s => s.key === 'apollo_api_key');
                    if (apollo) setApolloKey(apollo.value);
                }
            } catch (err) {
                console.error("Error fetching settings:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, [user.is_admin]);

    const handleSaveAdmin = async () => {
        try {
            // Save apollo key
            await axios.post(`${API_BASE}/admin/settings/apollo_api_key`, { value: apolloKey }, { headers: getAuthHeader() });
            toast.success('System settings updated!');
        } catch (err) {
            toast.error('Failed to update system settings.');
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Settings</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>Manage your account limits and {user.is_admin ? 'system-wide' : 'personal'} configurations.</p>

            <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', alignItems: 'start' }}>
                
                {/* Account Status - For Everyone */}
                <div className="glass-panel">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px' }}>
                            <CreditCard color="#3b82f6" size={24} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.25rem' }}>Account Limits</h2>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Your current resource allocation.</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Daily Message Limit</span>
                            <span style={{ fontWeight: 'bold' }}>{user.daily_limit} Emails</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Remaining Credits</span>
                            <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{user.credits} CP</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Account Tier</span>
                            <span style={{ fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }} className="badge badge-success">
                                {user.is_admin ? 'Administrator' : 'Standard User'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Admin Only - System Settings */}
                {user.is_admin && (
                    <div className="glass-panel">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                            <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px' }}>
                                <ShieldCheck color="var(--success)" size={24} />
                            </div>
                            <div>
                                <h2 style={{ fontSize: '1.25rem' }}>Global Configurations</h2>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Control system-wide API keys and behaviors.</p>
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Apollo API Key</label>
                            <input
                                type="password"
                                placeholder="Enter Global Apollo API Key"
                                value={apolloKey}
                                onChange={(e) => setApolloKey(e.target.value)}
                                style={{ fontFamily: 'monospace' }}
                            />
                            <p style={{ fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                                This key will be used by all users for the Lead Finder tool unless they have their own (coming soon).
                            </p>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button className="btn btn-primary" onClick={handleSaveAdmin} style={{ padding: '0.75rem 2.5rem' }}>
                                <Save size={18} /> Update System
                            </button>
                        </div>
                    </div>
                )}

                {/* Automation Info - For Everyone (Read Only for now) */}
                <div className="glass-panel">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ padding: '0.75rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px' }}>
                            <Zap color="#8b5cf6" size={24} />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.25rem' }}>Automation Engine</h2>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Background processing status.</p>
                        </div>
                    </div>

                    <div style={{ padding: '1.5rem', background: 'rgba(139, 92, 246, 0.05)', borderRadius: '12px', border: '1px border-dashed #8b5cf644' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                            <Clock size={20} color="#8b5cf6" />
                            <span style={{ fontWeight: '500' }}>Process Interval: {interval} min</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                            The automation engine is currently active. It picks up scheduled campaigns and monitors for replies according to the system heartbeat.
                        </p>
                    </div>
                </div>

            </div>
        </motion.div>
    );
}
