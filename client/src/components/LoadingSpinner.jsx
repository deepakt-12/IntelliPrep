import React from 'react';

function LoadingSpinner({ message = 'Loading...', size = 'medium' }) {
  const spinnerSize = size === 'small' ? '24px' : size === 'large' ? '48px' : '36px';
  
  return (
    <div className="loading-container" style={{ flex: 1, justifyContent: 'center', minHeight: '200px' }}>
      <div 
        className="spinner" 
        style={{ 
          width: spinnerSize, 
          height: spinnerSize,
          borderWidth: size === 'small' ? '2px' : '4px'
        }}
      ></div>
      {message && (
        <p style={{ color: 'var(--text-muted)', fontSize: size === 'small' ? '0.8rem' : '0.95rem' }}>
          {message}
        </p>
      )}
    </div>
  );
}

export default LoadingSpinner;
