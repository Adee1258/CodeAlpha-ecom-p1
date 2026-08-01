/**
 * components/common/Spinner.js — Loading Spinner
 */

import React from 'react';

const Spinner = ({ fullScreen = false, size = 'md', text = 'Loading…' }) => {
  const sizeClass = size === 'sm' ? 'spinner-sm' : '';

  if (fullScreen) {
    return (
      <div className="loading-screen" role="status" aria-live="polite">
        <div className={`spinner ${sizeClass}`} />
        <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>{text}</p>
      </div>
    );
  }

  return <div className={`spinner ${sizeClass}`} role="status" aria-label="Loading" />;
};

export default Spinner;
