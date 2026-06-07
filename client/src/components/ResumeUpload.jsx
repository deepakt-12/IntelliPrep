import { useState, useRef } from 'react';
import api from '../services/api';

function ResumeUpload({ onUploadSuccess }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Only PDF resumes are supported.');
      return;
    }

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await api.post('/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data && response.data.user) {
        onUploadSuccess(response.data.user);
      } else if (response.data && response.data.resume) {
        onUploadSuccess(response.data.resume);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to upload resume. Make sure backend is running.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="panel-card" style={{ marginBottom: '24px' }}>
      <h2 className="panel-title" style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Upload New Resume</h2>
      
      {error && (
        <div className="alert alert-danger" style={{ fontSize: '0.8rem', padding: '8px 12px', marginBottom: '12px' }}>
          <span>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <div className="upload-zone" onClick={handleUploadClick} style={{ padding: '24px 16px' }}>
        <span className="upload-icon" style={{ fontSize: '2.2rem', marginBottom: '8px' }}>📤</span>
        <p className="upload-text" style={{ fontSize: '0.85rem' }}>
          {uploading ? 'Processing PDF...' : 'Click to browse PDF resume'}
        </p>
        <p className="upload-hint" style={{ fontSize: '0.75rem' }}>Max size 10MB</p>
        <input
          type="file"
          ref={fileInputRef}
          className="file-input"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={uploading}
        />
      </div>
    </div>
  );
}

export default ResumeUpload;
