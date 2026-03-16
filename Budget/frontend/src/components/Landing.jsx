import { useNavigate } from 'react-router-dom'
import '../styles/Landing.css'

function SVGWaveDivider() {
  return (
    <svg
      className="landing-wave"
      viewBox="0 0 1440 220"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="waveGradient" x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#1e293b', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#0f172a', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      <path
        d="M0,50 Q360,10 720,50 T1440,50 L1440,220 L0,220 Z"
        fill="url(#waveGradient)"
        opacity="1"
      />
      
      <path
        d="M0,70 Q360,35 720,70 T1440,70 L1440,220 L0,220 Z"
        fill="#1e293b"
        opacity="0.95"
      />
    </svg>
  )
}

export default function Landing() {
  const navigate = useNavigate()

  const handleGetStarted = () => {
    navigate('/app')
  }

  return (
    <div className="landing-page-wrapper">
      <div className="landing-page">
        <div className="landing-container">
          {/* Left Section - Text Content */}
          <div className="landing-left">
            <div className="landing-header">
              <h1 className="landing-title">
                Welcome to<br />
                Budget
                Optimization<br />
                Assistant
              </h1>
              <p className="landing-subtitle">
                Get smart AI-powered insights & Enjoy tracking your spending with our intelligent and intuitive budget management system
              </p>
            </div>

            <button className="get-started-btn" onClick={handleGetStarted}>
              Get Started
              <svg className="btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>
          </div>

          {/* Right Section - Illustration with Glow */}
          <div className="landing-right">
            {/* Outer glow circle - larger */}
            <div className="glow-circle glow-outer"></div>

            {/* Extra outer glow for depth */}
            <div className="glow-circle glow-extra-outer"></div>

            {/* Middle glow ring - larger */}
            <div className="glow-ring glow-ring-1"></div>
            
            {/* Secondary ring for depth */}
            <div className="glow-ring glow-ring-2"></div>

            {/* Main icon circle - larger and more prominent */}
            <div className="icon-circle">
              {/* Inner subtle glow */}
              <div className="icon-inner-glow"></div>
              
              {/* Icon */}
              <svg className="icon-emoji" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="1"></circle>
                <path d="M12 1v6m0 6v6"></path>
                <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
                <path d="M1 12h6m6 0h6"></path>
                <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
              </svg>
            </div>

            {/* Subtitle under icon */}
            <div className="icon-subtitle">
              <p>Budget Assistant</p>
            </div>
          </div>
        </div>

        {/* SVG Wave Divider at bottom */}
        <SVGWaveDivider />
      </div>
    </div>
  )
}

