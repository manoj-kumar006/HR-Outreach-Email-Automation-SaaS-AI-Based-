import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, User, Search, Edit3, Save, X, Ban, CheckCircle2, MoreVertical, CreditCard, Clock } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

export default function AdminUsers({ currentAdmin }) {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editData, setEditData] = useState({ credits: 0, daily_limit: 0, is_active: true, is_admin: false });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_BASE}/admin/users`, { headers: getAuthHeader() });
            setUsers(res.data);
        } catch (err) {
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const openEdit = (user) => {
        setSelectedUser(user);
        setEditData({ 
            credits: user.credits, 
            daily_limit: user.daily_limit, 
            is_active: user.is_active,
            is_admin: user.is_admin
        });
        setIsEditModalOpen(true);
    };

    const handleUpdate = async () => {
        try {
            await axios.patch(`${API_BASE}/admin/users/${selectedUser.id}`, editData, { headers: getAuthHeader() });
            toast.success("User updated successfully");
            setIsEditModalOpen(false);
            fetchUsers();
        } catch (err) {
            toast.error(err.response?.data?.detail || "Failed to update user");
        }
    };

    const filteredUsers = users.filter(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const totalCredits = users.reduce((acc, u) => acc + u.credits, 0);
    const activeUsers = users.filter(u => u.is_active).length;

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            {/* Header Stats */}
            <div className="dashboard-grid" style={{ marginBottom: '2.5rem' }}>
                <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: 'var(--primary)', borderRadius: '12px' }}>
                        <Users size={24} color="white" />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Users</h3>
                        <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{users.length}</p>
                    </div>
                </div>
                <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: '#3b82f6', borderRadius: '12px' }}>
                        <CheckCircle2 size={24} color="white" />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Active Accounts</h3>
                        <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{activeUsers}</p>
                    </div>
                </div>
                <div className="glass-panel" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.5rem' }}>
                    <div style={{ padding: '1rem', background: '#8b5cf6', borderRadius: '12px' }}>
                        <CreditCard size={24} color="white" />
                    </div>
                    <div>
                        <h3 style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Allocated Credits</h3>
                        <p style={{ fontSize: '1.5rem', fontWeight: 600 }}>{totalCredits}</p>
                    </div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>User Management</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Control access, assign credits, and monitor users.</p>
                </div>
                <div className="glass-panel" style={{ padding: '0.4rem 0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={18} color="var(--text-muted)" />
                    <input 
                        type="text" 
                        placeholder="Search user email..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ background: 'transparent', border: 'none', width: '250px', outline: 'none', color: 'white' }}
                    />
                </div>
            </div>

            <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ textAlign: 'left', padding: '1rem' }}>User</th>
                            <th style={{ textAlign: 'left', padding: '1rem' }}>Status</th>
                            <th style={{ textAlign: 'left', padding: '1rem' }}>Credits</th>
                            <th style={{ textAlign: 'left', padding: '1rem' }}>Daily Limit</th>
                            <th style={{ textAlign: 'left', padding: '1rem' }}>Role</th>
                            <th style={{ textAlign: 'right', padding: '1rem' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem' }}>Loading Users...</td></tr>
                        ) : filteredUsers.length > 0 ? filteredUsers.map(u => (
                            <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: u.is_admin ? 'var(--primary)44' : 'rgba(255,255,255,0.05)', color: u.is_admin ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                            {u.is_admin ? <Shield size={18} /> : <User size={18} />}
                                        </div>
                                        <div style={{ fontWeight: '500' }}>{u.email}</div>
                                    </div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                                        {u.is_active ? 'Active' : 'Blocked'}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>{u.credits} CP</td>
                                <td style={{ padding: '1rem' }}>{u.daily_limit} Msgs</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: u.is_admin ? 'rgba(var(--primary-rgb), 0.1)' : 'rgba(255,255,255,0.05)', color: u.is_admin ? 'var(--primary)' : 'var(--text-muted)', border: '1px solid' + (u.is_admin ? ' var(--primary)44' : ' rgba(255,255,255,0.1)') }}>
                                        {u.is_main_admin ? 'Main Admin' : u.is_admin ? 'Admin' : 'User'}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <button onClick={() => openEdit(u)} className="btn" style={{ padding: '0.5rem' }}><Edit3 size={16} /></button>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No users found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && (
                <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="glass-panel" 
                        style={{ width: '100%', maxWidth: '450px', padding: '2rem' }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Manage User</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="btn"><X size={20} /></button>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Update limits and access for <strong>{selectedUser?.email}</strong></p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div className="input-group">
                                <label>Credits Pool</label>
                                <input 
                                    type="number" 
                                    value={editData.credits} 
                                    onChange={e => setEditData({...editData, credits: parseInt(e.target.value)})}
                                />
                            </div>
                            <div className="input-group">
                                <label>Daily Send Limit</label>
                                <input 
                                    type="number" 
                                    value={editData.daily_limit} 
                                    onChange={e => setEditData({...editData, daily_limit: parseInt(e.target.value)})}
                                />
                            </div>
                            
                            {currentAdmin.is_main_admin && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <input 
                                        type="checkbox" 
                                        id="isAdmin" 
                                        checked={editData.is_admin} 
                                        onChange={e => setEditData({...editData, is_admin: e.target.checked})}
                                        style={{ width: '18px', height: '18px' }}
                                    />
                                    <label htmlFor="isAdmin" style={{ cursor: 'pointer' }}>Grant Admin Privileges</label>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button onClick={handleUpdate} className="btn btn-primary" style={{ flex: 1 }}><Save size={18} /> Update User</button>
                                <button 
                                    onClick={() => setEditData({...editData, is_active: !editData.is_active})}
                                    className={`btn ${editData.is_active ? 'btn-outline' : 'btn-danger'}`}
                                    style={{ flex: 1, color: editData.is_active ? 'var(--error)' : 'var(--success)' }}
                                >
                                    {editData.is_active ? <Ban size={18} /> : <CheckCircle2 size={18} />}
                                    {editData.is_active ? 'Block User' : 'Unblock User'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </motion.div>
    );
}
