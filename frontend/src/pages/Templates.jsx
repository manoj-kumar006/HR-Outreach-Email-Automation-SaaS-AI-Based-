import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Edit3, Trash2, Plus, Save, X, Calendar, Search } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

export default function Templates() {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentTemplate, setCurrentTemplate] = useState({ name: '', subject: '', body: '' });
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchTemplates = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/templates`, { headers: getAuthHeader() });
            setTemplates(res.data);
        } catch (err) {
            toast.error("Failed to load templates");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTemplates();
    }, []);

    const handleSave = async () => {
        if (!currentTemplate.name || !currentTemplate.subject || !currentTemplate.body) {
            return toast.error("All fields are required");
        }

        try {
            if (isEditing) {
                await axios.put(`${API_BASE}/templates/${currentTemplate.id}`, currentTemplate, { headers: getAuthHeader() });
                toast.success("Template updated!");
            } else {
                await axios.post(`${API_BASE}/templates`, currentTemplate, { headers: getAuthHeader() });
                toast.success("Template created!");
            }
            setIsModalOpen(false);
            fetchTemplates();
        } catch (err) {
            toast.error("Failed to save template");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this template?")) return;
        try {
            await axios.delete(`${API_BASE}/templates/${id}`, { headers: getAuthHeader() });
            toast.success("Template deleted");
            fetchTemplates();
        } catch (err) {
            toast.error("Failed to delete template");
        }
    };

    const openEdit = (temp) => {
        setCurrentTemplate(temp);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const openCreate = () => {
        setCurrentTemplate({ name: '', subject: '', body: '' });
        setIsEditing(false);
        setIsModalOpen(true);
    };

    const filteredTemplates = templates.filter(t => 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        t.subject.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Email Templates</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Save and manage your reusable email drafts.</p>
                </div>
                <button onClick={openCreate} className="btn btn-primary">
                    <Plus size={18} /> New Template
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', width: 'fit-content', minWidth: '300px' }}>
                <Search size={18} color="var(--text-muted)" />
                <input 
                    type="text" 
                    placeholder="Search templates..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ background: 'transparent', border: 'none', width: '100%', outline: 'none', color: 'white' }}
                />
            </div>

            <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {loading ? (
                    <div className="animate-pulse">Loading templates...</div>
                ) : filteredTemplates.length > 0 ? filteredTemplates.map(temp => (
                    <motion.div 
                        key={temp.id}
                        layout
                        className="glass-panel"
                        style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'var(--primary)22', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Mail size={20} />
                                </div>
                                <div>
                                    <h3 style={{ fontWeight: 'bold' }}>{temp.name}</h3>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(temp.created_at).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.25rem' }}>
                                <button onClick={() => openEdit(temp)} className="btn" style={{ padding: '0.4rem' }}><Edit3 size={14} /></button>
                                <button onClick={() => handleDelete(temp.id)} className="btn" style={{ padding: '0.4rem', color: 'var(--error)' }}><Trash2 size={14} /></button>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.875rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Subject: </span>
                            <span style={{ fontWeight: '500' }}>{temp.subject}</span>
                        </div>
                        <p style={{ 
                            fontSize: '0.8rem', 
                            color: 'var(--text-muted)', 
                            background: 'rgba(255,255,255,0.02)', 
                            padding: '0.75rem', 
                            borderRadius: '8px',
                            height: '100px',
                            overflow: 'hidden',
                            display: '-webkit-box',
                            WebkitLineClamp: 4,
                            WebkitBoxOrient: 'vertical'
                        }}>
                            {temp.body}
                        </p>
                    </motion.div>
                )) : (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                        No templates found. Start by creating one!
                    </div>
                )}
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-panel" 
                            style={{ width: '100%', maxWidth: '600px', padding: '2rem', border: '1px solid var(--primary)44' }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{isEditing ? 'Edit Template' : 'New Template'}</h2>
                                <button onClick={() => setIsModalOpen(false)} className="btn"><X size={20} /></button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                <div className="input-group">
                                    <label>Template Name</label>
                                    <input 
                                        type="text" 
                                        value={currentTemplate.name} 
                                        onChange={e => setCurrentTemplate({...currentTemplate, name: e.target.value})}
                                        placeholder="e.g. Talent Scout Followup"
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Subject Line</label>
                                    <input 
                                        type="text" 
                                        value={currentTemplate.subject} 
                                        onChange={e => setCurrentTemplate({...currentTemplate, subject: e.target.value})}
                                        placeholder="e.g. Question about your role at {{company}}"
                                    />
                                </div>
                                <div className="input-group">
                                    <label>Email Body</label>
                                    <textarea 
                                        value={currentTemplate.body} 
                                        onChange={e => setCurrentTemplate({...currentTemplate, body: e.target.value})}
                                        placeholder="Type your message here..."
                                        style={{ height: '200px', resize: 'vertical' }}
                                    />
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>Tip: Use variables like {"{{name}}"} or {"{{company}}"} to personalize.</p>
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button onClick={handleSave} className="btn btn-primary" style={{ flex: 1 }}><Save size={18} /> Save Template</button>
                                    <button onClick={() => setIsModalOpen(false)} className="btn" style={{ flex: 1 }}>Cancel</button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
