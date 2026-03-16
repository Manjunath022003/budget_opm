import { useState } from 'react'
import '../styles/Navbar.css'

export default function Navbar({ onBackClick, onDashboardClick, showBackButton, showDashboardButton }) {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <h2 className="navbar-title">💰 Budget Assistant</h2>
        </div>
        
        <div className="navbar-actions">
          {showDashboardButton && (
            <button 
              className="dashboard-button"
              onClick={onDashboardClick}
              title="Go to Dashboard"
            >
              � Dashboard
            </button>
          )}
          
          {showBackButton && (
            <button 
              className="back-button"
              onClick={onBackClick}
              title="Go back to form"
            >
              ← Back to Form
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
