import React from 'react';

export interface AlertMessageProps {
  message: string;
}

export const AlertMessage: React.FC<AlertMessageProps> = ({ message }) => {
  return (
    <div className="alert-message-card" role="status" aria-live="polite">
      <div className="alert-message-header">
        <span className="alert-message-dot" aria-hidden="true"></span>
        <span className="alert-message-label">FIG. ADVISORY — SECURITY HABIT FEEDBACK</span>
      </div>
      <p className="alert-message-text">{message}</p>
    </div>
  );
};
