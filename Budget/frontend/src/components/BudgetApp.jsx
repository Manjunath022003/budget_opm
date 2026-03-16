import { useState } from 'react'
import axios from 'axios'
import Navbar from './Navbar'
import BudgetForm from './BudgetForm'
import Dashboard from './Dashboard'
import ChatBox from './ChatBox'
import '../App.css'

export default function BudgetApp() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [financialData, setFinancialData] = useState(null)
  const [showDashboard, setShowDashboard] = useState(false)

  const handleAnalyze = async (formData) => {
    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const response = await axios.post('http://localhost:5004/api/analyze', formData)
      setResults(response.data)
      setFinancialData(formData)
      setShowDashboard(true)
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred. Make sure the backend is running.')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleBackToForm = () => {
    setShowDashboard(false)
    setResults(null)
    setFinancialData(null)
    setError(null)
  }

  const handleGoToDashboard = () => {
    if (results) {
      setShowDashboard(true)
    }
  }

  return (
    <div className="app-container">
      <Navbar 
        onBackClick={handleBackToForm} 
        onDashboardClick={handleGoToDashboard}
        showBackButton={showDashboard} 
        showDashboardButton={results && !showDashboard}
      />
      
      <div className="container">
        {!showDashboard ? (
          // Form View
          <>
            <div className="header">
              <h1>
                <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="1"></circle>
                  <path d="M12 1v6m0 6v6"></path>
                  <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
                  <path d="M1 12h6m6 0h6"></path>
                  <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
                </svg>
                Budget Optimization Assistant
              </h1>
              <p>Get personalized savings and optimization recommendations</p>
            </div>

            <div className="main-content" style={{ gridTemplateColumns: '1fr' }}>
              <BudgetForm onAnalyze={handleAnalyze} loading={loading} />
            </div>

            {error && (
              <div className="error">
                <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                {error}
              </div>
            )}

            {loading && (
              <div className="loading">
                <div className="spinner"></div>
                Analyzing your finances with AI...
              </div>
            )}
          </>
        ) : (
          // Dashboard View
          <>
            {results && (
              <Dashboard results={results} financialData={financialData} />
            )}

            {/* Chat Box - Always visible if financial data is available */}
            {financialData && <ChatBox financialData={financialData} />}
          </>
        )}
      </div>
    </div>
  )
}
