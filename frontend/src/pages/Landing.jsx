import { motion } from 'framer-motion';
import { Mail, Search, BarChart3, Users, Check, Send, Bot, Zap, Globe, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Landing() {
    const features = [
        { 
            icon: <Search />, 
            title: "Pro Lead Finder", 
            desc: "Instantly locate verified HR managers and recruiters from top companies worldwide." 
        },
        { 
            icon: <Bot />, 
            title: "Gemini AI Engines", 
            desc: "Generate hyper-personalized email drafts tailored to each lead's specific role and company." 
        },
        { 
            icon: <BarChart3 />, 
            title: "Advanced Tracking", 
            desc: "Real-time insights into email opens and response rates to optimize your outreach." 
        },
        { 
            icon: <Users />, 
            title: "Smart CRM", 
            desc: "A dedicated workspace to manage your outreach pipeline and track relationship status." 
        },
    ];

    const instructions = [
        { 
            title: "1. Secure Connection", 
            desc: "Link your Gmail account using Google's secure OAuth 2.0. We never see your password." 
        },
        { 
            title: "2. Precision Search", 
            desc: "Use our Lead Finder to identify the right decision-makers at any company." 
        },
        { 
            title: "3. AI Personalization", 
            desc: "Draft professional, high-converting emails using Gemini AI in seconds." 
        },
        { 
            title: "4. Automate & Scale", 
            desc: "Schedule your campaigns and sit back as our agent handles the heavy lifting." 
        }
    ];

    return (
        <div style={{ 
            backgroundImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.95)), url("/bg.png")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            color: 'white', 
            minHeight: '100vh', 
            fontFamily: 'Outfit, sans-serif' 
        }}>
            {/* Navbar */}
            <nav style={{ 
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
                padding: '1.5rem 8%', position: 'sticky', top: 0, 
                background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(20px)', zIndex: 100,
                borderBottom: '1px solid rgba(255,255,255,0.05)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', boxShadow: '0 0 15px rgba(34, 197, 94, 0.3)' }}>
                        <Mail size={22} color="black" />
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-1px' }}>MailAgent</span>
                </div>
                <div style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
                    <a href="#how-it-works" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>How it Works</a>
                    <a href="#features" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Features</a>
                    <a href="#pricing" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Pricing</a>
                    <Link to="/login" style={{ color: 'white', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Login</Link>
                    <Link to="/signup" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', borderRadius: '10px' }}>Join Now</Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section style={{ padding: '10rem 8% 6rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '0', left: '50%', transform: 'translateX(-50%)', width: '80vw', height: '100vh', background: 'radial-gradient(circle, rgba(34, 197, 94, 0.08) 0%, transparent 70%)', zIndex: 0 }} />
                
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                    style={{ position: 'relative', zIndex: 1 }}
                >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '100px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.2)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '2.5rem' }}>
                        <Zap size={14} /> The Future of Outreach is Here
                    </div>
                    <h1 style={{ fontSize: '5.5rem', fontWeight: '800', marginBottom: '1.5rem', lineHeight: '0.95', letterSpacing: '-4px' }}>
                        Land Your Dream Job <br />
                        <span style={{ color: 'var(--primary)', textShadow: '0 0 30px rgba(34, 197, 94, 0.3)' }}>With AI Precision</span>
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.4rem', maxWidth: '800px', margin: '0 auto 3.5rem', lineHeight: '1.5' }}>
                        MailAgent combines Google's Gemini AI with a high-performance Lead Finder to automate 
                        your professional outreach and get you noticed by top-tier recruiters.
                    </p>
                    <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                        <Link to="/signup" className="btn btn-primary" style={{ padding: '1.125rem 2.5rem', borderRadius: '14px', fontSize: '1.125rem' }}>
                            Get Started Free
                        </Link>
                        <a href="#how-it-works" className="btn" style={{ padding: '1.125rem 2.5rem', borderRadius: '14px', fontSize: '1.125rem', background: 'transparent', border: '1px solid var(--border)' }}>
                            See How it Works
                        </a>
                    </div>
                </motion.div>
            </section>

            {/* How it Works / About Section */}
            <section id="how-it-works" style={{ padding: '8rem 8%', background: 'rgba(34, 197, 94, 0.01)' }}>
                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1rem' }}>How MailAgent Works</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Your step-by-step guide to professional automation.</p>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
                    {instructions.map((inst, i) => (
                        <div key={i} className="glass-panel" style={{ padding: '2.5rem', background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'rgba(34, 197, 94, 0.2)', marginBottom: '1rem' }}>0{i+1}</div>
                            <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem', color: 'white' }}>{inst.title}</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '1rem' }}>{inst.desc}</p>
                        </div>
                    ))}
                </div>

                <div style={{ marginTop: '6rem', display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '4rem', alignItems: 'center' }}>
                    <div style={{ padding: '3rem', borderRadius: '24px', background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.05), rgba(0,0,0,1))', border: '1px solid rgba(34, 197, 94, 0.1)' }}>
                        <h3 style={{ fontSize: '2.25rem', marginBottom: '1.5rem' }}>Global Outreach, Restricted Privacy</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', lineHeight: '1.8', marginBottom: '2rem' }}>
                            We understand the value of data. MailAgent ensures that your leads are handled with the 
                            highest standards of privacy. Our masked communication system allows you to build 
                            relationships without exposing sensitive contact details unnecessarily.
                        </p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[
                                { icon: <Globe size={18} />, text: "Access to 50M+ Professional Leads" },
                                { icon: <ShieldCheck size={18} />, text: "Secure OAuth 2.0 Auth Protocol" },
                                { icon: <Bot size={18} />, text: "Context-Aware AI Personalization" }
                            ].map((item, idx) => (
                                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#d1d5db' }}>
                                    <div style={{ color: 'var(--primary)' }}>{item.icon}</div>
                                    <span style={{ fontWeight: '500' }}>{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ position: 'relative' }}>
                        <div style={{ width: '100%', height: '400px', borderRadius: '24px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', width: '60%', height: '60%', background: 'var(--primary)', opacity: 0.15, filter: 'blur(80px)' }} />
                            <motion.div 
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Bot size={140} color="var(--primary)" style={{ opacity: 0.8 }} />
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" style={{ padding: '8rem 8%' }}>
                <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1rem' }}>High-Performance Features</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Everything you need to scale your professional network.</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                    {features.map((f, i) => (
                        <motion.div 
                            key={i}
                            whileHover={{ y: -8, scale: 1.02 }}
                            className="glass-panel"
                            style={{ padding: '3rem', textAlign: 'left' }}
                        >
                            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'rgba(34, 197, 94, 0.1)', color: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '2rem' }}>
                                {f.icon}
                            </div>
                            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>{f.title}</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.7' }}>{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" style={{ padding: '8rem 8%', textAlign: 'center', background: 'linear-gradient(to bottom, #000, #0a0a0c)' }}>
                <div style={{ marginBottom: '5rem' }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: '800', marginBottom: '1.5rem' }}>Simple Early Access Plan</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Be among the first to experience the powerhouse of email automation.</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <motion.div 
                        whileHover={{ y: -10 }}
                        className="glass-panel" 
                        style={{ padding: '4rem', width: '450px', border: '1px solid var(--primary)', position: 'relative', background: 'rgba(34, 197, 94, 0.02)' }}
                    >
                        <div style={{ position: 'absolute', top: 20, right: 20, padding: '0.4rem 1.2rem', background: 'var(--primary)', color: '#000', fontSize: '0.75rem', fontWeight: '800', borderRadius: '100px', letterSpacing: '0.1em' }}>MOST POPULAR</div>
                        <h3 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1.5rem' }}>Free Forever</h3>
                        <div style={{ fontSize: '4.5rem', fontWeight: '800', marginBottom: '2rem', display: 'flex', alignItems: 'baseline', justifyContent: 'center' }}>
                            $0
                            <span style={{ fontSize: '1.25rem', color: 'var(--text-muted)', fontWeight: '500', marginLeft: '0.5rem' }}>/ lifetime</span>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left', marginBottom: '3.5rem' }}>
                            {[
                                "10 Daily Outreach Limit",
                                "50 Startup Credits",
                                "Unlimited AI Personalization",
                                "Lead Finder Pro Access",
                                "Live Status Notification",
                                "Strict Data Masking Security"
                            ].map(item => (
                                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'rgba(34, 197, 94, 0.1)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'var(--primary)' }}>
                                        <Check size={14} strokeWidth={3} />
                                    </div>
                                    <span style={{ fontSize: '1rem', color: '#e5e7eb' }}>{item}</span>
                                </div>
                            ))}
                        </div>
                        
                        <Link to="/signup" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem', borderRadius: '16px', fontSize: '1.125rem' }}>
                            Get Started Now
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{ padding: '6rem 8%', borderTop: '1px solid var(--border)', background: '#000' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4rem', marginBottom: '6rem' }}>
                    <div style={{ maxWidth: '400px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--primary)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                <Mail size={18} color="black" />
                            </div>
                            <span style={{ fontSize: '1.5rem', fontWeight: '800' }}>MailAgent</span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', lineHeight: '1.7' }}>
                            Elevating professional outreach with cutting-edge AI. Designed for hunters who value precision, privacy, and performance.
                        </p>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8rem' }}>
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1rem' }}>Product</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <a href="#features" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Features</a>
                                <a href="#how-it-works" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Guide</a>
                                <a href="#pricing" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Pricing</a>
                            </div>
                        </div>
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '1.5rem', fontSize: '1rem' }}>Support</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Contact Us</a>
                                <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Privacy Policy</a>
                                <a href="#" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Terms of Service</a>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div style={{ padding: '2rem 0', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        © 2026 MailAgent. All rights reserved.
                    </p>
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <Globe size={18} color="var(--text-muted)" />
                        <ShieldCheck size={18} color="var(--text-muted)" />
                    </div>
                </div>
            </footer>
        </div>
    );
}
