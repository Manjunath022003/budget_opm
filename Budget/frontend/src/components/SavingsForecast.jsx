import { useState, useEffect } from 'react'
import axios from 'axios'
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import '../styles/SavingsForecast.css'

export default function SavingsForecast({ monthlyIncome, expenses, savingsGoal }) {
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedScenario, setSelectedScenario] = useState(null)

  useEffect(() => {
    if (monthlyIncome && expenses && expenses.length > 0 && savingsGoal) {
      fetchForecast()
    }
  }, [monthlyIncome, expenses, savingsGoal])

  const fetchForecast = async () => {
    setLoading(true)
    setError(null)

    try {
      const forecastRes = await axios.post('http://localhost:5004/api/savings-forecast', {
        monthlyIncome,
        expenses,
        savingsGoal
      })

      setForecast(forecastRes.data.forecast)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch forecast')
      console.error('Error fetching forecast:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="forecast-loading">
    <svg style={{ width: '20px', height: '20px', display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="1"></circle>
      <path d="M12 1v6m0 6v6"></path>
      <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
      <path d="M1 12h6m6 0h6"></path>
      <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
    </svg>
    Calculating your savings timeline...
  </div>
  if (error) return <div className="forecast-error">
    <svg style={{ width: '20px', height: '20px', display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
    {error}
  </div>
  if (!forecast) return null

  const formatCurrency = (val) => `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

  return (
    <div className="savings-forecast">
      <h3>🎯 Savings Goal Forecast</h3>

      {/* Main Forecast Cards */}
      <div className="forecast-cards">
        <div className="forecast-card">
          <div className="card-label">Goal Amount</div>
          <div className="card-value">{formatCurrency(forecast.savingsGoal)}</div>
        </div>

        <div className="forecast-card">
          <div className="card-label">Current Monthly Savings</div>
          <div className="card-value" style={{ color: forecast.currentMonthlySavings > 0 ? '#51cf66' : '#ff6b6b' }}>
            {formatCurrency(forecast.currentMonthlySavings)}
          </div>
        </div>

        <div className="forecast-card">
          <div className="card-label">Savings Rate</div>
          <div className="card-value">{forecast.savingsRate}%</div>
        </div>

        {forecast.canReachGoal ? (
          <>
            <div className="forecast-card goal-timeline">
              <div className="card-label">Time to Reach Goal</div>
              <div className="card-value">
                {forecast.baselineMonthsToGoal < 12
                  ? `${forecast.baselineMonthsToGoal} months`
                  : `${forecast.baselineYearsToGoal} years`}
              </div>
              <div className="card-subtitle">({forecast.baselineMonthsToGoal} months)</div>
            </div>
          </>
        ) : (
          <div className="forecast-card warning">
            <div className="card-label">⚠️ Goal Status</div>
            <div className="card-value">Cannot reach goal</div>
            <div className="card-subtitle">Monthly savings is {formatCurrency(forecast.currentMonthlySavings)}</div>
          </div>
        )}
      </div>



      {/* Optimization Scenarios */}
      {forecast.optimizationScenarios && forecast.optimizationScenarios.length > 0 && (
        <div className="scenarios-section">
          <h4>⚡ Optimization Scenarios</h4>
          <p className="scenarios-intro">See how you can reach your goal faster:</p>

          <div className="scenarios-list">
            {forecast.optimizationScenarios.map((scenario, idx) => (
              <div
                key={idx}
                className={`scenario-card ${selectedScenario === idx ? 'selected' : ''}`}
                onClick={() => setSelectedScenario(selectedScenario === idx ? null : idx)}
              >
                <div className="scenario-header">
                  <span className="scenario-emoji">{scenario.emoji}</span>
                  <span className="scenario-name">{scenario.name}</span>
                  <span className="scenario-difficulty">{scenario.difficulty}</span>
                </div>

                <div className="scenario-description">{scenario.description}</div>

                <div className="scenario-metrics">
                  <div className="metric">
                    <span className="metric-label">Monthly Savings</span>
                    <span className="metric-value">{formatCurrency(scenario.newMonthlySavings)}</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">New Timeline</span>
                    <span className="metric-value">{scenario.monthsToGoal} months</span>
                  </div>
                  <div className="metric savings-potential">
                    <span className="metric-label">⏱️ Time Saved</span>
                    <span className="metric-value">{scenario.monthsSaved} months</span>
                  </div>
                </div>

                <div className="scenario-details">
                  <div className="detail">
                    <span>Amount to Cut:</span>
                    <strong style={{ color: '#ff6b6b' }}>₹{scenario.amountCut.toLocaleString('en-IN')}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message for those who can't reach goal */}
      {!forecast.canReachGoal && (
        <div className="no-goal-message">
          <h4>
            <svg style={{ width: '18px', height: '18px', display: 'inline', marginRight: '6px', verticalAlign: 'middle' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            Tip to Reach Your Goal
          </h4>
          <p>Your current savings rate is insufficient. You need to either:</p>
          <ul>
            <li>Increase your monthly income</li>
            <li>Reduce your monthly expenses</li>
            <li>Adjust your savings goal to a more achievable amount</li>
          </ul>
        </div>
      )}
    </div>
  )
}
