import { useState, useEffect } from 'react';
import '../styles/ErrorNotification.css';

export default function ErrorNotification({ error, onRetry, onDismiss }) {
  const [isVisible, setIsVisible] = useState(!!error);

  useEffect(() => {
    setIsVisible(!!error);
  }, [error]);

  if (!isVisible || !error) {
    return null;
  }

  const handleDismiss = () => {
    setIsVisible(false);
    if (onDismiss) {
      onDismiss();
    }
  };

  const handleRetry = () => {
    setIsVisible(false);
    if (onRetry) {
      onRetry();
    }
  };

  return (
    <div className="error-notification">
      <div className="error-content">
        <svg
          className="error-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <div className="error-message-container">
          <h4>Export Failed</h4>
          <p className="error-message">{error}</p>
          <div className="error-suggestions">
            <p className="suggestion-title">Troubleshooting:</p>
            <ul>
              <li>Check your internet connection</li>
              <li>Ensure all financial data is available</li>
              <li>Try again in a few moments</li>
              <li>If the problem persists, try a different browser</li>
            </ul>
          </div>
        </div>
      </div>
      <div className="error-actions">
        {onRetry && (
          <button className="retry-btn" onClick={handleRetry}>
            Retry
          </button>
        )}
        <button className="dismiss-btn" onClick={handleDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
