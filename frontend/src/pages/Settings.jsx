import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Save, Clock, Zap } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:8000/api';

export default function Settings() {
    const [interval, setInterval] = useState(1);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get(`${API_BASE}/settings`)
            .then(res => {
                setInterval(res.data.automation_interval);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching settings:", err);
                setLoading(false);
            });
    }, []);

    const handleSave = async () => {
        try {
            await axios.post(`${API_BASE}/settings`, { automation_interval: interval });
            toast.success('Automation settings updated!');
        } catch (err) {
            toast.error('Failed to update settings.');
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ marginBottom: '0.5rem' }}>Settings & Automation</h1>
            <p style={{ marginBottom: '2rem' }}>Configure how the background agent processes your emails.</p>

            <div className="glass-panel" style={{ maxWidth: '600px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '0.75rem', background: 'rgba(109, 40, 217, 0.1)', borderRadius: '12px' }}>
                        <Zap color="var(--primary)" size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '1.25rem' }}>Automation Frequency</h2>
                        <p style={{ fontSize: '0.875rem' }}>How often should the agent check for new emails and process schedules?</p>
                    </div>
                </div>

                <div className="input-group">
                    <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Check Every (Minutes)</span>
                        <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{interval} min</span>
                    </label>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <input
                            type="range"
                            min="1"
                            max="60"
                            value={interval}
                            onChange={(e) => setInterval(parseInt(e.target.value))}
                            style={{ flex: 1, accentColor: 'var(--primary)' }}
                        />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                        <span>1 min</span>
                        <span>15 min</span>
                        <span>30 min</span>
                        <span>45 min</span>
                        <span>60 min</span>
                    </div>
                </div>

                <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.875rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Clock size={16} />
                        Next check will occur in {interval} {interval === 1 ? 'minute' : 'minutes'}.
                    </p>
                </div>

                <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button className="btn btn-primary" onClick={handleSave}>
                        <Save size={18} /> Save Settings
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
