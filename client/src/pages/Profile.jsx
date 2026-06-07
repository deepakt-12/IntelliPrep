import { useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Profile() {
  const { user, updateUser } = useAuth();

  // Profile details state
  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || '');
  const [cgpa, setCgpa] = useState(user?.cgpa || '');
  const [experience, setExperience] = useState(user?.experience || '');
  const [location, setLocation] = useState(user?.location || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [settingsMsg, setSettingsMsg] = useState('');
  const [settingsError, setSettingsError] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setSavingProfile(true);

    try {
      const response = await api.put('/auth/profile', {
        name,
        role,
        cgpa,
        experience,
        location
      });

      if (response.data) {
        updateUser(response.data);
        setProfileMsg('Profile details updated successfully!');
      }
    } catch (err) {
      console.error(err);
      setProfileError(err.response?.data?.message || 'Failed to update profile details.');
    } finally {
      setSavingProfile(false);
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
      const response = await api.put('/auth/password', {
        currentPassword,
        newPassword
      });

      if (response.data?.message) {
        setSettingsMsg(response.data.message);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      console.error(err);
      setSettingsError(err.response?.data?.message || 'Failed to change password. Please check your credentials.');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="app-container" style={{ padding: '0 20px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <Navbar />

      <div key={user?.id || 'loading'} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px', marginTop: '16px' }}>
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

          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-main)', fontWeight: '700', marginBottom: '6px' }}>{user?.name || 'User Name'}</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '24px' }}>{user?.email || 'email@domain.com'}</p>

          <div style={{ borderTop: '1px solid var(--border-medium)', width: '100%', paddingTop: '20px' }}>
            <h3 className="panel-title" style={{ fontSize: '0.95rem', textAlign: 'left', marginBottom: '16px', color: 'var(--text-main)' }}>Career Readiness Stats</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Resume Uploaded:</span>
                <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{user?.hasResume ? 'Yes' : 'No'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Resume File Name:</span>
                <span style={{ color: 'var(--text-main)', fontWeight: '500', wordBreak: 'break-all', maxWidth: '140px', textAlign: 'right' }}>
                  {user?.fileName || 'None'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Resume Score:</span>
                <span style={{ color: user?.hasResume ? 'var(--success)' : 'var(--text-muted)', fontWeight: '700' }}>
                  {user?.hasResume ? `${user.resumeScore}/100` : '0/100'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Settings & Forms */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Edit Profile Form */}
          <div className="panel-card">
            <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '24px' }}>Profile Information</h2>
            
            {profileError && (
              <div className="alert alert-danger" style={{ marginBottom: '16px' }}>
                <span>⚠️</span>
                <span>{profileError}</span>
              </div>
            )}

            {profileMsg && (
              <div className="alert" style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#a7f3d0', marginBottom: '16px' }}>
                <span>✅</span>
                <span>{profileMsg}</span>
              </div>
            )}

            <form onSubmit={handleProfileUpdate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Academic Profile / Role</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. B.Tech CSE, 4th Year"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '16px', marginTop: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Bangalore, India"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">CGPA / Grade</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 8.50 / 10"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Work Experience</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 1 Internship"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={savingProfile}
                style={{ width: 'auto', marginTop: '20px', padding: '10px 24px' }}
              >
                {savingProfile ? <span className="spinner" style={{ width: '18px', height: '18px' }}></span> : 'Save Profile Details'}
              </button>
            </form>
          </div>

          {/* Security Form */}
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

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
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
                style={{ width: 'auto', marginTop: '20px', padding: '10px 24px' }}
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
    </div>
  );
}

export default Profile;
