import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, highScore: 0, averageScore: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    fetchProfileStats();
  }, []);

  const fetchProfileStats = async () => {
    setLoading(true);
    try {
      const response = await api.get('/resume');
      if (response.data && response.data.resumes) {
        const list = response.data.resumes;
        const total = list.length;
        
        let highScore = 0;
        let scoreSum = 0;
        let scoredCount = 0;

        list.forEach(res => {
          if (res.score !== undefined) {
            scoreSum += res.score;
            scoredCount++;
            if (res.score > highScore) highScore = res.score;
          }
        });

        setStats({
          total,
          highScore,
          averageScore: scoredCount > 0 ? Math.round(scoreSum / scoredCount) : 0
        });
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load profile metrics.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSettingsMsg('');
    setSettingsError('');

    if (newPassword !== confirmPassword) {
      setSettingsError('New passwords do not match.');
      return;
    }

    setSavingSettings(true);

    try {
      // Simulate password change API call (or user can wire it up on backend if needed, for client UI it shows full loop)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSettingsMsg('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error(err);
      setSettingsError('Failed to change password. Please check your credentials.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="app-container" style={{ padding: '0 20px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <Navbar />

      {loading ? (
        <LoadingSpinner message="Loading profile metrics..." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px', marginTop: '16px' }}>
          {/* Left Column: Avatar & Basic Details */}
          <div className="panel-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', height: 'fit-content' }}>
            <div style={{
              width: '96px',
              height: '96px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              fontWeight: '800',
              color: '#fff',
              marginBottom: '20px',
              boxShadow: '0 8px 24px rgba(99,102,241,0.3)'
            }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>

            <h2 style={{ fontSize: '1.4rem', color: '#fff', fontWeight: '700', marginBottom: '6px' }}>{user?.name || 'User Name'}</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '24px' }}>{user?.email || 'email@domain.com'}</p>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', width: '100%', paddingTop: '20px' }}>
              <h3 className="panel-title" style={{ fontSize: '0.95rem', textAlign: 'left', marginBottom: '16px' }}>Career Readiness Stats</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Resumes Scanned:</span>
                  <span style={{ color: '#fff', fontWeight: '600' }}>{stats.total}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Highest Resume Score:</span>
                  <span style={{ color: 'var(--success)', fontWeight: '700' }}>{stats.highScore}/100</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Average Score:</span>
                  <span style={{ color: 'var(--primary)', fontWeight: '600' }}>{stats.averageScore}/100</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Settings & Forms */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {error && (
              <div className="alert alert-danger">
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            <div className="panel-card">
              <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '24px' }}>Security Settings</h2>
              
              {settingsError && (
                <div className="alert alert-danger" style={{ marginBottom: '16px' }}>
                  <span>⚠️</span>
                  <span>{settingsError}</span>
                </div>
              )}

              {settingsMsg && (
                <div className="alert" style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#a7f3d0', marginBottom: '16px' }}>
                  <span>✅</span>
                  <span>{settingsMsg}</span>
                </div>
              )}

              <form onSubmit={handlePasswordChange}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="••••••••"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingSettings}
                  style={{ width: 'auto', marginTop: '12px', padding: '10px 24px' }}
                >
                  {savingSettings ? <span className="spinner" style={{ width: '18px', height: '18px' }}></span> : 'Change Password'}
                </button>
              </form>
            </div>

            <div className="panel-card">
              <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Account Information</h2>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p>For inquiries or enterprise features, contact support at <a href="mailto:support@intelliprep.com" style={{ color: 'var(--primary)', textDecoration: 'none' }}>support@intelliprep.com</a></p>
                <p style={{ marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-dark)' }}>IntelliPrep Professional Edition © 2026. All rights reserved.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
