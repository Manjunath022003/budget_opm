import { useState, useEffect } from 'react'
import axios from 'axios'
import '../styles/RecurringExpenses.css'

export default function RecurringExpensesAnalysis({ expenses, monthlyIncome }) {
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expandedCategory, setExpandedCategory] = useState(null)

  useEffect(() => {
    analyzeRecurring()
  }, [expenses])

  const analyzeRecurring = async () => {
    if (!expenses || expenses.length === 0) return

    setLoading(true)
    setError(null)

    try {
      const response = await axios.post('http://localhost:5004/api/detect-recurring', {
        expenses,
        monthlyIncome
      })
      setAnalysis(response.data.detection)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze recurring expenses')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!analysis && !loading) {
    return null
  }

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'subscription':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
        )
      case 'fixed':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v20m10-10H2"></path>
          </svg>
        )
      case 'other':
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M12 1v6m0 6v6"></path>
            <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
            <path d="M1 12h6m6 0h6"></path>
            <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
          </svg>
        )
      default:
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M12 1v6m0 6v6"></path>
            <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
            <path d="M1 12h6m6 0h6"></path>
            <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
          </svg>
        )
    }
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return '#51cf66'
    if (confidence >= 0.7) return '#fcc419'
    return '#ff7875'
  }

  return (
    <div className="recurring-analysis-container">
      <div className="recurring-header">
        <h2>
          <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="1"></circle>
            <path d="M12 1v6m0 6v6"></path>
            <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
            <path d="M1 12h6m6 0h6"></path>
            <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
          </svg>
          Recurring Expense Analysis
        </h2>
        <p>Identifying patterns in your spending</p>
      </div>

      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Analyzing expense patterns...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          {error}
        </div>
      )}

      {analysis && !loading && (
        <>
          {/* Summary Cards */}
          <div className="recurring-summary">
            <div className="summary-card">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="1"></circle>
                <path d="M12 1v6m0 6v6"></path>
                <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
                <path d="M1 12h6m6 0h6"></path>
                <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
              </svg>
              <div className="card-content">
                <div className="card-label">Monthly Recurring</div>
                <div className="card-value">{formatCurrency(analysis.totalRecurringMonthly)}</div>
              </div>
            </div>

            <div className="summary-card">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <div className="card-content">
                <div className="card-label">Annual Recurring</div>
                <div className="card-value">{formatCurrency(analysis.totalRecurringAnnual)}</div>
              </div>
            </div>

            <div className="summary-card">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
              </svg>
              <div className="card-content">
                <div className="card-label">Detected Patterns</div>
                <div className="card-value">{analysis.recurringExpenses.length}</div>
              </div>
            </div>

            {analysis.potentialSavings.length > 0 && (
              <div className="summary-card savings">
                <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="1"></circle>
                  <path d="M12 1v6m0 6v6"></path>
                  <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
                  <path d="M1 12h6m6 0h6"></path>
                  <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
                </svg>
                <div className="card-content">
                  <div className="card-label">Potential Savings</div>
                  <div className="card-value">
                    {formatCurrency(
                      analysis.potentialSavings.reduce(
                        (sum, s) => sum + s.potentialMonthlySavings,
                        0
                      )
                    )}/mo
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Insights Section */}
          {analysis.insights.length > 0 && (
            <div className="insights-section">
              <h3>
                <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="16" x2="12" y2="12"></line>
                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                </svg>
                Key Insights
              </h3>
              <div className="insights-list">
                {analysis.insights.map((insight, idx) => (
                  <div key={idx} className="insight-item">
                    {insight}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recurring Expenses List */}
          {analysis.recurringExpenses.length > 0 && (
            <div className="recurring-list-section">
              <h3>📊 Detected Recurring Expenses</h3>
              <div className="recurring-list">
                {analysis.recurringExpenses.map((recurring, idx) => (
                  <div key={idx} className="recurring-item">
                    <div
                      className="recurring-header-row"
                      onClick={() =>
                        setExpandedCategory(
                          expandedCategory === idx ? null : idx
                        )
                      }
                    >
                      <div className="recurring-left">
                        <div className="type-icon">
                          {getTypeIcon(recurring.type)}
                        </div>
                        <div className="recurring-info">
                          <div className="recurring-category">
                            {recurring.category}
                          </div>
                          <div className="recurring-type">
                            {recurring.frequency.charAt(0).toUpperCase() +
                              recurring.frequency.slice(1)} •{' '}
                            {recurring.type
                              .charAt(0)
                              .toUpperCase() +
                              recurring.type.slice(1)}
                          </div>
                        </div>
                      </div>

                      <div className="recurring-right">
                        <div className="recurring-amount">
                          {formatCurrency(recurring.estimatedMonthlyAmount)}
                        </div>
                        <div className="confidence-badge">
                          <div
                            className="confidence-bar"
                            style={{
                              width: `${recurring.confidence * 100}%`,
                              backgroundColor: getConfidenceColor(
                                recurring.confidence
                              )
                            }}
                          ></div>
                          <span className="confidence-text">
                            {(recurring.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    {expandedCategory === idx && (
                      <div className="recurring-details">
                        <div className="detail-row">
                          <span className="detail-label">Frequency:</span>
                          <span className="detail-value">
                            {recurring.frequency}
                          </span>
                        </div>

                        <div className="detail-row">
                          <span className="detail-label">Type:</span>
                          <span className="detail-value">
                            {recurring.type}
                          </span>
                        </div>

                        <div className="detail-row">
                          <span className="detail-label">Monthly Estimate:</span>
                          <span className="detail-value">
                            {formatCurrency(recurring.estimatedMonthlyAmount)}
                          </span>
                        </div>

                        <div className="detail-row">
                          <span className="detail-label">Annual Estimate:</span>
                          <span className="detail-value">
                            {formatCurrency(
                              recurring.estimatedMonthlyAmount * 12
                            )}
                          </span>
                        </div>

                        <div className="detail-row">
                          <span className="detail-label">Occurrences:</span>
                          <span className="detail-value">
                            {recurring.occurrences}x in data
                          </span>
                        </div>

                        <div className="detail-row">
                          <span className="detail-label">Confidence:</span>
                          <span className="detail-value">
                            {(recurring.confidence * 100).toFixed(1)}%
                          </span>
                        </div>

                        {recurring.variability && (
                          <>
                            <div className="detail-row">
                              <span className="detail-label">Amount Range:</span>
                              <span className="detail-value">
                                {formatCurrency(recurring.variability.min)} -{' '}
                                {formatCurrency(recurring.variability.max)}
                              </span>
                            </div>
                          </>
                        )}

                        {recurring.hint && (
                          <div className="hint-box">
                            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <circle cx="12" cy="12" r="10"></circle>
                              <line x1="12" y1="16" x2="12" y2="12"></line>
                              <line x1="12" y1="8" x2="12.01" y2="8"></line>
                            </svg>
                            <strong>Hint:</strong> {recurring.hint}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Potential Savings Section */}
          {analysis.potentialSavings.length > 0 && (
            <div className="savings-section">
              <h3>
                <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="1"></circle>
                  <path d="M12 1v6m0 6v6"></path>
                  <path d="M4.22 4.22l4.24 4.24m5.08 5.08l4.24 4.24"></path>
                  <path d="M1 12h6m6 0h6"></path>
                  <path d="M4.22 19.78l4.24-4.24m5.08-5.08l4.24-4.24"></path>
                </svg>
                Potential Savings Opportunities
              </h3>
              <div className="savings-list">
                {analysis.potentialSavings.map((saving, idx) => (
                  <div key={idx} className="saving-item">
                    <div className="saving-header">
                      <div className="saving-category">
                        {saving.category}
                      </div>
                      <div className="saving-amount-highlight">
                        Save {formatCurrency(saving.potentialMonthlySavings)}/mo
                      </div>
                    </div>

                    <div className="saving-details">
                      <div className="detail">
                        <span className="label">Current Cost:</span>
                        <span className="value">
                          {formatCurrency(saving.currentAmount)}/mo
                        </span>
                      </div>
                      <div className="detail">
                        <span className="label">Annual Savings:</span>
                        <span className="value">
                          {formatCurrency(saving.potentialAnnualSavings)}
                        </span>
                      </div>
                    </div>

                    <div className="saving-reason">
                      <strong>Why:</strong> {saving.reason}
                    </div>

                    <div className="saving-action">
                      <strong>Action:</strong> {saving.actionItem}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {analysis.recurringExpenses.length === 0 && (
            <div className="empty-state">
              <p>No recurring expense patterns detected yet.</p>
              <p>Add more expenses to your tracking for better insights.</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
