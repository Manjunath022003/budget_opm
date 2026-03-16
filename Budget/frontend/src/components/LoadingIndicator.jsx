import '../styles/LoadingIndicator.css';

export default function LoadingIndicator({ isVisible, message = 'Generating PDF...' }) {
  if (!isVisible) {
    return null;
  }

  return (
    <div className="loading-indicator-overlay">
      <div className="loading-indicator">
        <div className="spinner"></div>
        <p className="loading-message">{message}</p>
      </div>
    </div>
  );
}
