import { useState } from 'react';

function SSOModal({ isOpen, provider, onClose, onSuccess, loading }) {
  const [step, setStep] = useState(1); // 1: Select/Enter Account, 2: Consent Auth
  const [email, setEmail] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  if (!isOpen) return null;

  const accounts = provider === 'Google' 
    ? [
        { name: 'Siddharth Raj', email: 'siddharth.raj@gmail.com', avatar: 'S' },
        { name: 'John Doe', email: 'john.doe@gmail.com', avatar: 'J' }
      ]
    : [
        { name: 'siddharth-raj', email: 'siddharth.raj@github.com', avatar: 'S' },
        { name: 'johndoe-dev', email: 'john.doe@github.com', avatar: 'J' }
      ];

  const handleSelectAccount = (selectedEmail) => {
    setEmail(selectedEmail);
    setStep(2);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customEmail)) {
      alert('Please enter a valid email address.');
      return;
    }
    setEmail(customEmail);
    setStep(2);
  };

  const handleAuthorize = () => {
    const namePart = email.split('@')[0];
    const cleanName = namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[._-]/g, ' ');
    onSuccess({ name: cleanName, email, provider });
  };

  return (
    <div className="sso-modal-overlay" onClick={onClose}>
      <div className="sso-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="sso-close-btn" onClick={onClose}>&times;</button>
        
        <div className="sso-provider-logo">
          {provider === 'Google' ? (
            <svg viewBox="0 0 24 24" width="32" height="32" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="32" height="32" fill="var(--text-main)" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.11.82-.26.82-.577v-2.234c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22v3.293c0 .319.22.694.825.576C20.565 21.795 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          )}
        </div>

        {step === 1 ? (
          <>
            <h3 className="sso-title">Sign in with {provider}</h3>
            <p className="sso-subtitle">to continue to <strong>IntelliPrep AI</strong></p>
            
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {accounts.map((acc, index) => (
                <div 
                  key={index} 
                  onClick={() => handleSelectAccount(acc.email)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-light)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'var(--transition-smooth)'
                  }}
                  className="sso-account-item"
                >
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '700',
                    fontSize: '0.85rem'
                  }}>
                    {acc.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)' }}>{acc.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{acc.email}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ width: '100%', display: 'flex', alignItems: 'center', margin: '14px 0', color: 'var(--text-light)', fontSize: '0.72rem' }}>
              <span style={{ flex: 1, height: '1px', background: 'var(--border-light)', marginRight: '8px' }}></span>
              OR USE ANOTHER EMAIL
              <span style={{ flex: 1, height: '1px', background: 'var(--border-light)', marginLeft: '8px' }}></span>
            </div>

            <form onSubmit={handleCustomSubmit} style={{ width: '100%', display: 'flex', gap: '8px' }}>
              <input
                type="email"
                className="form-input"
                placeholder="email@example.com"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                required
                style={{ flex: 1, padding: '8px 12px', fontSize: '0.82rem' }}
              />
              <button type="submit" className="btn btn-secondary" style={{ width: 'auto', padding: '8px 14px', fontSize: '0.82rem' }}>
                Next
              </button>
            </form>
          </>
        ) : (
          <>
            <h3 className="sso-title">Authorize IntelliPrep AI</h3>
            <p className="sso-subtitle">IntelliPrep AI wants to access your {provider} profile.</p>

            <div className="sso-consent-box">
              <p style={{ fontWeight: '700', marginBottom: '6px', color: 'var(--text-main)' }}>This application will be able to:</p>
              <ul style={{ paddingLeft: '14px', margin: 0 }}>
                <li>Read your public profile details (name, avatar, email)</li>
                {provider === 'GitHub' && <li>Verify public repositories & contributions</li>}
              </ul>
            </div>

            <div style={{ display: 'flex', gap: '12px', width: '100%', marginTop: '8px' }}>
              <button 
                className="btn btn-secondary" 
                onClick={() => setStep(1)} 
                disabled={loading}
                style={{ flex: 1 }}
              >
                Back
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleAuthorize} 
                disabled={loading}
                style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                {loading ? <span className="spinner" style={{ width: '16px', height: '16px' }}></span> : 'Authorize & Sign In'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default SSOModal;
