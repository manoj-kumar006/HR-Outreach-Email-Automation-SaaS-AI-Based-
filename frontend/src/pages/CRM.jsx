import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Mail, MessageSquare, Edit3, Trash2, Calendar, Building2, User, ChevronRight, History, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

export default function CRM() {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [selectedLead, setSelectedLead] = useState(null);
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [notes, setNotes] = useState('');
    const [status, setStatus] = useState('');

    const statuses = ['All', 'Lead', 'Contacted', 'Interested', 'Replied', 'Not Interested'];

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:8000/api/crm/leads?status=${filterStatus}`, { headers: getAuthHeader() });
            setLeads(res.data);
        } catch (err) {
            toast.error("Failed to load leads");
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async (lead) => {
        setSelectedLead(lead);
        setHistoryLoading(true);
        setEditMode(false);
        setNotes(lead.notes || '');
        setStatus(lead.status);
        try {
            const res = await axios.get(`http://localhost:8000/api/crm/leads/${lead.id}/history`, { headers: getAuthHeader() });
            setHistory(res.data);
        } catch (err) {
            toast.error("Failed to load history");
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleUpdate = async () => {
        try {
            await axios.patch(`http://localhost:8000/api/crm/leads/${selectedLead.id}`, { status, notes }, { headers: getAuthHeader() });
            toast.success("Lead updated!");
            setEditMode(false);
            fetchLeads();
            // Update local selected lead
            setSelectedLead({ ...selectedLead, status, notes });
        } catch (err) {
            toast.error("Failed to update lead");
        }
    };

    useEffect(() => {
        fetchLeads();
    }, [filterStatus]);

    const filteredLeads = leads.filter(l => 
        l.email.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (l.name && l.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (l.company && l.company.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const getStatusIcon = (s) => {
        switch(s) {
            case 'Interested': return <CheckCircle2 size={14} color="#10b981" />;
            case 'Replied': return <MessageSquare size={14} color="#3b82f6" />;
            case 'Contacted': return <Mail size={14} color="#f59e0b" />;
            case 'Not Interested': return <AlertCircle size={14} color="#ef4444" />;
            default: return <Clock size={14} color="var(--text-muted)" />;
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>CRM & Leads</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Manage your relationships and follow-ups efficiently.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="glass-panel" style={{ padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Search size={18} color="var(--text-muted)" />
                        <input 
                            type="text" 
                            placeholder="Search by name, email or company..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'transparent', border: 'none', width: '250px', outline: 'none' }}
                        />
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {statuses.map(s => (
                    <button 
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className={`btn ${filterStatus === s ? 'btn-primary' : ''}`}
                        style={{ 
                            fontSize: '0.875rem', 
                            padding: '0.5rem 1rem', 
                            borderRadius: '20px',
                            background: filterStatus === s ? 'var(--primary)' : 'rgba(255,255,255,0.05)',
                            border: 'none',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {s}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: selectedLead ? '1fr 450px' : '1fr', gap: '2rem', transition: 'all 0.3s' }}>
                <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Lead</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Company</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Status</th>
                                <th style={{ textAlign: 'left', padding: '1rem' }}>Last Contact</th>
                                <th style={{ textAlign: 'right', padding: '1rem' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}><RefreshCw className="animate-spin" /></td></tr>
                            ) : filteredLeads.length > 0 ? filteredLeads.map(lead => (
                                <tr 
                                    key={lead.id} 
                                    onClick={() => fetchHistory(lead)}
                                    style={{ 
                                        borderBottom: '1px solid rgba(255,255,255,0.03)', 
                                        cursor: 'pointer',
                                        background: selectedLead?.id === lead.id ? 'rgba(var(--primary-rgb), 0.05)' : 'transparent',
                                        transition: 'background 0.2s'
                                    }}
                                >
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)22', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                                {lead.name ? lead.name[0].toUpperCase() : <User size={18} />}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '500' }}>{lead.name || 'Untitled'}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {lead.email.split('@')[0].length > 3 
                                                        ? `${lead.email.substring(0, 3)}***@${lead.email.split('@')[1]}` 
                                                        : `***@${lead.email.split('@')[1]}`}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <Building2 size={14} /> {lead.company || 'N/A'}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem' }}>
                                            {getStatusIcon(lead.status)} {lead.status}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        {lead.last_contact_date ? new Date(lead.last_contact_date).toLocaleDateString() : 'Never'}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <ChevronRight size={18} color="var(--text-muted)" />
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No leads found in this category.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <AnimatePresence>
                    {selectedLead && (
                        <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="glass-panel"
                            style={{ height: 'fit-content', position: 'sticky', top: '2rem', padding: '1.5rem' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <User size={20} /> Lead Details
                                </h2>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => setEditMode(!editMode)} className="btn" style={{ padding: '0.4rem' }}><Edit3 size={16} /></button>
                                    <button onClick={() => setSelectedLead(null)} className="btn" style={{ padding: '0.4rem' }}><X size={16} /></button>
                                </div>
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                    <div style={{ width: 60, height: 60, borderRadius: '16px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                                        {selectedLead.name ? selectedLead.name[0].toUpperCase() : <User size={30} />}
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{selectedLead.name || 'Untitled Lead'}</h3>
                                        <p style={{ color: 'var(--text-muted)' }}>
                                            {selectedLead.email.split('@')[0].length > 3 
                                                ? `${selectedLead.email.substring(0, 3)}***@${selectedLead.email.split('@')[1]}` 
                                                : `***@${selectedLead.email.split('@')[1]}`}
                                        </p>
                                    </div>
                                </div>

                                {editMode ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div className="input-group">
                                            <label>Status</label>
                                            <select 
                                                value={status} 
                                                onChange={(e) => setStatus(e.target.value)}
                                                style={{ width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', color: 'white', padding: '0.6rem', borderRadius: '8px' }}
                                            >
                                                {statuses.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Notes</label>
                                            <textarea 
                                                value={notes} 
                                                onChange={(e) => setNotes(e.target.value)} 
                                                placeholder="Add context about this lead..."
                                                style={{ width: '100%', height: '100px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'white', padding: '0.6rem', borderRadius: '8px', resize: 'none' }}
                                            />
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem' }}>
                                            <button onClick={handleUpdate} className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                                            <button onClick={() => setEditMode(false)} className="btn" style={{ flex: 1 }}>Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Company</span>
                                            <span style={{ fontWeight: '500' }}>{selectedLead.company || 'N/A'}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Status</span>
                                            <span style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>{getStatusIcon(selectedLead.status)} {selectedLead.status}</span>
                                        </div>
                                        <div>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>Internal Notes</span>
                                            <p style={{ fontSize: '0.875rem', background: 'rgba(255,255,255,0.03)', padding: '0.75rem', borderRadius: '8px', fontStyle: selectedLead.notes ? 'normal' : 'italic' }}>
                                                {selectedLead.notes || 'No notes added yet...'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                                <h4 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <History size={18} /> Interaction History
                                </h4>
                                
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '300px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                                    {historyLoading ? (
                                        <div style={{ textAlign: 'center' }}><RefreshCw className="animate-spin" /></div>
                                    ) : history.length > 0 ? history.map((event, i) => (
                                        <div key={event.id} style={{ position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--primary)22' }}>
                                            <div style={{ position: 'absolute', left: '-6px', top: '4px', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }} />
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                                <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{event.is_replied ? 'Lead Replied' : 'Email Sent'}</span>
                                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(event.created_at).toLocaleDateString()}</span>
                                            </div>
                                            {event.last_snippet && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic', background: 'rgba(255,255,255,0.02)', padding: '0.4rem', borderRadius: '4px' }}>"{event.last_snippet}"</p>}
                                        </div>
                                    )) : (
                                        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>No interaction history found.</p>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

function X({ size }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>; }
function RefreshCw({ className }) { return <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>; }
