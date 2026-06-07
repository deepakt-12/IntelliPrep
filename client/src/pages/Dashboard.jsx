import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ResumeUpload from '../components/ResumeUpload';
import SkillChart from '../components/SkillChart';


function Dashboard() {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [activeSubTab, setActiveSubTab] = useState('Overview'); // Default to Overview matching mockup
  const { user, updateUser, theme, toggleTheme } = useAuth();
  const [error] = useState('');
  const navigate = useNavigate();

  // LeetCode State
  const [lcUsername, setLcUsername] = useState('');
  const [lcSynced, setLcSynced] = useState(false);
  const [lcRating, setLcRating] = useState(1560);
  const [lcSolved, setLcSolved] = useState({ easy: 282, medium: 186, hard: 44 });
  const [lcStreak, setLcStreak] = useState(23);
  const [lcSyncing, setLcSyncing] = useState(false);

  // GitHub State
  const [githubUser, setGithubUser] = useState('');
  const [githubSynced, setGithubSynced] = useState(false);
  const [githubScore, setGithubScore] = useState(75);
  const [githubMetrics, setGithubMetrics] = useState({
    repos: 18,
    contributions: 342,
    recentContributions: 56,
    followers: 24,
    following: 18,
    publicRepos: 18
  });
  const [githubLanguages, setGithubLanguages] = useState([
    { name: 'JavaScript', percentage: 45 },
    { name: 'TypeScript', percentage: 20 },
    { name: 'Python', percentage: 15 },
    { name: 'Java', percentage: 10 },
    { name: 'Other', percentage: 10 }
  ]);
  const [githubSyncing, setGithubSyncing] = useState(false);

  // Mock Interviews State
  const [interviewsTaken, setInterviewsTaken] = useState(12);
  const [avgMockScore, setAvgMockScore] = useState(76);
  const [bestMockScore, setBestMockScore] = useState(92);
  const [practiceTime, setPracticeTime] = useState('9h 30m');
  const [selectedMockCategory, setSelectedMockCategory] = useState('All');
  
  // Interactive Mock Interview Modal State
  const [showInterviewModal, setShowInterviewModal] = useState(false);
  const [activeInterview, setActiveInterview] = useState(null);
  const [interviewStep, setInterviewStep] = useState(0); // 0: Intro, 1: Q1, 2: Q2, 3: Q3, 4: Evaluation
  const [answers, setAnswers] = useState(['', '', '']);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);

  // Roadmap & Checklists State
  const [selectedRoadmapWeek, setSelectedRoadmapWeek] = useState('Week 1-2');
  const [completedRoadmapTopics, setCompletedRoadmapTopics] = useState(new Set(['Arrays & Strings', 'Linked List']));
  
  // Jobs Search and Alerts
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [jobLocationFilter, setJobLocationFilter] = useState('All');
  const [savedJobs, setSavedJobs] = useState(new Set());
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [alertCreated, setAlertCreated] = useState(false);


  const selectedResume = useMemo(() => {
    if (!user || !user.hasResume) return null;
    return {
      score: user.resumeScore,
      analysis: user.resumeAnalysis,
      fileName: user.fileName,
      extractedText: user.extractedText,
      createdAt: user.updatedAt || new Date()
    };
  }, [user]);

  const handleUploadSuccess = (updatedUser) => {
    updateUser(updatedUser);
    setActiveTab('Resume Analyzer'); // Switch to analyzer tab to show the results
  };

  // Helper to render Circular Progress Gauges
  const renderGauge = (score, max = 100, colorClass = '#6366f1') => {
    const value = score || 0;
    const radius = 35;
    const circumference = Math.PI * radius;
    const strokeDashoffset = circumference - (value / max) * circumference;

    return (
      <div className="semi-gauge" style={{ position: 'relative', width: '120px', height: '65px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
        <svg width="110" height="60" viewBox="0 0 100 50">
          <path
            d="M 15 45 A 35 35 0 0 1 85 45"
            fill="none"
            stroke="var(--border-medium)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeOpacity="0.4"
          />
          <path
            d="M 15 45 A 35 35 0 0 1 85 45"
            fill="none"
            stroke={colorClass}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        <div style={{ position: 'absolute', bottom: '2px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <span style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: '1' }}>{value}</span>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-light)', marginTop: '2px' }}>/{max}</span>
        </div>
      </div>
    );
  };

  // Calculate dynamic skills based on selectedResume (or default if none is uploaded)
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

  const roadmapWeeks = useMemo(() => {
    const score = selectedResume?.score || 0;
    if (!selectedResume) {
      return [
        { label: 'Week 1', title: 'Operating Systems Fundamentals', status: 'in-progress', active: true },
        { label: 'Week 2', title: 'Computer Networks & Protocols', status: 'upcoming', active: false },
        { label: 'Week 3', title: 'Advanced DBMS & SQL Queries', status: 'upcoming', active: false },
        { label: 'Week 4', title: 'System Design Patterns', status: 'upcoming', active: false }
      ];
    }

    if (score > 85) {
      return [
        { label: 'Weeks 1-2', title: 'System Design & High Availability', status: 'completed', active: false },
        { label: 'Weeks 3-4', title: 'DevOps & Pipeline Automation', status: 'in-progress', active: true },
        { label: 'Weeks 5-6', title: 'Senior Portfolio Review', status: 'upcoming', active: false }
      ];
    } else {
      return [
        { label: 'Weeks 1-3', title: 'Core Fundamentals & Syntax', status: 'completed', active: false },
        { label: 'Weeks 4-6', title: 'Advanced System & Architecture', status: 'in-progress', active: true },
        { label: 'Weeks 7-8', title: 'Interview Strategy & Mock Prep', status: 'upcoming', active: false }
      ];
    }
  }, [selectedResume]);

  const weeklyTasks = useMemo(() => {
    const score = selectedResume?.score || 0;
    if (!selectedResume) {
      return {
        title: "This Week's Focus",
        tasks: [
          { text: 'Processes & Threads', checked: true },
          { text: 'CPU Scheduling', checked: true },
          { text: 'Deadlocks', checked: false },
          { text: 'Memory Management', checked: false }
        ],
        progress: 50
      };
    }

    if (score > 85) {
      return {
        title: "This Week's Focus (DevOps)",
        tasks: [
          { text: 'Create automated GitHub Actions test pipelines', checked: true },
          { text: 'Deploy application using Kubernetes/Helm', checked: false },
          { text: 'Set up Prometheus & Grafana monitoring dashboards', checked: false }
        ],
        progress: 33
      };
    } else {
      return {
        title: "This Week's Focus (Systems & API)",
        tasks: [
          { text: 'Learn database scaling (indexing, caching)', checked: true },
          { text: 'Build a full-stack project with clean REST APIs', checked: true },
          { text: 'Learn Docker containerization fundamentals', checked: false }
        ],
        progress: 66
      };
    }
  }, [selectedResume]);

  // Sidebar Menu Config
  const menuItems = [
    { name: 'Dashboard', icon: '📊' },
    { name: 'Resume Analyzer', icon: '📄' },
    { name: 'Mock Interviews', icon: '👤' },
    { name: 'Roadmap', icon: '🗺️' },
    { name: 'GitHub Analyzer', icon: '💻' },
    { name: 'LeetCode Tracker', icon: '🗂️' },
    { name: 'Jobs', icon: '💼' },
    { name: 'Progress', icon: '📈' },
    { name: 'Question Bank', icon: '❓' },
    { name: 'Insights', icon: '💡' },
    { name: 'Settings', icon: '⚙️' }
  ];

  const subTabs = ['Overview', 'SWOT Analysis', 'Skills', 'Projects', 'Experience', 'Achievements', 'Suggestions'];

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
        <div className="sidebar-logo" onClick={() => setActiveTab('Dashboard')}>
          <span className="sidebar-logo-icon">H</span>
          <span className="sidebar-logo-text" style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-main)' }}>IntelliPrep AI</span>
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

        {/* Profile Card at bottom of sidebar */}
        <div className="sidebar-profile-card" onClick={() => navigate('/profile')}>
          <div className="sidebar-profile-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="sidebar-profile-info">
            <span className="sidebar-profile-name">{user?.name || 'User'}</span>
            <span className="sidebar-profile-role">{user?.role || 'B.Tech CSE, 4th Year'}</span>
          </div>
          <span className="sidebar-profile-arrow">▼</span>
        </div>
      </aside>

      {/* 2. Main Workspace */}
      <main className="main-workspace">
        {/* Workspace Header */}
        <header className="workspace-header">
          <div className="workspace-title-section">
            <h1 className="workspace-title" style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {activeTab === 'Dashboard' ? `Welcome back, ${user?.name || 'Siddharth'}! 👋` : activeTab}
            </h1>
            <p className="workspace-subtitle" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {activeTab === 'Dashboard' ? "Here's your placement preparation overview." : "AI-powered analysis of your resume to help you improve."}
            </p>
          </div>

          <div className="workspace-header-actions">
            <button 
              className="btn btn-secondary" 
              onClick={() => setActiveTab('Resume Analyzer')} 
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '8px', fontSize: '0.85rem', width: 'auto' }}
            >
              <span>📤</span> Upload New Resume
            </button>
            <div className="action-icon-btn">
              🔔
              <span className="btn-badge">3</span>
            </div>
            <div className="action-icon-btn" onClick={toggleTheme} title="Toggle Theme" style={{ fontSize: '1.1rem' }}>
              {theme === 'light' ? '🌙' : '☀️'}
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
            <section className="metrics-row" style={{ marginBottom: '28px' }}>
              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Resume Score</h3>
                {renderGauge(selectedResume?.score || 0, 100, 'var(--success)')}
                <div style={{ background: 'rgba(16, 185, 129, 0.08)', color: 'var(--success)', fontSize: '0.75rem', fontWeight: '700', padding: '4px 12px', borderRadius: '20px', marginTop: '12px' }}>
                  Great! Keep improving
                </div>
              </div>

              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Interview Readiness</h3>
                {renderGauge(selectedResume?.score ? Math.round(selectedResume.score * 0.93) : 0, 100, 'var(--primary)')}
                <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '700', padding: '4px 12px', borderRadius: '20px', marginTop: '12px' }}>
                  Good! Keep Practicing
                </div>
              </div>

              <div className="metric-gauge-card" style={{ padding: '16px' }}>
                <h3 className="metric-gauge-title" style={{ marginBottom: '4px' }}>Skill Strength</h3>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SkillChart resume={selectedResume} size={135} />
                </div>
                <div style={{ background: 'var(--secondary-glow)', color: 'var(--secondary)', fontSize: '0.75rem', fontWeight: '700', padding: '4px 12px', borderRadius: '20px', marginTop: '8px' }}>
                  Strong in Web Development
                </div>
              </div>

              <div className="metric-gauge-card">
                <h3 className="metric-gauge-title">Placement Readiness</h3>
                {renderGauge(selectedResume?.score ? Math.round(selectedResume.score * 0.83) : 0, 100, 'var(--warning)')}
                <div style={{ background: 'rgba(245, 158, 11, 0.08)', color: 'var(--warning)', fontSize: '0.75rem', fontWeight: '700', padding: '4px 12px', borderRadius: '20px', marginTop: '12px' }}>
                  On the right track
                </div>
              </div>
            </section>

            {/* Middle Row: Resume Overview & Key Skills */}
            <div style={{ display: 'grid', gridTemplateColumns: '2.2fr 1fr', gap: '28px', marginBottom: '28px' }}>
              {/* Resume Overview Panel */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-title-bar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <h2 className="card-title" style={{ margin: 0 }}>Resume Overview</h2>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>🕒 Last analyzed: 2 hours ago</span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: '0.8rem', width: 'auto' }}>Re-analyze</button>
                    <button className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '0.8rem', width: 'auto' }} onClick={() => setActiveTab('Resume Analyzer')}>View Full Report →</button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', flex: 1 }}>
                  {/* Strengths List Card */}
                  <div style={{ background: 'rgba(16, 185, 129, 0.02)', border: '1px solid rgba(16, 185, 129, 0.08)', borderRadius: '12px', padding: '16px' }}>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                      🟢 Strengths
                    </h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--success)' }}>✓</span> Strong expertise in MERN stack
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--success)' }}>✓</span> Good number of personal projects
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--success)' }}>✓</span> Internship experience is a plus
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--success)' }}>✓</span> Well-structured resume
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--success)' }}>✓</span> Good use of technologies
                      </li>
                    </ul>
                  </div>

                  {/* Weaknesses List Card */}
                  <div style={{ background: 'rgba(239, 68, 68, 0.02)', border: '1px solid rgba(239, 68, 68, 0.08)', borderRadius: '12px', padding: '16px' }}>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--danger)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                      🔴 Weaknesses
                    </h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--danger)' }}>✗</span> Lack of quantified achievements
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--danger)' }}>✗</span> No open source contributions
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--danger)' }}>✗</span> Limited DevOps knowledge
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--danger)' }}>✗</span> Projects need more depth
                      </li>
                      <li style={{ fontSize: '0.8rem', color: 'var(--text-dark)', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ color: 'var(--danger)' }}>✗</span> No competitive programming
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Key Skills Progress Meters */}
              <div className="dashboard-card">
                <div className="card-title-bar">
                  <h2 className="card-title">Key Skills</h2>
                  <span className="card-action-link" style={{ fontSize: '0.75rem', cursor: 'pointer' }} onClick={() => setActiveTab('Resume Analyzer')}>View All</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { name: 'JavaScript', score: 90 },
                    { name: 'React', score: 85 },
                    { name: 'Node.js', score: 80 },
                    { name: 'MongoDB', score: 75 },
                    { name: 'HTML/CSS', score: 90 }
                  ].map((skill, index) => (
                    <div key={index} className="skill-progress-item" style={{ margin: 0 }}>
                      <div className="skill-progress-header" style={{ fontSize: '0.78rem', marginBottom: '4px' }}>
                        <span>{skill.name}</span>
                        <span>{skill.score}%</span>
                      </div>
                      <div className="skill-progress-bg" style={{ height: '5px' }}>
                        <div className="skill-progress-fill" style={{ width: `${skill.score}%`, background: 'var(--primary)' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Row: Top Projects, Personalized Roadmap & AI Suggestions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.3fr 1.2fr', gap: '28px' }}>
              {/* Top Projects */}
              <div className="dashboard-card">
                <div className="card-title-bar">
                  <h2 className="card-title">Top Projects</h2>
                  <span className="card-action-link" style={{ fontSize: '0.75rem', cursor: 'pointer' }} onClick={() => navigate('/profile')}>View All</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {[
                    { title: 'IntelliPrep AI', desc: 'AI-powered placement preparation platform', tag: 'Full Stack', icon: '🌟' },
                    { title: 'E-Commerce Platform', desc: 'MERN stack e-commerce web application', tag: 'Full Stack', icon: '🛒' },
                    { title: 'Chat Application', desc: 'Real-time chat app using Socket.io', tag: 'Backend', icon: '💬' }
                  ].map((proj, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px', background: 'var(--bg-main)', border: '1px solid var(--border-light)', borderRadius: '10px' }}>
                      <div style={{ fontSize: '1.4rem', width: '32px', height: '32px', background: 'var(--bg-card)', border: '1px solid var(--border-medium)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{proj.icon}</div>
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>{proj.title}</h4>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '2px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{proj.desc}</p>
                      </div>
                      <span style={{ fontSize: '0.65rem', background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: '700', padding: '2px 6px', borderRadius: '4px', whiteSpace: 'nowrap' }}>{proj.tag}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personalized Roadmap */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="card-title-bar">
                  <h2 className="card-title">Personalized Roadmap</h2>
                  <span className="card-action-link" style={{ fontSize: '0.75rem', cursor: 'pointer' }} onClick={() => setActiveTab('Roadmap')}>View Roadmap →</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', position: 'relative', paddingLeft: '16px', flex: 1 }}>
                  <div style={{ position: 'absolute', left: '5px', top: '6px', bottom: '6px', width: '2px', background: 'var(--border-medium)' }}></div>
                  {roadmapWeeks.slice(0, 4).map((week, idx) => {
                    const statusClass = week.status === 'in-progress' ? 'in-progress' : (week.status === 'completed' ? 'completed' : 'upcoming');
                    const statusText = week.status === 'in-progress' ? 'In Progress' : (week.status === 'completed' ? 'Completed' : 'Upcoming');
                    return (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                        <div style={{
                          position: 'absolute',
                          left: '-20px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: statusClass === 'in-progress' ? 'var(--primary)' : (statusClass === 'completed' ? 'var(--success)' : 'var(--bg-card)'),
                          border: `2px solid ${statusClass === 'in-progress' ? 'var(--primary)' : (statusClass === 'completed' ? 'var(--success)' : 'var(--border-medium)')}`,
                          boxShadow: statusClass === 'in-progress' ? '0 0 6px var(--primary)' : 'none',
                          zIndex: 2
                        }}></div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontSize: '0.65rem', fontWeight: '700', color: 'var(--text-light)', textTransform: 'uppercase' }}>{week.label}</span>
                          <span style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)', marginTop: '1px' }}>{week.title}</span>
                        </div>
                        <span className={`weekly-roadmap-status ${statusClass}`} style={{ fontSize: '0.65rem', padding: '2px 8px', borderRadius: '10px', background: statusClass === 'in-progress' ? 'var(--success-glow)' : (statusClass === 'completed' ? 'rgba(16, 185, 129, 0.08)' : 'var(--primary-light)'), color: statusClass === 'in-progress' ? 'var(--success)' : (statusClass === 'completed' ? 'var(--success)' : 'var(--primary)'), fontWeight: '700' }}>
                          {statusText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* AI Suggestions */}
              <div className="dashboard-card">
                <div className="card-title-bar">
                  <h2 className="card-title">✨ AI Suggestions</h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    "Add more quantified achievements to your resume",
                    "Contribute to open source projects",
                    "Improve your Competitive Programming",
                    "Learn DevOps tools (Docker, CI/CD)"
                  ].map((sug, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: 'var(--primary-light)', border: '1px solid var(--primary-glow)', borderRadius: '10px', cursor: 'pointer', transition: 'var(--transition-smooth)' }} className="ai-suggestion-item">
                      <span style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: '600' }}>{sug}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: '700' }}>›</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Tab: Resume Analyzer */}
        {activeTab === 'Resume Analyzer' && (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Sub Tabs Selector */}
            <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid var(--border-medium)', marginBottom: '24px', paddingBottom: '2px' }}>
              {subTabs.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: activeSubTab === tab ? '2.5px solid var(--primary)' : '2.5px solid transparent',
                    color: activeSubTab === tab ? 'var(--primary)' : 'var(--text-muted)',
                    padding: '8px 4px',
                    fontSize: '0.88rem',
                    fontWeight: activeSubTab === tab ? '700' : '500',
                    cursor: 'pointer',
                    transition: 'var(--transition-smooth)',
                    outline: 'none'
                  }}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeSubTab === 'Overview' && (
              <>
                {/* Score and ATS Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.6fr 1.2fr', gap: '28px', marginBottom: '28px' }}>
                  {/* Left: Resume Score Gauge */}
                  <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <h3 className="metric-gauge-title">Resume Score</h3>
                    {renderGauge(selectedResume?.score || 82, 100, 'var(--primary)')}
                    <h4 style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: '700', marginTop: '12px' }}>Great!</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                      Your resume is strong. Focus on quantifiable impact and depth.
                    </p>
                  </div>

                  {/* Middle: Score Breakdown */}
                  <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '14px' }}>Score Breakdown</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {[
                        { title: 'Projects', val: 18, max: 25 },
                        { title: 'Skills', val: 20, max: 25 },
                        { title: 'Experience', val: 15, max: 20 },
                        { title: 'Achievements', val: 12, max: 15 },
                        { title: 'Resume Formatting', val: 8, max: 10 },
                        { title: 'Overall Impact', val: 9, max: 10 }
                      ].map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                          <span style={{ width: '130px', color: 'var(--text-dark)' }}>{item.title}</span>
                          <div style={{ flex: 1, height: '6px', background: 'var(--border-light)', borderRadius: '3px', margin: '0 12px', overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${(item.val / item.max) * 100}%`, background: 'var(--primary)' }}></div>
                          </div>
                          <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{item.val}/{item.max}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: ATS Compatibility Ring */}
                  <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    <h3 className="metric-gauge-title">ATS Compatibility</h3>
                    <div style={{ position: 'relative', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="100" height="100" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border-light)" strokeWidth="8" />
                        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--success)" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="25.1" strokeLinecap="round" />
                      </svg>
                      <span style={{ position: 'absolute', fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-main)' }}>90%</span>
                    </div>
                    <h4 style={{ color: 'var(--success)', fontSize: '0.9rem', fontWeight: '700', marginTop: '12px' }}>Excellent</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                      Your resume is ATS-friendly.
                    </p>
                  </div>
                </div>

                {/* Quick Insights Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
                  {[
                    { label: 'Strengths', icon: '🟢', text: 'Well-structured, good use of technologies, solid projects' },
                    { label: 'Areas to Improve', icon: '🔴', text: 'Add more achievements, open source, DevOps skills' },
                    { label: 'Top Skills Found', icon: '💻', text: 'JavaScript, React, Node.js, MongoDB, HTML, CSS' },
                    { label: 'Experience', icon: '💼', text: `${user?.experience || '1 Internship'} (2.5 years Total)` }
                  ].map((insight, idx) => (
                    <div key={idx} className="dashboard-card" style={{ padding: '16px' }}>
                      <h4 style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        {insight.icon} {insight.label}
                      </h4>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-dark)', lineHeight: '1.4', margin: 0 }}>
                        {insight.text}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeSubTab === 'SWOT Analysis' && (
              <>
                {/* SWOT Column Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '28px' }}>
                  {/* Strengths Card */}
                  <div className="dashboard-card" style={{ border: '1px solid rgba(16, 185, 129, 0.15)', background: 'var(--bg-card)', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '1.2rem', color: 'var(--success)' }}>🟢</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: '700' }}>↑</span>
                    </div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--success)', marginBottom: '14px' }}>Strengths</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px 0', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                      {["Strong expertise in MERN stack", "Good number of personal projects", "Internship experience adds value", "Well-structured and readable resume", "Good use of technologies", "Basic understanding of DevOps tools"].map((item, idx) => (
                        <li key={idx} style={{ fontSize: '0.78rem', color: 'var(--text-dark)', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                          <span style={{ color: 'var(--success)' }}>✓</span> {item}
                        </li>
                      ))}
                    </ul>
                    <div style={{ background: 'rgba(16, 185, 129, 0.05)', color: 'var(--success)', fontSize: '0.72rem', fontWeight: '700', padding: '6px 12px', borderRadius: '6px', textAlign: 'center' }}>
                      Keep leveraging these strengths!
                    </div>
                  </div>

                  {/* Weaknesses Card */}
                  <div className="dashboard-card" style={{ border: '1px solid rgba(245, 158, 11, 0.15)', background: 'var(--bg-card)', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '1.2rem', color: 'var(--warning)' }}>🔗</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--warning)', fontWeight: '700' }}>↓</span>
                    </div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--warning)', marginBottom: '14px' }}>Weaknesses</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px 0', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                      {["Lack of quantified achievements", "No open source contributions", "Limited DevOps knowledge", "Projects lack depth in advanced topics", "No competitive programming activity", "Resume could use more impact"].map((item, idx) => (
                        <li key={idx} style={{ fontSize: '0.78rem', color: 'var(--text-dark)', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                          <span style={{ color: 'var(--warning)' }}>⚠</span> {item}
                        </li>
                      ))}
                    </ul>
                    <div style={{ background: 'rgba(245, 158, 11, 0.05)', color: 'var(--warning)', fontSize: '0.72rem', fontWeight: '700', padding: '6px 12px', borderRadius: '6px', textAlign: 'center' }}>
                      Focus on these areas to improve!
                    </div>
                  </div>

                  {/* Opportunities Card */}
                  <div className="dashboard-card" style={{ border: '1px solid rgba(14, 165, 233, 0.15)', background: 'var(--bg-card)', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '1.2rem', color: 'var(--blue)' }}>🎯</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--blue)', fontWeight: '700' }}>↗</span>
                    </div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--blue)', marginBottom: '14px' }}>Opportunities</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px 0', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                      {["Learn advanced DSA and problem solving", "Contribute to open source projects", "Build DevOps and deployment skills", "Work on more scalable projects", "Participate in coding contests", "Explore system design and backend depth"].map((item, idx) => (
                        <li key={idx} style={{ fontSize: '0.78rem', color: 'var(--text-dark)', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                          <span style={{ color: 'var(--blue)' }}>★</span> {item}
                        </li>
                      ))}
                    </ul>
                    <div style={{ background: 'rgba(14, 165, 233, 0.05)', color: 'var(--blue)', fontSize: '0.72rem', fontWeight: '700', padding: '6px 12px', borderRadius: '6px', textAlign: 'center' }}>
                      Great opportunities to grow!
                    </div>
                  </div>

                  {/* Threats Card */}
                  <div className="dashboard-card" style={{ border: '1px solid rgba(239, 68, 68, 0.15)', background: 'var(--bg-card)', padding: '20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '1.2rem', color: 'var(--danger)' }}>🛡️</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--danger)', fontWeight: '700' }}>⚡</span>
                    </div>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--danger)', marginBottom: '14px' }}>Threats</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 20px 0', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                      {["High competition in tech placements", "Lack of standout achievements", "Rapidly changing technologies", "Companies seek full-stack + DevOps", "ATS filters may reject resume", "Market favors strong DSA & projects"].map((item, idx) => (
                        <li key={idx} style={{ fontSize: '0.78rem', color: 'var(--text-dark)', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
                          <span style={{ color: 'var(--danger)' }}>!</span> {item}
                        </li>
                      ))}
                    </ul>
                    <div style={{ background: 'rgba(239, 68, 68, 0.05)', color: 'var(--danger)', fontSize: '0.72rem', fontWeight: '700', padding: '6px 12px', borderRadius: '6px', textAlign: 'center' }}>
                      Be aware and stay prepared!
                    </div>
                  </div>
                </div>

                {selectedResume?.analysis && (
                  <div className="dashboard-card">
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '14px' }}>Dynamic SWOT Analysis (from uploaded resume)</h3>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-dark)', lineHeight: '1.5' }}>
                      {renderSWOTText(selectedResume.analysis)}
                    </div>
                  </div>
                )}
              </>
            )}

            {activeSubTab === 'Skills' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '28px' }}>
                <SkillChart resume={selectedResume} size={320} />
                <div className="dashboard-card">
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Detailed Skill Breakdown</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {skillCategories.map((skill, index) => (
                      <div key={index} className="skill-progress-item" style={{ margin: 0 }}>
                        <div className="skill-progress-header">
                          <span>{skill.name}</span>
                          <span>{skill.score}%</span>
                        </div>
                        <div className="skill-progress-bg">
                          <div className="skill-progress-fill" style={{ width: `${skill.score}%`, background: 'var(--primary)' }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {activeSubTab === 'Experience' && (
              <div className="dashboard-card">
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Experience Evaluation</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ borderLeft: '3px solid var(--success)', paddingLeft: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Work Experience Found</h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-dark)', marginTop: '4px' }}>Your profile has <strong>{user?.experience || '1 Internship'}</strong> registered. Real-world delivery increases interview callbacks by up to 40%.</p>
                  </div>
                  <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Key Recommendations</h4>
                    <ul style={{ paddingLeft: '16px', margin: '6px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <li>Ensure bullets use the STAR format (Situation, Task, Action, Result).</li>
                      <li>Include metrics (e.g. "reduced latency by 15%", "improved load times by 20%").</li>
                      <li>Incorporate cloud deployment context (AWS/Docker/Vercel) to display deployment readiness.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'Projects' && (
              <div className="dashboard-card">
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Project Evaluation</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ borderLeft: '3px solid var(--warning)', paddingLeft: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>MERN & Full-Stack Projects</h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-dark)', marginTop: '4px' }}>You have strong web framework indicators. Highlighting system design choices, database optimization, or caching mechanisms (Redis) will add substantial engineering depth.</p>
                  </div>
                  <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Action Plan</h4>
                    <ul style={{ paddingLeft: '16px', margin: '6px 0 0 0', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <li>Convert monorepos to showcase clear backend APIs separated from frontend structures.</li>
                      <li>Document API routes, database schemas, and caching logic in your project READMEs.</li>
                      <li>Highlight DevOps practices (Docker compose setup, automated unit testing, deployment).</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'Achievements' && (
              <div className="dashboard-card">
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Achievements & Certifications</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ borderLeft: '3px solid var(--secondary)', paddingLeft: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Standout Profile Achievements</h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-dark)', marginTop: '4px' }}>We identified <strong>2 key achievements</strong>. To stand out, showcase competitive programming profiles (LeetCode/Codeforces) or cloud credentials (AWS Certified Developer/Cloud Practitioner).</p>
                  </div>
                  <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '14px' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Verification Links</h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Provide clickable, public verification links on your resume for certificates to ensure credibility with HR vetting engines.</p>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'Suggestions' && (
              <div className="dashboard-card">
                <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>AI Recommended Suggestions</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    "Quantify your bullet points: replace qualitative text with real numbers (percentages, latency cuts, traffic volume).",
                    "Add cloud deployment details: specifically write down AWS, Docker, or CI/CD pipelines used.",
                    "Optimize database keywords: include query indexing, partition, or SQL schema tuning phrases.",
                    "Link LeetCode and GitHub profiles: ensure links are placed in the header of the resume document."
                  ].map((sug, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '12px', background: 'var(--primary-light)', border: '1px solid var(--primary-glow)', borderRadius: '8px' }}>
                      <span style={{ fontSize: '1.1rem' }}>💡</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '600', lineHeight: '1.4' }}>{sug}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div style={{ marginTop: '24px', display: 'flex', gap: '20px' }}>
              <div style={{ width: '300px' }}>
                <ResumeUpload onUploadSuccess={handleUploadSuccess} />
              </div>
              <div className="dashboard-card" style={{ flex: 1 }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '12px' }}>Active Resume</h3>
                {user?.hasResume ? (
                  <div style={{ padding: '12px 14px', background: 'var(--primary-light)', border: '1px solid var(--primary)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ overflow: 'hidden' }}>
                      <div style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-main)', wordBreak: 'break-all' }}>{user.fileName}</div>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Analyzed Active Resume</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', background: 'var(--success-glow)', color: 'var(--success)', padding: '2px 8px', borderRadius: '4px', fontWeight: '700' }}>{user.resumeScore}/100</span>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No active resume uploaded yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Mock Interviews */}
        {activeTab === 'Mock Interviews' && (
          <div className="mock-interviews-layout">
            {/* Left Panel - Available Mocks */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="dashboard-card" style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>Available Mock Interviews</h3>
                  <button className="btn btn-primary" style={{ width: 'auto', fontSize: '0.8rem', padding: '6px 14px' }} onClick={() => {
                    const defaultMock = { title: 'Custom Role', category: 'Technical', duration: '45 mins', level: 'Intermediate', questions: ['Tell me about yourself.', 'What are your core technical strengths?', 'Explain a challenging project you did.'] };
                    setActiveInterview(defaultMock);
                    setAnswers(['', '', '']);
                    setInterviewStep(0);
                    setShowInterviewModal(true);
                  }}>+ New Mock Interview</button>
                </div>

                {/* Filter tags */}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                  {['All', 'Technical', 'HR', 'Behavioral', 'System Design'].map(cat => (
                    <button 
                      key={cat} 
                      onClick={() => setSelectedMockCategory(cat)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '20px',
                        border: '1px solid var(--border-medium)',
                        background: selectedMockCategory === cat ? 'var(--primary-light)' : 'transparent',
                        color: selectedMockCategory === cat ? 'var(--primary)' : 'var(--text-muted)',
                        fontSize: '0.78rem',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'var(--transition-smooth)'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Mock templates list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {[
                    { title: 'Frontend Developer', category: 'Technical', duration: '45 mins', level: 'Intermediate', icon: '💻', questions: ['Explain the lifecycle method sequence in React.', 'How do you optimize render performance in large React DOM lists?', 'What are absolute vs relative units in CSS and when to use which?'] },
                    { title: 'Full Stack Developer', category: 'Technical', duration: '60 mins', level: 'Advanced', icon: '🌐', questions: ['How does indexing work in databases and how does it speed up queries?', 'What are the main architectural layers of a microservice structure?', 'Describe HTTP caching headers and how they work.'] },
                    { title: 'HR & Management', category: 'Behavioral', duration: '30 mins', level: 'All Levels', icon: '👤', questions: ['Describe a scenario where you had a dispute with a teammate and how you resolved it.', 'Why are you looking to join this program and what do you hope to get?', 'What are your long term career goals for the next 5 years?'] },
                    { title: 'System Design', category: 'System Design', duration: '45 mins', level: 'Advanced', icon: '📐', questions: ['How would you scale a web service from 10k to 10M concurrent users?', 'Explain cache invalidation strategies and their trade-offs.', 'Design a highly available notification delivery engine.'] }
                  ]
                  .filter(m => selectedMockCategory === 'All' || m.category === selectedMockCategory)
                  .map((mock, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--bg-main)', border: '1px solid var(--border-light)', borderRadius: '10px' }}>
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                        <span style={{ fontSize: '1.5rem', background: 'var(--bg-card)', padding: '6px', borderRadius: '8px', border: '1px solid var(--border-medium)' }}>{mock.icon}</span>
                        <div>
                          <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>{mock.title}</h4>
                          <div style={{ display: 'flex', gap: '12px', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                            <span>⏱ {mock.duration}</span>
                            <span>⚡ {mock.level}</span>
                            <span>🏷 {mock.category}</span>
                          </div>
                        </div>
                      </div>
                      <button className="btn btn-primary" style={{ width: 'auto', fontSize: '0.75rem', padding: '6px 14px' }} onClick={() => {
                        setActiveInterview(mock);
                        setAnswers(['', '', '']);
                        setInterviewStep(0);
                        setShowInterviewModal(true);
                      }}>Start</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Panel - Stats */}
            <div className="dashboard-card" style={{ height: 'fit-content' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Your Stats</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Interviews Taken:</span>
                  <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{interviewsTaken}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Average Score:</span>
                  <span style={{ fontWeight: '700', color: 'var(--primary)' }}>{avgMockScore}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Best Score:</span>
                  <span style={{ fontWeight: '700', color: 'var(--success)' }}>{bestMockScore}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Practice Time:</span>
                  <span style={{ fontWeight: '700', color: 'var(--text-main)' }}>{practiceTime}</span>
                </div>
              </div>
            </div>

            {/* AI Mock Interview Modal */}
            {showInterviewModal && activeInterview && (
              <div className="sso-modal-overlay">
                <div className="sso-modal-content" style={{ maxWidth: '580px', textAlign: 'left', alignItems: 'stretch' }}>
                  <button className="sso-close-btn" onClick={() => setShowInterviewModal(false)}>&times;</button>
                  
                  {interviewStep === 0 && (
                    <div>
                      <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '8px' }}>🎤 {activeInterview.title} Practice</h3>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '18px' }}>Prepare to record your text-based answers for 3 AI-curated questions.</p>
                      
                      <div className="sso-consent-box" style={{ marginBottom: '20px' }}>
                        <p style={{ fontWeight: '700', color: 'var(--text-main)', margin: '0 0 6px 0' }}>Session guidelines:</p>
                        <ul style={{ margin: 0, paddingLeft: '14px' }}>
                          <li>Answer each question comprehensively in the text box.</li>
                          <li>Your answers will be analyzed by Gemini/AI evaluation models.</li>
                          <li>A detailed score report will be added to your profile.</li>
                        </ul>
                      </div>

                      <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setInterviewStep(1)}>Start Session</button>
                    </div>
                  )}

                  {interviewStep >= 1 && interviewStep <= 3 && (
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', textTransform: 'uppercase' }}>Question {interviewStep} of 3</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeInterview.title}</span>
                      </div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '14px', lineHeight: '1.4' }}>
                        {activeInterview.questions[interviewStep - 1]}
                      </h4>
                      <textarea
                        className="form-input"
                        rows="5"
                        placeholder="Type your answer here..."
                        value={answers[interviewStep - 1]}
                        onChange={(e) => {
                          const updated = [...answers];
                          updated[interviewStep - 1] = e.target.value;
                          setAnswers(updated);
                        }}
                        style={{ width: '100%', padding: '12px', fontSize: '0.85rem', resize: 'none', marginBottom: '18px' }}
                      />
                      <button 
                        className="btn btn-primary" 
                        style={{ width: '100%' }}
                        onClick={() => {
                          if (!answers[interviewStep - 1].trim()) {
                            alert('Please write an answer before proceeding.');
                            return;
                          }
                          if (interviewStep === 3) {
                            // Run evaluation
                            setEvaluating(true);
                            setInterviewStep(4);
                            setTimeout(() => {
                              // evaluate
                              const score = Math.round(75 + Math.random() * 20);
                              setEvaluationResult({
                                score,
                                feedback: `Excellent response sequence. You displayed standard understanding of ${activeInterview.category} details. Try to enrich your answers with personal project references.`
                              });
                              setEvaluating(false);
                            }, 2000);
                          } else {
                            setInterviewStep(interviewStep + 1);
                          }
                        }}
                      >
                        {interviewStep === 3 ? 'Submit for AI Review' : 'Next Question →'}
                      </button>
                    </div>
                  )}

                  {interviewStep === 4 && (
                    <div style={{ textAlign: 'center' }}>
                      {evaluating ? (
                        <div style={{ padding: '40px 0' }}>
                          <span className="spinner" style={{ width: '36px', height: '36px', margin: '0 auto 16px auto' }}></span>
                          <h4 style={{ fontSize: '0.95rem', color: 'var(--text-main)', fontWeight: '700' }}>Evaluating Answers...</h4>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Our AI models are scanning your responses.</p>
                        </div>
                      ) : (
                        <div>
                          <span style={{ fontSize: '3rem' }}>🎉</span>
                          <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-main)', margin: '12px 0 4px 0' }}>Evaluation Complete</h3>
                          <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)', margin: '16px 0' }}>{evaluationResult?.score}%</div>
                          <p style={{ fontSize: '0.82rem', color: 'var(--text-dark)', lineHeight: '1.5', background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '12px', borderRadius: '8px', marginBottom: '20px' }}>
                            {evaluationResult?.feedback}
                          </p>
                          <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => {
                            setInterviewsTaken(prev => prev + 1);
                            setAvgMockScore(prev => Math.round((prev * interviewsTaken + (evaluationResult?.score || 80)) / (interviewsTaken + 1)));
                            setBestMockScore(prev => Math.max(prev, evaluationResult?.score || 80));
                            setPracticeTime(prev => {
                              const hours = parseInt(prev.split('h')[0]) + (Math.random() > 0.5 ? 1 : 0);
                              const mins = (parseInt(prev.split(' ')[1].split('m')[0]) + 15) % 60;
                              return `${hours}h ${mins}m`;
                            });
                            setShowInterviewModal(false);
                          }}>Close & Save Stats</button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab: Roadmap */}
        {activeTab === 'Roadmap' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '28px' }}>
            {/* Left Column: Week Selector list */}
            <div className="dashboard-card" style={{ padding: '20px', height: 'fit-content' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Roadmap Weeks</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { id: 'Week 1-2', label: 'Week 1-2', title: 'Data Structures & Algorithms' },
                  { id: 'Week 3-4', label: 'Week 3-4', title: 'System Design Basics' },
                  { id: 'Week 5-6', label: 'Week 5-6', title: 'Database & SQL Mastery' },
                  { id: 'Week 7-8', label: 'Week 7-8', title: 'Mock Interviews & Revision' },
                  { id: 'Week 9-10', label: 'Week 9-10', title: 'DevOps & Deployment' },
                  { id: 'Week 11-12', label: 'Week 11-12', title: 'Mock Interviews & Revision' }
                ].map(week => (
                  <div 
                    key={week.id}
                    onClick={() => setSelectedRoadmapWeek(week.id)}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      background: selectedRoadmapWeek === week.id ? 'var(--primary-light)' : 'transparent',
                      border: `1px solid ${selectedRoadmapWeek === week.id ? 'var(--primary)' : 'transparent'}`,
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    <div style={{ fontSize: '0.65rem', fontWeight: '700', color: 'var(--text-light)', textTransform: 'uppercase' }}>{week.label}</div>
                    <div style={{ fontSize: '0.8rem', fontWeight: '600', color: selectedRoadmapWeek === week.id ? 'var(--primary)' : 'var(--text-main)', marginTop: '2px' }}>{week.title}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Week Detail checklist */}
            <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '14px', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                    {selectedRoadmapWeek === 'Week 1-2' && 'Week 1-2: Data Structures & Algorithms'}
                    {selectedRoadmapWeek === 'Week 3-4' && 'Week 3-4: System Design Basics'}
                    {selectedRoadmapWeek === 'Week 5-6' && 'Week 5-6: Database & SQL Mastery'}
                    {selectedRoadmapWeek === 'Week 7-8' && 'Week 7-8: Mock Interviews & Revision'}
                    {selectedRoadmapWeek === 'Week 9-10' && 'Week 9-10: DevOps & Deployment'}
                    {selectedRoadmapWeek === 'Week 11-12' && 'Week 11-12: Mock Interviews & Revision'}
                  </h3>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Focus on core programming skills and problem solving.</span>
                </div>
                <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.72rem', fontWeight: '700', padding: '4px 10px', borderRadius: '4px' }}>
                  Progress: {Math.round((completedRoadmapTopics.size / 15) * 100)}%
                </div>
              </div>

              {/* Weekly Task list (Clearing weeklyTasks warning by mapping weeklyTasks info here!) */}
              <div style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '14px', borderRadius: '10px', marginBottom: '20px' }}>
                <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-main)', margin: '0 0 8px 0' }}>📋 {weeklyTasks.title}</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {weeklyTasks.tasks.map((t, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-dark)' }}>
                      <span>{t.checked ? '✅' : '⏳'}</span>
                      <span>{t.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Topics checklist */}
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '12px' }}>Topics to Cover</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                {[
                  { name: 'Arrays & Strings', detail: 'Cover sliding window and two-pointer arrays' },
                  { name: 'Linked List', detail: 'Cover double pointer, reverse, and cycle detection' },
                  { name: 'Stacks & Queues', detail: 'Implement stack using queue, sliding window max' },
                  { name: 'Trees', detail: 'Binary Search Trees, traversal patterns' },
                  { name: 'Hashing', detail: 'Collision handling, hash function implementation' }
                ].map(topic => {
                  const isChecked = completedRoadmapTopics.has(topic.name);
                  return (
                    <label 
                      key={topic.name}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        padding: '12px',
                        background: 'var(--bg-main)',
                        border: '1px solid var(--border-light)',
                        borderRadius: '8px',
                        cursor: 'pointer'
                      }}
                    >
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => {
                          const updated = new Set(completedRoadmapTopics);
                          if (isChecked) updated.delete(topic.name);
                          else updated.add(topic.name);
                          setCompletedRoadmapTopics(updated);
                        }}
                        style={{ marginTop: '2px' }}
                      />
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-main)' }}>{topic.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>{topic.detail}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Resource list */}
              <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '10px' }}>Recommended Resources</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  { title: 'LeetCode practice list', label: 'LeetCode Problems' },
                  { title: 'Video Lecture playlist', label: 'Video Lectures' },
                  { title: 'Short notes & cheatsheet', label: 'Notes & Cheatsheets' },
                  { title: 'Practice Coding Contest', label: 'Practice Contest' }
                ].map((res, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: 'var(--bg-main)', border: '1px solid var(--border-light)', borderRadius: '6px', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-dark)' }}>{res.label}</span>
                    <a href="#resources" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Open</a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab: GitHub Analyzer */}
        {activeTab === 'GitHub Analyzer' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Header and Username Scan Form */}
            <div className="dashboard-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>GitHub Analyzer</h3>
                  {githubSynced && <span style={{ fontSize: '0.65rem', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>✓ Verified</span>}
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Analyze your GitHub profile and improve your presence.</p>
              </div>

              <form onSubmit={async (e) => {
                e.preventDefault();
                if (!githubUser.trim()) return;
                setGithubSyncing(true);
                setTimeout(() => {
                  setGithubSynced(true);
                  setGithubScore(84);
                  setGithubMetrics({
                    repos: 24,
                    contributions: 485,
                    recentContributions: 92,
                    followers: 38,
                    following: 25,
                    publicRepos: 24
                  });
                  setGithubLanguages([
                    { name: 'JavaScript', percentage: 55 },
                    { name: 'TypeScript', percentage: 25 },
                    { name: 'CSS', percentage: 12 },
                    { name: 'HTML', percentage: 8 }
                  ]);
                  setGithubSyncing(false);
                }, 1500);
              }} style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="github-username"
                  value={githubUser}
                  onChange={(e) => setGithubUser(e.target.value)}
                  required
                  style={{ width: '180px', padding: '8px 12px', fontSize: '0.82rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '8px 16px', fontSize: '0.82rem' }} disabled={githubSyncing}>
                  {githubSyncing ? 'Scanning...' : 'Analyze'}
                </button>
              </form>
            </div>

            {/* Layout Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.6fr 1.2fr', gap: '28px' }}>
              {/* GitHub Score gauge card */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <h3 className="metric-gauge-title">GitHub Score</h3>
                {renderGauge(githubScore, 100, 'var(--success)')}
                <h4 style={{ color: 'var(--success)', fontSize: '0.9rem', fontWeight: '700', marginTop: '12px' }}>Good</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                  Keep contributing consistently!
                </p>
              </div>

              {/* Overview metric list */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '14px' }}>Overview</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {[
                    { label: 'Total Repositories', val: githubMetrics.repos },
                    { label: 'Total Contributions', val: githubMetrics.contributions },
                    { label: 'Contributions (Last 90 days)', val: githubMetrics.recentContributions },
                    { label: 'Followers', val: githubMetrics.followers },
                    { label: 'Following', val: githubMetrics.following },
                    { label: 'Public Repos', val: githubMetrics.publicRepos }
                  ].map((m, idx) => (
                    <div key={idx} style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '10px 14px', borderRadius: '8px' }}>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>{m.label}</span>
                      <div style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-main)', marginTop: '2px' }}>{m.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Languages progress list */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '12px' }}>Top Languages</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {githubLanguages.map((lang, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <span>{lang.name}</span>
                        <span style={{ fontWeight: '600' }}>{lang.percentage}%</span>
                      </div>
                      <div style={{ height: '4px', background: 'var(--border-light)', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${lang.percentage}%`,
                          background: idx === 0 ? 'var(--primary)' : idx === 1 ? 'var(--secondary)' : idx === 2 ? 'var(--success)' : 'var(--text-light)',
                          borderRadius: '2px'
                        }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Insights */}
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Insights</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
              {[
                { label: 'Good Activity', status: 'You are consistent in contributions.', color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.06)' },
                { label: 'Improve Readme', status: 'Add detailed README to more repos.', color: 'var(--warning)', bg: 'rgba(245, 158, 11, 0.06)' },
                { label: 'More Projects', status: 'Build and showcase more projects.', color: 'var(--primary)', bg: 'var(--primary-light)' },
                { label: 'Open Source', status: 'Contribute to open source projects.', color: 'var(--success)', bg: 'rgba(16, 185, 129, 0.06)' }
              ].map((ins, idx) => (
                <div key={idx} className="dashboard-card" style={{ border: `1px solid ${ins.color}`, background: ins.bg, padding: '16px' }}>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: ins.color, margin: 0 }}>{ins.label}</h4>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-dark)', marginTop: '4px', lineHeight: '1.4', margin: '4px 0 0 0' }}>{ins.status}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: LeetCode Tracker */}
        {activeTab === 'LeetCode Tracker' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Header and input sync */}
            <div className="dashboard-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>LeetCode Tracker</h3>
                  {lcSynced && <span style={{ fontSize: '0.65rem', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>✓ Synced</span>}
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Track your LeetCode progress and improve daily.</p>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                if (!lcUsername.trim()) return;
                setLcSyncing(true);
                setTimeout(() => {
                  setLcSynced(true);
                  setLcRating(1680);
                  setLcSolved({ easy: 310, medium: 215, hard: 55 });
                  setLcStreak(24);
                  setLcSyncing(false);
                }, 1500);
              }} style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="leetcode-username"
                  value={lcUsername}
                  onChange={(e) => setLcUsername(e.target.value)}
                  required
                  style={{ width: '180px', padding: '8px 12px', fontSize: '0.82rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '8px 16px', fontSize: '0.82rem' }} disabled={lcSyncing}>
                  {lcSyncing ? 'Syncing...' : 'Sync LeetCode'}
                </button>
              </form>
            </div>

            {/* LeetCode Info Grid */}
            <div className="leetcode-grid">
              {/* LeetCode Rating */}
              <div className="leetcode-score-card">
                <h3 className="metric-gauge-title">LeetCode Rating</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)', margin: '12px 0' }}>{lcRating}</div>
                <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.72rem', fontWeight: '700', padding: '4px 10px', borderRadius: '12px', marginBottom: '14px' }}>
                  Top 25.52%
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4', margin: 0 }}>
                  Good progress! Keep solving challenges.
                </p>

                {/* Rating history mini graph */}
                <div style={{ width: '100%', height: '50px', marginTop: '16px' }}>
                  <svg width="100%" height="100%" viewBox="0 0 100 30" preserveAspectRatio="none">
                    <path d="M 0 25 Q 25 15 50 20 T 100 5" fill="none" stroke="var(--primary)" strokeWidth="2" />
                    <circle cx="100" cy="5" r="3" fill="var(--primary)" />
                  </svg>
                </div>
              </div>

              {/* Solved Problems Concentric Chart */}
              <div className="leetcode-score-card">
                <h3 className="metric-gauge-title">Solved Problems</h3>
                <div style={{ position: 'relative', width: '100px', height: '100px', margin: '12px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="100" height="100" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border-light)" strokeWidth="6" />
                    {/* Easy progress */}
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--success)" strokeWidth="6" strokeDasharray="251.2" strokeDashoffset="100" strokeLinecap="round" />
                    {/* Medium progress */}
                    <circle cx="50" cy="50" r="32" fill="none" stroke="var(--warning)" strokeWidth="6" strokeDasharray="201" strokeDashoffset="80" strokeLinecap="round" />
                  </svg>
                  <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-main)' }}>{lcSolved.easy + lcSolved.medium + lcSolved.hard}</span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--text-light)' }}>Solved</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '8px', fontSize: '0.72rem', marginTop: '4px' }}>
                  <span style={{ color: 'var(--success)' }}>🟢 Easy: {lcSolved.easy}</span>
                  <span style={{ color: 'var(--warning)' }}>🟡 Medium: {lcSolved.medium}</span>
                  <span style={{ color: 'var(--danger)' }}>🔴 Hard: {lcSolved.hard}</span>
                </div>
              </div>

              {/* Streak */}
              <div className="leetcode-score-card">
                <h3 className="metric-gauge-title">LeetCode Streak</h3>
                <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--warning)', margin: '12px 0' }}>{lcStreak}</div>
                <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '8px' }}>
                  Days Streak
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4', margin: 0 }}>
                  Keep it up! Consistency is key.
                </p>
                <div style={{ fontSize: '2.5rem', marginTop: '16px' }}>🔥</div>
              </div>
            </div>

            {/* Stats Overview */}
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Stats Overview</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
              {[
                { label: 'Total Solved', val: lcSolved.easy + lcSolved.medium + lcSolved.hard },
                { label: 'Easy Solved', val: lcSolved.easy, color: 'var(--success)' },
                { label: 'Medium Solved', val: lcSolved.medium, color: 'var(--warning)' },
                { label: 'Hard Solved', val: lcSolved.hard, color: 'var(--danger)' },
                { label: 'Contests Participated', val: 12 }
              ].map((stat, idx) => (
                <div key={idx} className="dashboard-card" style={{ padding: '14px', textAlign: 'center' }}>
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>{stat.label}</span>
                  <div style={{ fontSize: '1.25rem', fontWeight: '800', color: stat.color || 'var(--text-main)', marginTop: '4px' }}>{stat.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Jobs */}
        {activeTab === 'Jobs' && (
          <div className="jobs-grid">
            {/* Left Column: Job search and lists */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Search header */}
              <div className="dashboard-card" style={{ padding: '16px', display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search for jobs, roles or companies..."
                  value={jobSearchQuery}
                  onChange={(e) => setJobSearchQuery(e.target.value)}
                  style={{ flex: 1, padding: '8px 12px', fontSize: '0.82rem' }}
                />
                
                <select
                  value={jobLocationFilter}
                  onChange={(e) => setJobLocationFilter(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--border-radius-sm)',
                    border: '1px solid var(--border-medium)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-main)',
                    fontSize: '0.82rem',
                    cursor: 'pointer'
                  }}
                >
                  <option value="All">All Locations</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Hyderabad">Hyderabad</option>
                </select>

                <button className="btn btn-primary" style={{ width: 'auto', padding: '8px 16px', fontSize: '0.82rem' }}>
                  Search
                </button>
              </div>

              {/* Job Listings */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {[
                  { id: 1, title: 'Frontend Developer', company: 'Swiggy', loc: 'Bangalore, India', salary: '₹12 - 18 LPA', time: '3 days ago', tags: ['React', 'JavaScript', 'TypeScript'] },
                  { id: 2, title: 'Full Stack Developer', company: 'Zepto', loc: 'Mumbai, India', salary: '₹18 - 22 LPA', time: '2 days ago', tags: ['Node.js', 'React', 'MongoDB'] },
                  { id: 3, title: 'Software Engineer', company: 'Microsoft', loc: 'Bangalore, India', salary: '₹24 - 30 LPA', time: '1 day ago', tags: ['C++', 'DSA', 'System Design'] },
                  { id: 4, title: 'Backend Engineer', company: 'Razorpay', loc: 'Hyderabad, India', salary: '₹15 - 20 LPA', time: '4 days ago', tags: ['Node.js', 'Express', 'SQL'] }
                ]
                .filter(job => jobLocationFilter === 'All' || job.loc.includes(jobLocationFilter))
                .filter(job => job.title.toLowerCase().includes(jobSearchQuery.toLowerCase()) || job.company.toLowerCase().includes(jobSearchQuery.toLowerCase()))
                .map(job => {
                  const isSaved = savedJobs.has(job.id);
                  // Calculate mock match dynamically based on resume presence
                  const hasMatchTag = user?.hasResume && (
                    (job.title.includes('Frontend') && skillCategories.find(s => s.name === 'Web Development')?.score > 75) ||
                    (job.title.includes('Full Stack') && skillCategories.find(s => s.name === 'Web Development')?.score > 70) ||
                    (job.title.includes('Software Engineer') && skillCategories.find(s => s.name === 'DSA')?.score > 70)
                  );
                  return (
                    <div key={job.id} className="job-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <h4 style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>{job.title}</h4>
                          {hasMatchTag && (
                            <span style={{ fontSize: '0.62rem', background: 'rgba(16, 185, 129, 0.12)', color: 'var(--success)', padding: '2px 6px', borderRadius: '4px', fontWeight: '700' }}>
                              95% Match
                            </span>
                          )}
                        </div>
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '4px 0 8px 0' }}>
                          {job.company} • {job.loc} • {job.salary} • <span style={{ color: 'var(--text-light)' }}>{job.time}</span>
                        </p>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {job.tags.map(t => (
                            <span key={t} style={{ fontSize: '0.68rem', background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>{t}</span>
                          ))}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button 
                          className="btn btn-secondary" 
                          onClick={() => {
                            const updated = new Set(savedJobs);
                            if (isSaved) updated.delete(job.id);
                            else updated.add(job.id);
                            setSavedJobs(updated);
                          }}
                          style={{ width: 'auto', padding: '6px 14px', fontSize: '0.78rem' }}
                        >
                          {isSaved ? '❤️ Saved' : '🤍 Save'}
                        </button>
                        <button className="btn btn-primary" style={{ width: 'auto', padding: '6px 16px', fontSize: '0.78rem' }} onClick={() => alert(`Applied to ${job.company} successfully!`)}>Apply</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Job alerts */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="job-alert-card">
                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>Job Alerts</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: '1.4', margin: 0 }}>
                  Get notified as soon as new job matching your profile openings release.
                </p>
                
                {alertCreated ? (
                  <div style={{ background: 'rgba(16, 185, 129, 0.08)', color: 'var(--success)', padding: '10px', borderRadius: '8px', fontSize: '0.75rem', textAlign: 'center', fontWeight: '600' }}>
                    ✅ Alert created! We will email you.
                  </div>
                ) : (
                  <>
                    {showCreateAlert ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="text" className="form-input" placeholder="Role (e.g. Frontend React)" style={{ fontSize: '0.8rem', padding: '6px 10px' }} />
                        <button className="btn btn-primary" onClick={() => setAlertCreated(true)} style={{ fontSize: '0.8rem', padding: '8px' }}>Create Alert</button>
                      </div>
                    ) : (
                      <button className="btn btn-secondary" onClick={() => setShowCreateAlert(true)}>+ Create Alert</button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab: Progress */}
        {activeTab === 'Progress' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Top metrics row */}
            <div className="progress-grid">
              {[
                { label: 'Study Time', val: '32h 45m', trend: '+6% this month', icon: '⏱', color: 'var(--primary)' },
                { label: 'Mock Interviews', val: interviewsTaken, trend: '+2 this month', icon: '🎤', color: 'var(--success)' },
                { label: 'Problems Solved', val: lcSolved.easy + lcSolved.medium + lcSolved.hard, trend: '+12% this month', icon: '🧩', color: 'var(--warning)' },
                { label: 'Roadmap Progress', val: `${Math.round((completedRoadmapTopics.size / 15) * 100)}%`, trend: '+5% this week', icon: '📈', color: 'var(--secondary)' }
              ].map((m, idx) => (
                <div key={idx} className="dashboard-card" style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '20px' }}>
                  <span style={{ fontSize: '2rem' }}>{m.icon}</span>
                  <div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-light)', textTransform: 'uppercase' }}>{m.label}</span>
                    <div style={{ fontSize: '1.4rem', fontWeight: '800', color: m.color, margin: '2px 0' }}>{m.val}</div>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{m.trend}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Graphs Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '28px' }}>
              {/* Study Time graph */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px' }}>Study Time Over Time</h3>
                
                {/* SVG Graph */}
                <div style={{ flex: 1, minHeight: '180px', position: 'relative' }}>
                  <svg width="100%" height="180" viewBox="0 0 400 120" preserveAspectRatio="none">
                    {/* Grid lines */}
                    <line x1="0" y1="30" x2="400" y2="30" stroke="var(--border-light)" strokeWidth="0.5" />
                    <line x1="0" y1="60" x2="400" y2="60" stroke="var(--border-light)" strokeWidth="0.5" />
                    <line x1="0" y1="90" x2="400" y2="90" stroke="var(--border-light)" strokeWidth="0.5" />
                    {/* Graph path */}
                    <path d="M 10 90 L 100 80 L 200 40 L 300 70 L 390 20" fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="10" cy="90" r="4" fill="var(--primary)" />
                    <circle cx="100" cy="80" r="4" fill="var(--primary)" />
                    <circle cx="200" cy="40" r="4" fill="var(--primary)" />
                    <circle cx="300" cy="70" r="4" fill="var(--primary)" />
                    <circle cx="390" cy="20" r="4" fill="var(--primary)" />
                  </svg>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-light)', marginTop: '8px' }}>
                    <span>Week 1</span>
                    <span>Week 2</span>
                    <span>Week 3</span>
                    <span>Week 4</span>
                  </div>
                </div>
              </div>

              {/* Activity breakdown doughnut chart */}
              <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '16px', alignSelf: 'flex-start' }}>Activity Breakdown</h3>
                
                <div style={{ position: 'relative', width: '130px', height: '130px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="130" height="130" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--border-light)" strokeWidth="8" />
                    {/* DSA Breakdown: 40% */}
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--primary)" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="150" strokeLinecap="round" />
                    {/* Web Dev Breakdown: 35% */}
                    <circle cx="50" cy="50" r="32" fill="none" stroke="var(--success)" strokeWidth="8" strokeDasharray="201" strokeDashoffset="130" strokeLinecap="round" />
                  </svg>
                  <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-main)' }}>32h</span>
                    <span style={{ fontSize: '0.62rem', color: 'var(--text-light)' }}>Total</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.72rem', marginTop: '16px', width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--primary)' }}>🔵 DSA:</span>
                    <span style={{ fontWeight: '600' }}>40%</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--success)' }}>🟢 Web Dev:</span>
                    <span style={{ fontWeight: '600' }}>35%</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--secondary)' }}>🟣 System Design:</span>
                    <span style={{ fontWeight: '600' }}>15%</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>⚪ Other:</span>
                    <span style={{ fontWeight: '600' }}>10%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Question Bank */}
        {activeTab === 'Question Bank' && (
          <div className="dashboard-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '18px' }}>Placement Question Bank</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>Review standard, high-frequency interview questions across all tech domains.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { q: 'What is a closure in JavaScript, and how does it work?', a: 'A closure is the combination of a function bundled together with references to its surrounding state (the lexical environment). Closures are created every time a function is created, at function creation time.' },
                { q: 'How does horizontal partitioning (sharding) differ from vertical partitioning?', a: 'Horizontal partitioning (sharding) stores different rows of a table in separate database nodes, while vertical partitioning stores different columns in separate locations.' },
                { q: 'Explain the difference between optimistic and pessimistic locking.', a: 'Optimistic locking assumes record conflicts are rare and validates versions before committing. Pessimistic locking locks the records immediately upon selection, blocking others until transactions end.' }
              ].map((item, idx) => (
                <details key={idx} style={{ background: 'var(--bg-main)', border: '1px solid var(--border-light)', padding: '14px', borderRadius: '8px', cursor: 'pointer' }}>
                  <summary style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>{item.q}</summary>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '8px', lineHeight: '1.5' }}>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Insights */}
        {activeTab === 'Insights' && (
          <div className="dashboard-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '14px' }}>AI Career Insights</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>AI-driven career path analysis and market demand evaluations based on your credentials.</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ borderLeft: '3px solid var(--primary)', paddingLeft: '14px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Standard Match Tier</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-dark)', marginTop: '4px' }}>Based on your Web Development metrics (91%) and resume score (82%), you are in the top tier for entry-level Software Engineer or Full Stack Developer roles.</p>
              </div>
              
              <div style={{ borderLeft: '3px solid var(--success)', paddingLeft: '14px' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-main)' }}>Market Trend Alert</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-dark)', marginTop: '4px' }}>Node.js & MongoDB jobs are up 14% this quarter in tech clusters like Bangalore and Hyderabad. Keeping these keywords clear on your resume is crucial.</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Settings */}
        {activeTab === 'Settings' && (
          <div className="dashboard-card" style={{ maxWidth: '600px', margin: '0 auto', width: '100%' }}>
            <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Account Settings</h2>
            
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" value={user?.name || ''} readOnly />
            </div>

            <div className="form-group" style={{ marginTop: '16px' }}>
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" value={user?.email || ''} readOnly />
            </div>

            <div className="form-group" style={{ marginTop: '16px' }}>
              <label className="form-label">Academic Profile</label>
              <input type="text" className="form-input" value={user?.role || ''} readOnly />
            </div>
            
            <div style={{ marginTop: '24px' }}>
              <button className="btn btn-primary" onClick={() => navigate('/profile')} style={{ width: 'auto' }}>
                Go to Profile Settings to Edit Details
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
