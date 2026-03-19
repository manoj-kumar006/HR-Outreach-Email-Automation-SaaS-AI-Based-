import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Send, User, Calendar, MessageSquare, ChevronRight, Inbox as InboxIcon } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

export default function Inbox({ user }) {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchInbox();
  }, []);

  const fetchInbox = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/inbox`, { headers: getAuthHeader() });
      setEmails(res.data);
      if (res.data.length > 0 && !selectedEmail) {
        setSelectedEmail(res.data[0]);
      }
    } catch (err) {
      toast.error("Failed to load inbox.");
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await axios.post(`${API_BASE}/inbox/${selectedEmail.id}/reply`, { message: replyText }, { headers: getAuthHeader() });
      toast.success("Reply sent!");
      setReplyText('');
      fetchInbox(); // Refresh to show replied status
    } catch (err) {
      toast.error("Failed to send reply.");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="animate-pulse">Loading your messages...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ height: 'calc(100vh - 160px)' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <InboxIcon size={28} color="var(--primary)" /> 
            My Inbox
        </h1>
        <p>Manage your conversations and replies.</p>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '350px 1fr', height: '100%', gap: '1.5rem' }}>
        
        {/* Email List */}
        <div className="glass-panel" style={{ padding: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '1rem', margin: 0 }}>Recent Messages</h3>
          </div>
          <div style={{ flex: 1 }}>
            {emails.length === 0 ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Mail size={40} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                <p>No messages yet.</p>
              </div>
            ) : (
              emails.map(email => (
                <div 
                  key={email.id}
                  onClick={() => setSelectedEmail(email)}
                  style={{ 
                    padding: '1.25rem', 
                    borderBottom: '1px solid var(--border)', 
                    cursor: 'pointer',
                    background: selectedEmail?.id === email.id ? 'rgba(34, 197, 94, 0.05)' : 'transparent',
                    borderLeft: selectedEmail?.id === email.id ? '4px solid var(--primary)' : '4px solid transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'white' }}>{email.sender}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {new Date(email.received_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {email.subject}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {email.body.substring(0, 60)}...
                  </div>
                  {email.is_replied && (
                    <div style={{ marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 'bold' }}>
                        <MessageSquare size={12} /> Replied
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Email Detail & Reply */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', padding: 0 }}>
          {selectedEmail ? (
            <>
              {/* Header */}
              <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{selectedEmail.subject}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(34, 197, 94, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--primary)' }}>
                        <User size={20} />
                    </div>
                    <div>
                        <div style={{ fontWeight: 600 }}>{selectedEmail.sender}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Calendar size={14} /> {new Date(selectedEmail.received_at).toLocaleString()}
                        </div>
                    </div>
                </div>
              </div>

              {/* Body */}
              <div style={{ padding: '2rem', flex: 1, overflowY: 'auto', lineHeight: '1.6', fontSize: '1.05rem', color: '#d1d5db' }}>
                <div style={{ whiteSpace: 'pre-wrap' }}>{selectedEmail.body}</div>
                
                {selectedEmail.is_replied && (
                    <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                        <div style={{ color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.8rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Your Reply:</div>
                        <div style={{ color: 'white', fontSize: '0.95rem' }}>{selectedEmail.last_snippet?.replace('User Replied: ', '')}</div>
                    </div>
                )}
              </div>

              {/* Reply Box */}
              <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'rgba(255,255,255,0.01)' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <textarea 
                        placeholder="Type your reply here..."
                        value={replyText}
                        onChange={e => setReplyText(e.target.value)}
                        style={{ flex: 1, minHeight: '80px', padding: '1rem', borderRadius: '12px', background: 'rgba(0,0,0,0.2)' }}
                    />
                    <button 
                        className="btn btn-primary" 
                        style={{ height: 'fit-content', padding: '1rem' }}
                        disabled={sending || !replyText.trim()}
                        onClick={handleReply}
                    >
                        {sending ? 'Sending...' : <Send size={20} />}
                    </button>
                </div>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
                <div style={{ textAlign: 'center' }}>
                    <Mail size={60} style={{ opacity: 0.1, marginBottom: '1rem' }} />
                    <p>Select a message to read</p>
                </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
