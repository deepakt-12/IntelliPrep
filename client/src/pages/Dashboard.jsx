import React, { useState, useEffect, useMemo } from 'react';
import api from '../services/api';
import ResumeUpload from '../components/ResumeUpload';
import SkillChart from '../components/SkillChart';
import RoadmapCard from '../components/RoadmapCard';
import GitHubAnalyzer from '../components/GitHubAnalyzer';
import LoadingSpinner from '../components/LoadingSpinner';

function Dashboard() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  // Mock User Stats
  const mockUser = {
    name: 'Siddharth Raj',
    role: 'B.Tech CSE, 4th Year',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&h=100&q=80',
    cgpa: '8.61 / 10',
    experience: '1 Internship',
    location: 'Bangalore, India'
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoadingResumes(true);
    setError('');
    try {
      const response = await api.get('/resume');
      if (response.data && response.data.resumes) {
        setResumes(response.data.resumes);
        if (response.data.resumes.length > 0) {
          setSelectedResume(response.data.resumes[0]);
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load resumes. Check if backend server is online.');
    } finally {
      setLoadingResumes(false);
    }
  };

  const handleUploadSuccess = async (newResume) => {
    setResumes((prev) => [newResume, ...prev]);
    setSelectedResume(newResume);
    setActiveTab('Resume Analyzer'); // Switch to analyzer tab to show progress
    await handleAnalyze(newResume._id);
  };

  const handleAnalyze = async (id) => {
    setAnalyzing(true);
    setError('');
    try {
      const response = await api.get(`/resume/analyze/${id}`);
      if (response.data && response.data.success) {
        const { analysis, score } = response.data;
        setResumes((prevResumes) =>
          prevResumes.map((res) => {
            if (res._id === id) {
              return { ...res, analysis, score };
            }
            return res;
          })
        );
        setSelectedResume((prevSelected) => {
          if (prevSelected && prevSelected._id === id) {
            return { ...prevSelected, analysis, score };
          }
          return prevSelected;
        });
      }
    } catch (err) {
      console.error(err);
      setError('Failed to analyze resume. Make sure Gemini API Key is configured on the backend.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Helper to render Circular Progress Gauges
  const renderGauge = (score, max = 100, colorClass = '#6366f1') => {
    const value = score || 0;
    const radius = 36;
    const strokeWidth = 7;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (value / max) * circumference;

    return (
      <div className="circular-gauge">
        <svg width="86" height="86" className="circular-gauge-svg" viewBox="0 0 86 86">
          <circle
            cx="43"
            cy="43"
            r={radius}
            className="gauge-bg-circle"
            strokeWidth={strokeWidth}
          />
          <circle
            cx="43"
            cy="43"
            r={radius}
            className="gauge-val-circle"
            strokeWidth={strokeWidth}
            stroke={colorClass}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="gauge-value-text">
          <span className="gauge-score">{value}</span>
          <span className="gauge-total">/{max}</span>
        </div>
      </div>
    );
  };

  // Calculate dynamic skills based on selectedResume
  const skillCategories = useMemo(() => {
    const defaultSkills = [
      { name: 'DSA', score: 72 },
      { name: 'Web Development', score: 91 },
      { name: 'DBMS', score: 65 },
      { name: 'Operating Systems', score: 48 },
      { name: 'Computer Networks', score: 52 },
      { name: 'System Design', score: 40 }
    ];

    if (!selectedResume || !selectedResume.extractedText) return defaultSkills;

    const text = selectedResume.extractedText.toLowerCase();
    const countKeywords = (list) => {
      let matched = 0;
      list.forEach(kw => { if (text.includes(kw)) matched++; });
      return matched;
    };

    return [
      { name: 'DSA', score: Math.min(98, 45 + countKeywords(['algorithm', 'data structure', 'sorting', 'binary tree', 'graph', 'recursion']) * 10) },
      { name: 'Web Development', score: Math.min(98, 45 + countKeywords(['react', 'javascript', 'html', 'css', 'node', 'express', 'vue', 'angular', 'web']) * 8) },
      { name: 'DBMS', score: Math.min(98, 45 + countKeywords(['database', 'sql', 'mongo', 'postgres', 'nosql', 'query', 'indexing']) * 9) },
      { name: 'Operating Systems', score: Math.min(98, 40 + countKeywords(['operating system', 'process', 'thread', 'memory management', 'scheduling', 'kernel']) * 12) },
      { name: 'Computer Networks', score: Math.min(98, 40 + countKeywords(['network', 'tcp', 'ip', 'http', 'dns', 'router', 'protocol', 'port']) * 10) },
      { name: 'System Design', score: Math.min(98, 35 + countKeywords(['system design', 'scaling', 'cache', 'microservice', 'load balancer', 'distributed']) * 15) }
    ];
  }, [selectedResume]);

  // Sidebar Menu Config
  const menuItems = [
    { name: 'Dashboard', icon: '📊' },
    { name: 'Resume Analyzer', icon: '📄' },
    { name: 'Roadmap', icon: '🗺️' },
    { name: 'GitHub Analyzer', icon: '💻' },
    { name: 'LeetCode Tracker', icon: '🧩' },
    { name: 'Jobs', icon: '💼' },
    { name: 'Progress', icon: '📈' },
    { name: 'Question Bank', icon: '📚' },
    { name: 'Insights', icon: '💡' },
    { name: 'Settings', icon: '⚙️' }
  ];

  // Helper to format analysis responses
  const renderSWOTText = (text) => {
    if (!text) return null;
    return text.split('\n\n').map((block, idx) => {
      const trimmed = block.trim();
      if (!trimmed) return null;

      const cleanBlock = (str) => {
        return str.split('**').map((part, index) => 
          index % 2 === 1 ? <strong key={index} style={{ color: '#0f172a' }}>{part}</strong> : part
        );
      };

      if (trimmed.startsWith('###')) {
        return <h4 key={idx} style={{ fontSize: '0.92rem', color: '#0f172a', fontWeight: '700', marginTop: '14px', marginBottom: '6px' }}>{cleanBlock(trimmed.replace('###', ''))}</h4>;
      }
      if (trimmed.startsWith('##') || trimmed.startsWith('#')) {
        return <h3 key={idx} style={{ fontSize: '1rem', color: '#0f172a', fontWeight: '800', marginTop: '18px', marginBottom: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '4px' }}>{cleanBlock(trimmed.replace(/^#+\s*/, ''))}</h3>;
      }

      if (trimmed.startsWith('-') || trimmed.startsWith('*') || /^\d+\./.test(trimmed)) {
        return (
          <ul key={idx} style={{ paddingLeft: '16px', marginBottom: '12px', listStyleType: 'disc' }}>
            {trimmed.split('\n').map((item, itemIdx) => (
              <li key={itemIdx} style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '4px' }}>
                {cleanBlock(item.replace(/^[-*\s]|\d+\.\s*/, ''))}
              </li>
            ))}
          </ul>
        );
      }

      return (
        <p key={idx} style={{ fontSize: '0.85rem', color: 'var(--text-dark)', marginBottom: '12px', lineHeight: '1.4' }}>
          {cleanBlock(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="app-container">
      {/* 1. Left Sidebar Navigation */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src="/logo.png" alt="IntelliPrep AI" style={{ height: '44px', objectFit: 'contain' }} />
        </div>

        <div className="sidebar-search-container">
          <input type="text" className="sidebar-search-input" placeholder="Search..." readOnly />
          <span className="sidebar-search-badge">⌘K</span>
        </div>

        <div className="sidebar-menu">
          {menuItems.map((item) => (
            <div
              key={item.name}
              className={`sidebar-menu-item ${activeTab === item.name ? 'active' : ''}`}
              onClick={() => setActiveTab(item.name)}
            >
              <span className="sidebar-menu-icon">{item.icon}</span>
              <span>{item.name}</span>
            </div>
          ))}
        </div>

        {/* Upgrade Card removed */}
      </aside>

      {/* 2. Main Workspace */}
      <main className="main-workspace">
        {/* Workspace Header */}
        <header className="workspace-header">
          <div className="workspace-title-section">
            <h1 className="workspace-title">{activeTab}</h1>
            <p className="workspace-subtitle">Your AI-Powered Placement Companion</p>
          </div>

          <div className="workspace-header-actions">
            <div className="action-icon-btn">
              🔔
              <span className="btn-badge">3</span>
            </div>
            <div className="action-icon-btn">☀️</div>
            
            <div className="header-user-profile">
              <img src={mockUser.avatar} alt={mockUser.name} className="header-user-avatar" />
              <div className="header-user-info">
                <span className="header-user-name">{mockUser.name}</span>
                <span className="header-user-role">{mockUser.role}</span>
              </div>
              <span style={{ fontSize: '0.8rem', marginLeft: '4px', opacity: 0.5 }}>▼</span>
            </div>
          </div>
        </header>

        {error && (
          <div className="alert alert-danger">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* 3. Render content matching activeTab */}
        {activeTab === 'Dashboard' && (
          <>
            {/* Top Metrics Row */}
            <section className="metrics-row">
              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Resume Score</h3>
                {renderGauge(selectedResume?.score || 82, 100, '#6366f1')}
                <p className="metric-gauge-footer">Great! Keep improving 🚀</p>
              </div>

              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Skill Strength</h3>
                {/* Micro Radar chart representation */}
                <div style={{ width: '86px', height: '86px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="70" height="70" viewBox="0 0 70 70">
                    <polygon points="35,10 60,25 50,55 20,55 10,25" fill="none" stroke="#f1f5f9" strokeWidth="1" />
                    <polygon points="35,20 50,30 45,45 25,48 20,32" fill="var(--primary-glow)" stroke="var(--primary)" strokeWidth="1.5" />
                  </svg>
                </div>
                <p className="metric-gauge-footer">Strong in Web Dev</p>
              </div>

              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Interview Readiness</h3>
                {renderGauge(selectedResume?.score ? Math.round(selectedResume.score * 0.93) : 76, 100, '#10b981')}
                <p className="metric-gauge-footer">Good! Keep Practicing</p>
              </div>

              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Placement Readiness</h3>
                {renderGauge(selectedResume?.score ? Math.round(selectedResume.score * 0.83) : 68, 100, '#0ea5e9')}
                <p className="metric-gauge-footer">On the right track 💪</p>
              </div>
            </section>

            {/* Split layout: Center panel + Profile overview */}
            <div className="workspace-grid">
              {/* Left/Center Pane */}
              <div className="center-pane">
                {/* Skill Analysis Card */}
                <div className="dashboard-card">
                  <div className="card-title-bar">
                    <h2 className="card-title">Skill Analysis</h2>
                    <span className="card-action-link" style={{ cursor: 'pointer' }}>View All Skills →</span>
                  </div>

                  <div className="skill-analysis-layout">
                    {/* SVG Radar Chart component */}
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <SkillChart resume={selectedResume} />
                    </div>

                    {/* Progress meters */}
                    <div>
                      {skillCategories.map((skill, index) => (
                        <div key={index} className="skill-progress-item">
                          <div className="skill-progress-header">
                            <span>{skill.name}</span>
                            <span>{skill.score}%</span>
                          </div>
                          <div className="skill-progress-bg">
                            <div
                              className="skill-progress-fill"
                              style={{ width: `${skill.score}%`, background: index % 2 === 0 ? 'var(--primary)' : 'var(--secondary)' }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Personalized 8 Week Roadmap */}
                <div className="dashboard-card">
                  <div className="card-title-bar">
                    <h2 className="card-title">Personalized Roadmap</h2>
                    <span className="card-action-link">8 Week Plan</span>
                  </div>

                  <div className="roadmap-timeline-grid">
                    {/* Timeline List */}
                    <div className="weekly-roadmap-list">
                      <div className="weekly-roadmap-timeline-line"></div>
                      
                      <div className="weekly-roadmap-item active">
                        <div className="weekly-roadmap-circle"></div>
                        <div className="weekly-roadmap-details">
                          <span className="weekly-roadmap-week">Week 1</span>
                          <span className="weekly-roadmap-title">Operating Systems</span>
                        </div>
                        <span className="weekly-roadmap-status in-progress">In Progress</span>
                      </div>

                      <div className="weekly-roadmap-item">
                        <div className="weekly-roadmap-circle"></div>
                        <div className="weekly-roadmap-details">
                          <span className="weekly-roadmap-week">Week 2</span>
                          <span className="weekly-roadmap-title">Computer Networks</span>
                        </div>
                        <span className="weekly-roadmap-status upcoming">Upcoming</span>
                      </div>

                      <div className="weekly-roadmap-item">
                        <div className="weekly-roadmap-circle"></div>
                        <div className="weekly-roadmap-details">
                          <span className="weekly-roadmap-week">Week 3</span>
                          <span className="weekly-roadmap-title">DBMS Advanced</span>
                        </div>
                        <span className="weekly-roadmap-status upcoming">Upcoming</span>
                      </div>

                      <div className="weekly-roadmap-item">
                        <div className="weekly-roadmap-circle"></div>
                        <div className="weekly-roadmap-details">
                          <span className="weekly-roadmap-week">Week 4</span>
                          <span className="weekly-roadmap-title">System Design Basics</span>
                        </div>
                        <span className="weekly-roadmap-status upcoming">Upcoming</span>
                      </div>
                    </div>

                    {/* Focus Task Card */}
                    <div className="this-week-focus-card">
                      <h4 className="focus-card-title">This Week's Focus</h4>
                      <div className="focus-checkbox-list">
                        <div className="focus-checkbox-item checked">
                          <div className="focus-checkbox-indicator">✓</div>
                          <span>Processes & Threads</span>
                        </div>
                        <div className="focus-checkbox-item checked">
                          <div className="focus-checkbox-indicator">✓</div>
                          <span>CPU Scheduling</span>
                        </div>
                        <div className="focus-checkbox-item">
                          <div className="focus-checkbox-indicator"></div>
                          <span>Deadlocks</span>
                        </div>
                        <div className="focus-checkbox-item">
                          <div className="focus-checkbox-indicator"></div>
                          <span>Memory Management</span>
                        </div>
                      </div>
                      
                      <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-dark)', fontWeight: '600', marginBottom: '4px' }}>
                          <span>Progress</span>
                          <span>60%</span>
                        </div>
                        <div style={{ height: '4px', background: '#e2e8f0', borderRadius: '2px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: '60%', background: 'var(--success)' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Pane */}
              <div className="right-pane">
                {/* Profile Overview (Purple Gradient Card) */}
                <div className="profile-overview-card">
                  <h2 className="profile-overview-title">👑 Profile Overview</h2>
                  
                  <div className="profile-overview-list">
                    <div className="profile-overview-item">
                      <span className="profile-overview-icon">🎓</span>
                      <span className="profile-overview-label">{mockUser.role}</span>
                      <span className="profile-overview-val">2022 - 2026</span>
                    </div>

                    <div className="profile-overview-item">
                      <span className="profile-overview-icon">⭐</span>
                      <span className="profile-overview-label">CGPA</span>
                      <span className="profile-overview-val">{mockUser.cgpa}</span>
                    </div>

                    <div className="profile-overview-item">
                      <span className="profile-overview-icon">💼</span>
                      <span className="profile-overview-label">Experience</span>
                      <span className="profile-overview-val">{mockUser.experience}</span>
                    </div>

                    <div className="profile-overview-item">
                      <span className="profile-overview-icon">📍</span>
                      <span className="profile-overview-label">Location</span>
                      <span className="profile-overview-val">{mockUser.location}</span>
                    </div>
                  </div>

                  <button className="profile-overview-btn" onClick={() => setActiveTab('Settings')}>
                    View Full Profile →
                  </button>
                </div>

                {/* Upcoming Mock Interview card removed */}

                {/* Top Skills Card */}
                <div className="dashboard-card">
                  <div className="card-title-bar">
                    <h2 className="card-title">Top Skills</h2>
                    <span className="card-action-link" style={{ fontSize: '0.75rem' }}>View All</span>
                  </div>

                  <div className="skill-progress-list">
                    <div className="skill-progress-item">
                      <div className="skill-progress-header">
                        <span>JavaScript</span>
                        <span>90%</span>
                      </div>
                      <div className="skill-progress-bg">
                        <div className="skill-progress-fill" style={{ width: '90%' }}></div>
                      </div>
                    </div>

                    <div className="skill-progress-item">
                      <div className="skill-progress-header">
                        <span>React</span>
                        <span>85%</span>
                      </div>
                      <div className="skill-progress-bg">
                        <div className="skill-progress-fill" style={{ width: '85%' }}></div>
                      </div>
                    </div>

                    <div className="skill-progress-item">
                      <div className="skill-progress-header">
                        <span>Node.js</span>
                        <span>80%</span>
                      </div>
                      <div className="skill-progress-bg">
                        <div className="skill-progress-fill" style={{ width: '80%' }}></div>
                      </div>
                    </div>

                    <div className="skill-progress-item">
                      <div className="skill-progress-header">
                        <span>MongoDB</span>
                        <span>75%</span>
                      </div>
                      <div className="skill-progress-bg">
                        <div className="skill-progress-fill" style={{ width: '75%' }}></div>
                      </div>
                    </div>

                    <div className="skill-progress-item">
                      <div className="skill-progress-header">
                        <span>HTML/CSS</span>
                        <span>90%</span>
                      </div>
                      <div className="skill-progress-bg">
                        <div className="skill-progress-fill" style={{ width: '90%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity Card */}
                <div className="dashboard-card">
                  <div className="card-title-bar">
                    <h2 className="card-title">Recent Activity</h2>
                    <span className="card-action-link">View All</span>
                  </div>

                  <div className="activity-list">
                    <div className="activity-item">
                      <div className="activity-icon-container">📄</div>
                      <div className="activity-details">
                        <div className="activity-title">Resume uploaded</div>
                        <div className="activity-time">2 hours ago</div>
                      </div>
                    </div>

                    <div className="activity-item">
                      <div className="activity-icon-container">🔍</div>
                      <div className="activity-details">
                        <div className="activity-title">Resume analyzed</div>
                        <div className="activity-time">2 hours ago</div>
                      </div>
                    </div>

                    <div className="activity-item">
                      <div className="activity-icon-container">✓</div>
                      <div className="activity-details">
                        <div className="activity-title">Mock interview completed</div>
                        <div className="activity-time">Yesterday</div>
                      </div>
                    </div>

                    <div className="activity-item">
                      <div className="activity-icon-container">💻</div>
                      <div className="activity-details">
                        <div className="activity-title">GitHub profile scanned</div>
                        <div className="activity-time">2 days ago</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Tab: Resume Analyzer */}
        {activeTab === 'Resume Analyzer' && (
          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '28px' }}>
            {/* Sidebar list of Resumes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <ResumeUpload onUploadSuccess={handleUploadSuccess} />

              <div className="dashboard-card" style={{ flex: 1 }}>
                <h2 className="panel-title" style={{ fontSize: '1.05rem', marginBottom: '16px' }}>Scan History</h2>
                {loadingResumes ? (
                  <LoadingSpinner message="Scanning database..." size="small" />
                ) : resumes.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: '0.85rem' }}>No resumes uploaded.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {resumes.map((res) => (
                      <div
                        key={res._id}
                        onClick={() => setSelectedResume(res)}
                        style={{
                          padding: '12px 14px',
                          background: selectedResume?._id === res._id ? 'var(--primary-light)' : '#f8fafc',
                          border: `1px solid ${selectedResume?._id === res._id ? 'var(--primary)' : 'var(--border-light)'}`,
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: '600', color: '#0f172a' }}>{res.fileName}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginTop: '2px' }}>
                            {new Date(res.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        {res.score !== undefined && (
                          <span style={{ fontSize: '0.75rem', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>
                            {res.score}/100
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Analysis report viewer */}
            <div className="dashboard-card" style={{ minHeight: '500px' }}>
              {analyzing ? (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '60px 0' }}>
                  <div className="spinner" style={{ width: '40px', height: '40px', marginBottom: '16px' }}></div>
                  <h3 style={{ fontSize: '1.1rem', color: '#0f172a' }}>AI Scanning Document...</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '280px', textAlign: 'center' }}>
                    We are reading text variables, building scores, and sorting SWOT parameters.
                  </p>
                </div>
              ) : selectedResume ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px', marginBottom: '20px' }}>
                    <div>
                      <h2 style={{ fontSize: '1.25rem', color: '#0f172a', fontWeight: '700' }}>{selectedResume.fileName}</h2>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>
                        Scanned on {new Date(selectedResume.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {selectedResume.score !== undefined && (
                      <div style={{ background: 'rgba(99,102,241,0.08)', padding: '8px 16px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--primary)' }}>{selectedResume.score}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>Score</div>
                      </div>
                    )}
                  </div>

                  <div>
                    {selectedResume.analysis ? (
                      <div>{renderSWOTText(selectedResume.analysis)}</div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.85rem' }}>No AI Analysis details found.</p>
                        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={() => handleAnalyze(selectedResume._id)}>
                          Start Scan Analysis
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: 'var(--text-muted)' }}>
                  <span style={{ fontSize: '3rem', marginBottom: '16px' }}>📄</span>
                  <h3>No Document Selected</h3>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Mock Interviews removed */}

        {/* Tab: Roadmap */}
        {activeTab === 'Roadmap' && (
          <div className="dashboard-card">
            <RoadmapCard resume={selectedResume} />
          </div>
        )}

        {/* Tab: GitHub Analyzer */}
        {activeTab === 'GitHub Analyzer' && (
          <div style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <GitHubAnalyzer />
          </div>
        )}

        {/* Tab: Settings */}
        {activeTab === 'Settings' && (
          <div className="dashboard-card" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Account Settings</h2>
            
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" value={mockUser.name} readOnly />
            </div>

            <div className="form-group" style={{ marginTop: '16px' }}>
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value="siddharth.raj@domain.com" readOnly />
            </div>

            <div className="form-group" style={{ marginTop: '16px' }}>
              <label className="form-label">Academic Profile</label>
              <input type="text" className="form-input" value={mockUser.role} readOnly />
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '20px' }}>
              Profile details are automatically extracted from your uploaded active resume and synchronized.
            </p>
          </div>
        )}

        {/* Default Fallback for other tabs */}
        {!['Dashboard', 'Resume Analyzer', 'Roadmap', 'GitHub Analyzer', 'Settings'].includes(activeTab) && (
          <div className="dashboard-card" style={{ textAlign: 'center', padding: '100px 20px' }}>
            <span style={{ fontSize: '4rem', marginBottom: '16px', display: 'block' }}>🚀</span>
            <h2 style={{ color: '#0f172a', marginBottom: '8px' }}>{activeTab} module is coming soon!</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>We are tuning these placement training elements for your profile.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
