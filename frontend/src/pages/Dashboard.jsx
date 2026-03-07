import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Users, Send, TrendingUp, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const DashboardCard = ({ title, value, icon: Icon, color }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel"
        style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}
    >
        <div style={{ backgroundColor: color, padding: '1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={24} color="white" />
        </div>
        <div>
            <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{title}</h3>
            <p style={{ fontSize: '1.5rem', fontWeight: 600, color: 'white' }}>{value}</p>
        </div>
    </motion.div>
);

export default function Dashboard() {
    const [stats, setStats] = useState({
        emails_sent_today: 0,
        active_campaigns: 0,
        total_contacts: 0,
        connected_accounts: 0
    });
    const [recentCampaigns, setRecentCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, campaignsRes] = await Promise.all([
                    axios.get(`${API_BASE}/stats`),
                    axios.get(`${API_BASE}/campaigns?limit=5`)
                ]);
                setStats(statsRes.data);
                setRecentCampaigns(campaignsRes.data);
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Completed': return 'badge-success';
            case 'Running': return 'badge-warning';
            case 'Scheduled': return 'badge-primary';
            default: return '';
        }
    };

    return (
        <div>
            <h1 style={{ marginBottom: '0.5rem' }}>Welcome Back, Agent</h1>
            <p style={{ marginBottom: '2rem' }}>Here is an overview of your email campaigns and automation.</p>

            <div className="dashboard-grid">
                <DashboardCard title="Emails Sent Today" value={stats.emails_sent_today.toLocaleString()} icon={Send} color="#3b82f6" />
                <DashboardCard title="Active Campaigns" value={stats.active_campaigns} icon={TrendingUp} color="#10b981" />
                <DashboardCard title="Total Contacts" value={stats.total_contacts} icon={Users} color="#8b5cf6" />
                <DashboardCard title="Connected Accounts" value={stats.connected_accounts} icon={Mail} color="#f59e0b" />
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: 'minmax(400px, 2fr) minmax(300px, 1fr)' }}>
                <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Recent Campaigns</h2>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Campaign Name</th>
                                    <th>Status</th>
                                    <th>Subject</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentCampaigns.length > 0 ? recentCampaigns.map(camp => (
                                    <tr key={camp.id}>
                                        <td>{camp.name}</td>
                                        <td><span className={`badge ${getStatusBadge(camp.status)}`}>{camp.status}</span></td>
                                        <td>{camp.subject}</td>
                                        <td>{new Date(camp.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                            No recent campaigns found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="glass-panel animate-fade-in" style={{ animationDelay: '0.3s' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Quick Actions</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <Link to="/compose" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none' }}>
                            <Send size={18} /> New Campaign
                        </Link>
                        <Link to="/contacts" className="btn" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none', background: 'rgba(255,255,255,0.05)', color: 'white' }}>
                            <Users size={18} /> Add Contacts
                        </Link>
                        <Link to="/accounts" className="btn" style={{ width: '100%', justifyContent: 'center', textDecoration: 'none', background: 'rgba(255,255,255,0.05)', color: 'white' }}>
                            <Mail size={18} /> Add Mail Account
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
