import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Mail, Eye, MessageSquare, Calendar, RefreshCw, Bot, Send, X, Download } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

export default function Campaigns() {
    const [campaigns, setCampaigns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCampaign, setSelectedCampaign] = useState(null);
    const [replies, setReplies] = useState([]);
    const [isRepliesLoading, setIsRepliesLoading] = useState(false);
    const [suggestion, setSuggestion] = useState(null);
    const [isSuggesting, setIsSuggesting] = useState(false);

    const fetchCampaigns = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:8000/api/campaigns?limit=20', { headers: getAuthHeader() });
            setCampaigns(res.data);
        } catch (err) {
            toast.error("Failed to load campaign reports.");
        } finally {
            setLoading(false);
        }
    };

    const fetchReplies = async (camp) => {
        setSelectedCampaign(camp);
        setIsRepliesLoading(true);
        setReplies([]);
        setSuggestion(null);
        try {
            const res = await axios.get(`http://localhost:8000/api/campaigns/${camp.id}/replies`, { headers: getAuthHeader() });
            setReplies(res.data);
        } catch (err) {
            toast.error("Failed to load replies.");
        } finally {
            setIsRepliesLoading(false);
        }
    };

    const generateSuggestion = async (reply) => {
        setIsSuggesting(true);
        setSuggestion(null);
        try {
            const res = await axios.post('http://localhost:8000/api/generate_reply_suggestion', {
                snippet: reply.last_snippet,
                original_subject: selectedCampaign.subject
            }, { headers: getAuthHeader() });
            setSuggestion({ ...res.data, logId: reply.id });
            toast.success("AI Suggestion ready!");
        } catch (err) {
            toast.error("AI failed to generate suggestion.");
        } finally {
            setIsSuggesting(false);
        }
    };

    const downloadCSV = () => {
        if (campaigns.length === 0) return;
        
        const headers = ["Campaign Name", "Subject", "Status", "Sent", "Opens", "Replies", "Created At"];
        const rows = campaigns.map(c => [
            c.name,
            c.subject,
            c.status,
            c.sent_count,
            c.open_count,
            c.reply_count,
            new Date(c.created_at).toLocaleDateString()
        ]);

        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `campaign_reports_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        fetchCampaigns();
        const interval = setInterval(fetchCampaigns, 30000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed': return '#10b981';
            case 'scheduled': return '#3b82f6';
            case 'running': return '#f59e0b';
            case 'draft': return '#6b7280';
            default: return 'var(--text-muted)';
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Campaign Reports</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Track sends, opens, and replies in real-time.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn" onClick={downloadCSV} disabled={campaigns.length === 0} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Download size={18} /> Export CSV
                    </button>
                    <button className="btn btn-primary" onClick={fetchCampaigns} disabled={loading} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Refresh
                    </button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selectedCampaign ? '1fr 400px' : '1fr', gap: '2rem', transition: 'all 0.3s ease' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {campaigns.length > 0 ? campaigns.map((camp) => {
                        const openRate = camp.sent_count > 0 ? Math.round((camp.open_count / camp.sent_count) * 100) : 0;
                        const replyRate = camp.sent_count > 0 ? Math.round((camp.reply_count / camp.sent_count) * 100) : 0;
                        const isActive = selectedCampaign?.id === camp.id;

                        return (
                            <div 
                                key={camp.id} 
                                className="glass-panel" 
                                onClick={() => fetchReplies(camp)}
                                style={{ 
                                    padding: '1.5rem', 
                                    position: 'relative', 
                                    overflow: 'hidden', 
                                    cursor: 'pointer',
                                    border: isActive ? '1px solid var(--primary)' : '1px solid var(--border)',
                                    transform: isActive ? 'scale(1.01)' : 'scale(1)',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: getStatusColor(camp.status) }} />
                                
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                                    <div style={{ flex: 1, minWidth: '300px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                                            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{camp.name}</h3>
                                            <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '20px', background: `${getStatusColor(camp.status)}22`, color: getStatusColor(camp.status), fontWeight: 'bold' }}>{camp.status}</span>
                                        </div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Subject: <span style={{ color: 'var(--text)' }}>{camp.subject}</span></div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{camp.sent_count}</div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sent</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#f59e0b' }}>{openRate}%</div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Opens</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#10b981' }}>{replyRate}%</div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Replies</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    }) : (
                        <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                            <BarChart3 size={48} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem', opacity: 0.3 }} />
                            <p>No campaigns found.</p>
                        </div>
                    )}
                </div>

                <AnimatePresence>
                    {selectedCampaign && (
                        <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="glass-panel"
                            style={{ height: 'fit-content', position: 'sticky', top: '2rem', padding: '1.5rem' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ fontWeight: 'bold' }}>Replies for: {selectedCampaign.name}</h3>
                                <button onClick={() => setSelectedCampaign(null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
                            </div>

                            {isRepliesLoading ? (
                                <div style={{ textAlign: 'center', padding: '2rem' }}><RefreshCw className="animate-spin" /></div>
                            ) : replies.length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {replies.map(reply => (
                                        <div key={reply.id} style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.8rem' }}>
                                                <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                                                    {reply.recipient_email.split('@')[0].length > 3 
                                                        ? `${reply.recipient_email.substring(0, 3)}***@${reply.recipient_email.split('@')[1]}` 
                                                        : `***@${reply.recipient_email.split('@')[1]}`}
                                                </span>
                                                <span style={{ color: 'var(--text-muted)' }}>{new Date(reply.replied_at).toLocaleTimeString()}</span>
                                            </div>
                                            <p style={{ fontSize: '0.875rem', marginBottom: '1rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
                                                "{reply.last_snippet}..."
                                            </p>
                                            <button 
                                                className="btn" 
                                                onClick={() => generateSuggestion(reply)}
                                                disabled={isSuggesting}
                                                style={{ width: '100%', fontSize: '0.75rem', gap: '0.4rem', padding: '0.5rem' }}
                                            >
                                                <Bot size={14} /> {isSuggesting ? 'AI Thinking...' : 'AI Suggest Follow-up'}
                                            </button>

                                            {suggestion?.logId === reply.id && (
                                                <motion.div 
                                                    initial={{ opacity: 0, height: 0 }} 
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    style={{ marginTop: '1rem', padding: '1rem', background: 'var(--surface-hover)', borderRadius: '8px', border: '1px solid var(--primary)44' }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold' }}>
                                                        <Bot size={14} /> AI Recommendation
                                                    </div>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '0.25rem' }}>Sub: {suggestion.subject}</div>
                                                    <div style={{ fontSize: '0.8rem', whiteSpace: 'pre-line' }}>{suggestion.body}</div>
                                                    <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.7rem', padding: '0.4rem' }}>
                                                        <Send size={12} /> Use this Draft
                                                    </button>
                                                </motion.div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                    <MessageSquare size={32} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
                                    <p>No replies detected for this campaign yet.</p>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
