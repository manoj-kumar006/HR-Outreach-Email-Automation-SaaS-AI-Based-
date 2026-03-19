import React, { useState } from 'react';
import { Search, Check, MapPin, Building2, Database, Briefcase, Zap, ArrowRight, Sparkles } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { getAuthHeader } from '../api/auth';

const API_BASE = 'http://localhost:8000/api';

const LeadFinder = () => {
  const [industry, setIndustry] = useState('IT Services');
  const [location, setLocation] = useState('India');
  const [loading, setLoading] = useState(false);
  const [leads, setLeads] = useState([]);
  const [selectedLeads, setSelectedLeads] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setLeads([]); 
    try {
      const response = await axios.get(`${API_BASE}/prospect`, {
        params: { industry, location },
        headers: getAuthHeader()
      });
      
      setLeads(response.data);
      setSelectedLeads([]);
      if (response.data.length === 0) {
        toast('No leads found or API error.', { icon: 'ℹ️' });
      } else {
        toast.success(`Found ${response.data.length} leads!`);
      }
    } catch (error) {
      toast.error(`Error: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (lead) => {
    const id = lead.email;
    if (selectedLeads.includes(id)) {
      setSelectedLeads(selectedLeads.filter(e => e !== id));
    } else {
      setSelectedLeads([...selectedLeads, id]);
    }
  };

  const handleImportPool = async () => {
    if (selectedLeads.length === 0) return;
    const leadsToImport = leads.filter(l => selectedLeads.includes(l.email));
    
    try {
      await axios.post(`${API_BASE}/admin/bulk_import_pool`, 
        { leads: leadsToImport },
        { headers: getAuthHeader() }
      );
      toast.success(`Successfully pushed ${leadsToImport.length} leads to the Global Pool!`);
      setSelectedLeads([]);
    } catch (error) {
      toast.error("Failed to push leads to pool.");
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2.5rem' }}>
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ 
                    background: 'rgba(234, 179, 8, 0.1)', 
                    color: '#eab308', 
                    fontSize: '0.7rem', 
                    fontWeight: 'bold', 
                    padding: '4px 10px', 
                    borderRadius: '20px',
                    border: '1px solid rgba(234, 179, 8, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                }}>
                    <Database size={12} /> GLOBAL POOL MANAGER
                </span>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: '800', letterSpacing: '-0.02em' }}>Source Global Leads</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Find high-quality HR profiles and feed our curated distribution system.</p>
        </div>
        <div className="glass-panel" style={{ padding: '1.25rem', border: '1px dashed var(--primary)44', borderRadius: '16px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'bold', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>DISTRIBUTION PIPELINE</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: '700', color: 'var(--primary)', fontSize: '1.1rem' }}>
                <Zap size={20} fill="var(--primary)" /> 10 Leads / User / Day
            </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="glass-panel" style={{ marginBottom: '3rem', padding: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 180px', gap: '1.5rem', alignItems: 'flex-end' }}>
          <div className="input-group">
            <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>
                <Briefcase size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Industry
            </label>
            <input 
              type="text" 
              placeholder="e.g. Technology, Retail" 
              value={industry} 
              onChange={(e) => setIndustry(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: '0.75rem 1rem', borderRadius: '10px', color: 'white', width: '100%' }}
            />
          </div>
          <div className="input-group">
            <label style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '0.5rem', display: 'block' }}>
                <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Location Area
            </label>
            <input 
              type="text" 
              placeholder="e.g. USA, UK, India" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', padding: '0.75rem 1rem', borderRadius: '10px', color: 'white', width: '100%' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ height: '48px', fontWeight: 'bold', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            {loading ? 'Discovering...' : <><Search size={20} /> Discover</>}
          </button>
        </form>
      </div>

      {/* Results Section */}
      {leads.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-panel" style={{ padding: '0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Sparkles size={18} color="var(--primary)" />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Found {leads.length} Verified Contacts</h3>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <button 
                    className="btn" 
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'white', border: '1px solid var(--border)', padding: '0.5rem 1.25rem' }}
                    onClick={() => setSelectedLeads(leads.map(l => l.email))}
                >
                    Select All
                </button>
                <button 
                    className="btn btn-primary" 
                    disabled={selectedLeads.length === 0}
                    onClick={handleImportPool}
                    style={{ background: 'var(--success)', border: 'none', padding: '0.5rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <Database size={18} /> Push to Global Pool ({selectedLeads.length})
                </button>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.01)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ width: '60px', padding: '1rem 2rem' }}></th>
                  <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Prospect Name</th>
                  <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Email Address</th>
                  <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Title</th>
                  <th style={{ textAlign: 'left', padding: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Company</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr 
                    key={lead.email} 
                    onClick={() => toggleSelect(lead)}
                    style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.2s' }}
                    className="lead-row"
                  >
                    <td style={{ padding: '1rem 2rem' }}>
                      <div style={{ 
                          width: 20, height: 20, borderRadius: '6px', 
                          border: '2px solid' + (selectedLeads.includes(lead.email) ? ' var(--primary)' : ' rgba(255,255,255,0.1)'),
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: selectedLeads.includes(lead.email) ? 'var(--primary)' : 'transparent',
                          transition: 'all 0.2s'
                      }}>
                        {selectedLeads.includes(lead.email) && <Check size={14} color="white" />}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontWeight: '600' }}>{lead.name}</td>
                    <td style={{ padding: '1rem', color: 'var(--primary)', opacity: 0.9 }}>{lead.email}</td>
                    <td style={{ padding: '1rem' }}>
                        <span style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.8)', border: '1px solid var(--border)' }}>
                            {lead.title || 'Decision Maker'}
                        </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--primary)11', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Building2 size={16} color="var(--primary)" />
                        </div>
                        <div>
                            <div style={{ fontWeight: '500' }}>{lead.company}</div>
                            {lead.website && <div style={{ fontSize: '0.75rem', color: 'var(--primary)', opacity: 0.8 }}>{lead.website}</div>}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default LeadFinder;
