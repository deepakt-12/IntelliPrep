import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="dashboard-header" style={{ paddingBottom: '16px', marginBottom: '24px' }}>
      <div className="logo-section" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => navigate('/dashboard')}>
        <img src="/logo.png" alt="IntelliPrep AI" style={{ height: '44px', objectFit: 'contain' }} />
      </div>
      
      <nav style={{ display: 'flex', gap: '20px', marginLeft: 'auto', marginRight: '32px' }}>
        <NavLink 
          to="/dashboard" 
          style={({ isActive }) => ({
            color: isActive ? '#fff' : 'var(--text-muted)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: isActive ? '600' : '500',
            borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
            paddingBottom: '4px',
            transition: 'var(--transition-smooth)'
          })}
        >
          Dashboard
        </NavLink>
        <NavLink 
          to="/profile" 
          style={({ isActive }) => ({
            color: isActive ? '#fff' : 'var(--text-muted)',
            textDecoration: 'none',
            fontSize: '0.95rem',
            fontWeight: isActive ? '600' : '500',
            borderBottom: isActive ? '2px solid var(--primary)' : '2px solid transparent',
            paddingBottom: '4px',
            transition: 'var(--transition-smooth)'
          })}
        >
          Profile
        </NavLink>
      </nav>

      <div className="user-profile">
        <span className="username" style={{ borderRight: '1px solid rgba(255,255,255,0.08)', paddingRight: '16px' }}>
          {user?.name || 'User'}
        </span>
        <button className="btn btn-secondary btn-logout" onClick={handleLogout} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
