import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckSquare, Square, Bot, Zap, CreditCard, AlertTriangle, RefreshCw } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

export default function Compose() {
    const [contacts, setContacts] = useState([]);
    const [selectedContacts, setSelectedContacts] = useState(new Set());
    const [userTemplates, setUserTemplates] = useState([]);
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [sendToAll, setSendToAll] = useState(false);
    const [isAutomated, setIsAutomated] = useState(false);
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledHour, setScheduledHour] = useState('12');
    const [scheduledMinute, setScheduledMinute] = useState('00');
    const [scheduledPeriod, setScheduledPeriod] = useState('AM');
    const [loading, setLoading] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [isAILoading, setIsAILoading] = useState(false);

    const applyTemplate = (template) => {
        setSubject(template.subject);
        setBody(template.body);
        toast.success(`Template '${template.name}' applied!`);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [recRow, tempRow] = await Promise.all([
                    axios.get('http://localhost:8000/api/recipients', { headers: getAuthHeader() }),
                    axios.get('http://localhost:8000/api/templates', { headers: getAuthHeader() })
                ]);
                setContacts(recRow.data);
                setUserTemplates(tempRow.data);
            } catch (err) {
                toast.error("Failed to load data.");
            }
        };
        fetchData();
    }, []);

    const toggleContact = (id) => {
        const newSet = new Set(selectedContacts);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedContacts(newSet);
    };

    const selectFirstN = (n) => {
        setSendToAll(false);
        const newSet = new Set();
        contacts.slice(0, n).forEach(c => newSet.add(c.id));
        setSelectedContacts(newSet);
        toast.success(`Selected first ${newSet.size} contacts.`);
    };

    const selectedCount = sendToAll ? contacts.length : selectedContacts.size;

    const handleSend = async () => {
        if (!subject || !body) return toast.error('Subject and message are required.');
        if (selectedCount === 0) return toast.error('Select at least one recipient.');

        let finalScheduledTime = null;
        if (isAutomated) {
            if (!scheduledDate) return toast.error('Please select a schedule date.');

            let hour = parseInt(scheduledHour);
            if (scheduledPeriod === 'PM' && hour < 12) hour += 12;
            if (scheduledPeriod === 'AM' && hour === 12) hour = 0;

            const hourStr = hour.toString().padStart(2, '0');
            finalScheduledTime = `${scheduledDate}T${hourStr}:${scheduledMinute}:00`;
        }

        setLoading(true);
        try {
            await axios.post('http://localhost:8000/api/send', {
                subject,
                body,
                recipients: Array.from(selectedContacts),
                send_to_all: sendToAll,
                is_automated: isAutomated,
                scheduled_time: finalScheduledTime
            }, { headers: getAuthHeader() });

            toast.success(isAutomated ? 'Campaign Scheduled!' : 'Message Sent!');
            setSubject('');
            setBody('');
            setSelectedContacts(new Set());
            setScheduledDate('');
            setSendToAll(false);
            
            // Reload page to update user credits in Sidebar (or we could use a context/state management)
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Failed to send message.');
        } finally {
            setLoading(false);
        }
    };

    const handleAIDraft = async () => {
        if (!aiPrompt) return toast.error('Please enter what you want the email to be about.');
        setIsAILoading(true);
        try {
            const res = await axios.post('http://localhost:8000/api/generate_draft', { prompt: aiPrompt }, { headers: getAuthHeader() });
            setSubject(res.data.subject);
            setBody(res.data.body);
            setAiPrompt('');
            toast.success('AI Draft generated!');
        } catch (err) {
            toast.error('AI generation failed. Try again.');
        } finally {
            setIsAILoading(false);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.25rem' }}>Compose Campaign</h1>
                    <p>Select contacts and start your outreach.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className={`btn ${isAutomated ? 'btn-primary' : ''}`}
                        onClick={() => setIsAutomated(!isAutomated)}
                    >
                        <Zap size={18} /> {isAutomated ? 'Scheduling Active' : 'Enable Scheduling'}
                    </button>
                </div>
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 2fr)' }}>

                {/* Recipient Selection */}
                <div className="glass-panel" style={{ height: 'fit-content' }}>
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Select Recipients</h2>

                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                        <button 
                            className="btn" 
                            style={{ flex: 1, fontSize: '0.75rem', padding: '0.5rem', background: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.2)' }}
                            onClick={() => selectFirstN(10)}
                        >
                            Select Top 10
                        </button>
                        <div style={{ display: 'flex', flex: 1.5, gap: '0.25rem', alignItems: 'center' }}>
                            <input 
                                type="number" 
                                placeholder="Num..."
                                onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (val > 0) selectFirstN(val);
                                }}
                                style={{ padding: '0.4rem', fontSize: '0.75rem' }}
                            />
                        </div>
                    </div>

                    <div
                        className="contact-item"
                        style={{ marginBottom: '1rem', borderColor: sendToAll ? 'var(--primary)' : 'rgba(255,255,255,0.05)', background: sendToAll ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255,255,255,0.02)' }}
                        onClick={() => setSendToAll(!sendToAll)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            {sendToAll ? <CheckSquare size={20} color="var(--primary)" /> : <Square size={20} />}
                            <strong style={{ color: 'white' }}>Send to All Mails</strong>
                        </div>
                    </div>

                    {!sendToAll && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                            {contacts.length > 0 ? contacts.map(c => {
                                const isSelected = selectedContacts.has(c.id);
                                return (
                                    <div
                                        key={c.id}
                                        className={`contact-item ${isSelected ? 'selected' : ''}`}
                                        onClick={() => toggleContact(c.id)}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            {isSelected ? <CheckSquare size={18} color="var(--primary)" /> : <Square size={18} color="var(--text-muted)" />}
                                            <div style={{ overflow: 'hidden' }}>
                                                <div style={{ color: 'white', fontWeight: 500, fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{c.name || (c.email.split('@')[0].length > 3 ? `${c.email.substring(0, 3)}***@${c.email.split('@')[1]}` : `***@${c.email.split('@')[1]}`)}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {c.email.split('@')[0].length > 3 
                                                        ? `${c.email.substring(0, 3)}***@${c.email.split('@')[1]}` 
                                                        : `***@${c.email.split('@')[1]}`}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            }) : (
                                <p style={{ textAlign: 'center', padding: '1rem', fontSize: '0.875rem' }}>No contacts found.</p>
                            )}
                        </div>
                    )}

                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                            <span>Recipients:</span>
                            <span style={{ fontWeight: 'bold' }}>{selectedCount}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                            <span>Credit Cost:</span>
                            <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{selectedCount} Credits</span>
                        </div>
                        {selectedCount > 10 && (
                            <div style={{ marginTop: '1rem', padding: '0.5rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', display: 'flex', gap: '0.5rem', alignItems: 'start' }}>
                                <AlertTriangle size={16} color="var(--error)" style={{ marginTop: '2px', flexShrink: 0 }} />
                                <span style={{ fontSize: '0.75rem', color: 'var(--error)' }}>Exceeds daily limit (10). Send might fail or be delayed.</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Composer */}
                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem' }}>New Message</h2>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <div className="input-group" style={{ marginBottom: 0, flexDirection: 'row', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.25rem 0.5rem', borderRadius: '8px' }}>
                                <Bot size={16} color="var(--primary)" />
                                <input 
                                    type="text" 
                                    placeholder="AI Draft: 'Apply for SE role at Google'..." 
                                    value={aiPrompt}
                                    onChange={e => setAiPrompt(e.target.value)}
                                    style={{ border: 'none', background: 'transparent', padding: '4px', width: '200px', fontSize: '0.8rem' }}
                                    onKeyDown={e => e.key === 'Enter' && handleAIDraft()}
                                />
                                <button onClick={handleAIDraft} disabled={isAILoading} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}>
                                    {isAILoading ? <RefreshCw className="animate-spin" size={14} /> : <Zap size={14} />}
                                </button>
                            </div>
                            <select
                                onChange={(e) => {
                                    const t = userTemplates.find(t => t.name === e.target.value);
                                    if (t) applyTemplate(t);
                                }}
                                style={{ padding: '0.25rem 0.5rem', width: 'auto', fontSize: '0.8rem' }}
                                defaultValue=""
                            >
                                <option value="" disabled>Select Template</option>
                                {userTemplates.map(t => <option key={t.id || t.name} value={t.name}>{t.name}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                            placeholder="e.g. Job Application - [Your Name]"
                            style={{ fontSize: '1.1rem', fontWeight: 500 }}
                        />
                    </div>

                    <div className="input-group" style={{ flex: 1 }}>
                        <label>Message Body</label>
                        <textarea
                            value={body}
                            onChange={e => setBody(e.target.value)}
                            placeholder="Type your message here..."
                            style={{ minHeight: '300px', resize: 'vertical', fontFamily: 'inherit' }}
                        />
                    </div>

                    {isAutomated && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            style={{ marginTop: '1rem', padding: '1rem', border: '1px solid var(--primary)', borderRadius: '12px' }}
                        >
                            <label style={{ color: 'var(--primary)', fontWeight: 'bold', display: 'block', marginBottom: '0.75rem' }}>
                                Schedule Send Time
                            </label>
                            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <input
                                    type="date"
                                    value={scheduledDate}
                                    onChange={e => setScheduledDate(e.target.value)}
                                    style={{ flex: 2, minWidth: '150px' }}
                                />
                                <select style={{ flex: 1 }} value={scheduledHour} onChange={e => setScheduledHour(e.target.value)}>
                                    {[...Array(12)].map((_, i) => (
                                        <option key={i + 1} value={(i + 1).toString().padStart(2, '0')}>{i + 1}</option>
                                    ))}
                                </select>
                                <select style={{ flex: 1 }} value={scheduledMinute} onChange={e => setScheduledMinute(e.target.value)}>
                                    {['00', '15', '30', '45'].map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                                <select style={{ flex: 1 }} value={scheduledPeriod} onChange={e => setScheduledPeriod(e.target.value)}>
                                    <option value="AM">AM</option>
                                    <option value="PM">PM</option>
                                </select>
                            </div>
                        </motion.div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', gap: '1rem' }}>
                        <button className="btn" onClick={() => { setSubject(''); setBody(''); setSelectedContacts(new Set()); }}>Clear</button>
                        <button 
                            className="btn btn-primary" 
                            onClick={handleSend} 
                            style={{ padding: '0.75rem 2.5rem' }}
                            disabled={loading || selectedCount === 0}
                        >
                            {loading ? 'Processing...' : <><Send size={18} /> {isAutomated ? 'Schedule Campaign' : 'Send Now'}</>}
                        </button>
                    </div>
                </div>

            </div>
        </motion.div>
    );
}
