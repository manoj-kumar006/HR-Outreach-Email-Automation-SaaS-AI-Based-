import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Search, Trash2, Mail } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

export default function Contacts() {
    const [contacts, setContacts] = useState([]);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');

    useEffect(() => {
        fetchContacts();
    }, []);

    const fetchContacts = async () => {
        try {
            const res = await axios.get('http://127.0.0.1:8000/api/recipients', { headers: getAuthHeader() });
            setContacts(res.data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load contacts');
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!email) return;
        try {
            await axios.post('http://127.0.0.1:8000/api/recipients', { email, name }, { headers: getAuthHeader() });
            toast.success('Contact added!');
            setEmail('');
            setName('');
            fetchContacts();
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Failed to add contact');
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Recipients Directory</h1>
                    <p>Manage all your mail IDs and contacts here.</p>
                </div>
                <div style={{ background: 'var(--surface)', padding: '0.5rem', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={18} color="var(--text-muted)" />
                    <input type="text" placeholder="Search..." style={{ background: 'transparent', border: 'none', padding: 0 }} />
                </div>
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) minmax(400px, 2fr)' }}>
                <div className="glass-panel">
                    <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <UserPlus size={20} /> Add New Contact
                    </h2>
                    <form onSubmit={handleAdd}>
                        <div className="input-group">
                            <label>Name</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" />
                        </div>
                        <div className="input-group">
                            <label>Email Address *</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com" required />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                            Save Contact
                        </button>
                    </form>
                </div>

                <div className="glass-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.25rem' }}>All Contacts ({contacts.length})</h2>
                        <button className="btn"><Trash2 size={16} /> Clear Selection</button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '500px', overflowY: 'auto' }}>
                        {contacts.length === 0 ? (
                            <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No contacts added yet.</p>
                        ) : (
                            contacts.map(contact => (
                                <div key={contact.id} className="contact-item">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                            {contact.name ? contact.name[0].toUpperCase() : contact.email[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <h4 style={{ color: 'white', fontWeight: 500 }}>{contact.name || 'Unknown'}</h4>
                                            <p style={{ fontSize: '0.875rem' }}>{contact.email}</p>
                                        </div>
                                    </div>
                                    <button className="btn" style={{ padding: '0.4rem', border: 'none', background: 'transparent' }}>
                                        <Mail size={16} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
