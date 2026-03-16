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
              <h1>💰 Budget Optimization Assistant</h1>
              <p>Get personalized savings and optimization recommendations</p>
            </div>

            <div className="main-content" style={{ gridTemplateColumns: '1fr' }}>
              <BudgetForm onAnalyze={handleAnalyze} loading={loading} />
            </div>

            {error && (
              <div className="error">
                ❌ {error}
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
