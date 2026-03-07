import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckSquare, Square, Bot, Zap } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Compose() {
    const [contacts, setContacts] = useState([]);
    const [selectedContacts, setSelectedContacts] = useState(new Set());
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [sendToAll, setSendToAll] = useState(false);
    const [isAutomated, setIsAutomated] = useState(false);
    const [scheduledTime, setScheduledTime] = useState('');
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledHour, setScheduledHour] = useState('12');
    const [scheduledMinute, setScheduledMinute] = useState('00');
    const [scheduledPeriod, setScheduledPeriod] = useState('AM');

    useEffect(() => {
        axios.get('http://127.0.0.1:8000/api/recipients').then(res => setContacts(res.data));
    }, []);

    const toggleContact = (id) => {
        const newSet = new Set(selectedContacts);
        if (newSet.has(id)) newSet.delete(id);
        else newSet.add(id);
        setSelectedContacts(newSet);
    };

    const handleSend = async () => {
        if (!subject || !body) return toast.error('Subject and message are required.');
        if (!sendToAll && selectedContacts.size === 0) return toast.error('Select at least one recipient, or check "Send to All".');

        let finalScheduledTime = null;
        if (isAutomated) {
            if (!scheduledDate) return toast.error('Please select a schedule date.');

            // Convert 12h to 24h for backend
            let hour = parseInt(scheduledHour);
            if (scheduledPeriod === 'PM' && hour < 12) hour += 12;
            if (scheduledPeriod === 'AM' && hour === 12) hour = 0;

            const hourStr = hour.toString().padStart(2, '0');
            finalScheduledTime = `${scheduledDate}T${hourStr}:${scheduledMinute}:00`;
        }

        try {
            await axios.post('http://127.0.0.1:8000/api/send', {
                subject,
                body,
                recipients: Array.from(selectedContacts),
                send_to_all: sendToAll,
                is_automated: isAutomated,
                scheduled_time: finalScheduledTime
            });
            toast.success(isAutomated ? 'Campaign Scheduled!' : 'Message Sent!');
            setSubject('');
            setBody('');
            setSelectedContacts(new Set());
            setScheduledDate('');
        } catch (err) {
            toast.error('Failed to send message.');
        }
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.25rem' }}>Compose Campaign & Sends</h1>
                    <p>Select specific contacts, run a campaign, or automate follow-ups.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className={`btn ${isAutomated ? 'btn-primary' : ''}`}
                        onClick={() => setIsAutomated(!isAutomated)}
                    >
                        <Zap size={18} /> Schedule & Automate
                    </button>
                </div>
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 2fr)' }}>

                {/* Recipient Selection */}
                <div className="glass-panel" style={{ height: 'fit-content' }}>
                    <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                        Select Recipients
                        <span style={{ fontSize: '0.875rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>
                            {sendToAll ? contacts.length : selectedContacts.size} Selected
                        </span>
                    </h2>

                    <div
                        className="contact-item"
                        style={{ marginBottom: '1rem', borderColor: sendToAll ? 'var(--primary)' : 'transparent', background: sendToAll ? 'rgba(109, 40, 217, 0.1)' : 'rgba(255,255,255,0.05)' }}
                        onClick={() => setSendToAll(!sendToAll)}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            {sendToAll ? <CheckSquare size={20} color="var(--primary)" /> : <Square size={20} />}
                            <strong style={{ color: 'white' }}>Send to All Mails</strong>
                        </div>
                    </div>

                    {!sendToAll && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '400px', overflowY: 'auto' }}>
                            {contacts.map(c => {
                                const isSelected = selectedContacts.has(c.id);
                                return (
                                    <div
                                        key={c.id}
                                        className={`contact-item ${isSelected ? 'selected' : ''}`}
                                        onClick={() => toggleContact(c.id)}
                                    >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            {isSelected ? <CheckSquare size={18} color="var(--primary)" /> : <Square size={18} color="var(--text-muted)" />}
                                            <div>
                                                <div style={{ color: 'white', fontWeight: 500, fontSize: '0.9rem' }}>{c.name || c.email}</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Composer */}
                <div className="glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem' }}>New Message</h2>
                        <button className="btn" style={{ fontSize: '0.8rem', padding: '0.25rem 0.75rem' }}>
                            <Bot size={14} /> AI Draft
                        </button>
                    </div>

                    <div className="input-group">
                        <label>Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                            placeholder="e.g. Important Update for Q4"
                            style={{ fontSize: '1.1rem', fontWeight: 500 }}
                        />
                    </div>

                    <div className="input-group" style={{ flex: 1 }}>
                        <label>Message Body</label>
                        <textarea
                            value={body}
                            onChange={e => setBody(e.target.value)}
                            placeholder="Type your message here... Use {name} for personalization."
                            style={{ minHeight: '300px', resize: 'vertical', fontFamily: 'inherit' }}
                        />
                    </div>

                    {isAutomated && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="glass-panel"
                            style={{ marginTop: '1rem', padding: '1rem', border: '1px solid var(--primary)' }}
                        >
                            <label style={{ color: 'var(--primary)', fontWeight: 'bold', display: 'block', marginBottom: '0.75rem' }}>
                                Schedule Send Time (12-Hour Format)
                            </label>
                            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                <div style={{ flex: 2, minWidth: '150px' }}>
                                    <input
                                        type="date"
                                        value={scheduledDate}
                                        onChange={e => setScheduledDate(e.target.value)}
                                        style={{ borderColor: 'var(--primary)' }}
                                    />
                                </div>
                                <div style={{ flex: 1, minWidth: '80px' }}>
                                    <select value={scheduledHour} onChange={e => setScheduledHour(e.target.value)}>
                                        {[...Array(12)].map((_, i) => (
                                            <option key={i + 1} value={(i + 1).toString().padStart(2, '0')}>{i + 1}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={{ flex: 1, minWidth: '80px' }}>
                                    <select value={scheduledMinute} onChange={e => setScheduledMinute(e.target.value)}>
                                        {[...Array(60)].map((_, i) => {
                                            const m = i.toString().padStart(2, '0');
                                            return <option key={m} value={m}>{m}</option>;
                                        })}
                                    </select>
                                </div>
                                <div style={{ flex: 1, minWidth: '80px' }}>
                                    <select value={scheduledPeriod} onChange={e => setScheduledPeriod(e.target.value)}>
                                        <option value="AM">AM</option>
                                        <option value="PM">PM</option>
                                    </select>
                                </div>
                            </div>
                            <p style={{ fontSize: '0.8rem', marginTop: '0.75rem', color: 'var(--text-muted)' }}>
                                The email will be sent on {scheduledDate || '...'} at {scheduledHour}:{scheduledMinute} {scheduledPeriod}.
                            </p>
                        </motion.div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', gap: '1rem' }}>
                        <button className="btn">Save Draft</button>
                        <button className="btn btn-primary" onClick={handleSend} style={{ padding: '0.75rem 2rem' }}>
                            <Send size={18} /> {isAutomated ? 'Start Campaign' : 'Send Now'}
                        </button>
                    </div>
                </div>

            </div>
        </motion.div>
    );
}
