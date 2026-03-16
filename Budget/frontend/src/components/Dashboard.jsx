import { useState, useRef } from 'react'
import ChartVisualization from './ChartVisualization'
import RecurringExpensesAnalysis from './RecurringExpensesAnalysis'
import BudgetComparison from './BudgetComparison'
import SavingsForecast from './SavingsForecast'
import ExportButton from './ExportButton'
import LoadingIndicator from './LoadingIndicator'
import ErrorNotification from './ErrorNotification'
import '../styles/Dashboard.css'

export default function Dashboard({ results, financialData }) {
  const { financialSnapshot, analysis } = results
  const [exportState, setExportState] = useState({
    isLoading: false,
    error: null,
    success: false
  })
  const chartRef = useRef(null)
  const savingsForecastRef = useRef(null)

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  const handleExportStart = () => {
    setExportState({
      isLoading: true,
      error: null,
      success: false
    })
  }

  const handleExportComplete = () => {
    setExportState({
      isLoading: false,
      error: null,
      success: true
    })
    // Auto-dismiss success message after 3 seconds
    setTimeout(() => {
      setExportState(prev => ({ ...prev, success: false }))
    }, 3000)
  }

  const handleExportError = (error) => {
    setExportState({
      isLoading: false,
      error: error.message || 'Failed to export PDF',
      success: false
    })
  }

  const handleRetry = () => {
    setExportState({
      isLoading: false,
      error: null,
      success: false
    })
  }

  const handleDismissError = () => {
    setExportState({
      isLoading: false,
      error: null,
      success: false
    })
  }

  // Prepare financial data for export
  const exportData = {
    monthlyIncome: financialSnapshot?.monthlyIncome,
    totalExpenses: financialSnapshot?.totalExpenses,
    remainingBalance: financialSnapshot?.remainingBalance,
    savingsGoal: financialSnapshot?.savingsGoal,
    aiRecommendations: analysis,
    recurringExpenses: financialData?.expenses?.map(exp => ({
      name: exp.category,
      amount: exp.amount,
      frequency: 'Monthly'
    })),
    budgetComparison: {
      budgeted: financialData?.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0,
      actual: financialSnapshot?.totalExpenses || 0,
      variance: (financialData?.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0) - (financialSnapshot?.totalExpenses || 0)
    },
    savingsForecast: financialData?.savingsForecast,
    chartElements: {
      expenseBreakdown: chartRef.current,
      savingsForecast: savingsForecastRef.current
    }
  }

  return (
    <div className="dashboard">
      <LoadingIndicator isVisible={exportState.isLoading} message="Generating PDF..." />
      <ErrorNotification 
        error={exportState.error} 
        onRetry={handleRetry}
        onDismiss={handleDismissError}
      />
      {exportState.success && (
        <div className="success-notification">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          PDF downloaded successfully
        </div>
      )}
      <div className="dashboard-container">
        {/* Summary Cards */}
        <div className="dashboard-header">
          <div className="header-title-section">
            <h2>
              <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="2" x2="12" y2="22"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              Financial Summary
            </h2>
            <ExportButton
              financialData={exportData}
              isLoading={exportState.isLoading}
              onExportStart={handleExportStart}
              onExportComplete={handleExportComplete}
              onExportError={handleExportError}
            />
          </div>
          <div className="summary-cards">
            <div className="summary-card">
              <div className="card-label">Monthly Income</div>
              <div className="card-value">{formatCurrency(financialSnapshot.monthlyIncome)}</div>
            </div>

            <div className="summary-card">
              <div className="card-label">Total Expenses</div>
              <div className="card-value">{formatCurrency(financialSnapshot.totalExpenses)}</div>
            </div>

            <div className="summary-card">
              <div className="card-label">Remaining Balance</div>
              <div
                className="card-value"
                style={{
                  color:
                    financialSnapshot.remainingBalance >= 0
                      ? '#d4f4dd'
                      : '#ffcccc'
                }}
              >
                {formatCurrency(financialSnapshot.remainingBalance)}
              </div>
            </div>

            <div className="summary-card">
              <div className="card-label">Savings Goal</div>
              <div className="card-value">
                {financialSnapshot.savingsGoal && financialSnapshot.savingsGoal !== 'Not set'
                  ? formatCurrency(financialSnapshot.savingsGoal)
                  : 'Not Set'}
              </div>
            </div>
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="dashboard-section">
          <h3>
            <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"></path>
            </svg>
            AI Recommendations
          </h3>

          {analysis && analysis.trim().length > 20 ? (
            <div className="analysis-text">{analysis}</div>
          ) : (
            <div className="analysis-empty">
              <svg className="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              Unable to generate analysis. Please check backend and try again.
            </div>
          )}

          <p className="analysis-note">
            <svg className="info-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
            This analysis is based on your personal financial data and spending patterns.
          </p>
        </div>

        {/* Recurring Expenses Analysis */}
        {financialData?.expenses && (
          <div className="dashboard-section">
            <RecurringExpensesAnalysis 
              expenses={financialData.expenses} 
              monthlyIncome={financialData.monthlyIncome}
            />
          </div>
        )}

        {/* Budget Comparison */}
        {financialData?.expenses && (
          <div className="dashboard-section">
            <BudgetComparison expenses={financialData.expenses} />
          </div>
        )}

        {/* Savings Forecast */}
        {financialData?.monthlyIncome && financialData?.expenses && financialData?.savingsGoal && (
          <div className="dashboard-section" ref={savingsForecastRef}>
            <SavingsForecast
              monthlyIncome={financialData.monthlyIncome}
              expenses={financialData.expenses}
              savingsGoal={financialData.savingsGoal}
            />
          </div>
        )}

        {/* Chart Visualization */}
        <div className="dashboard-section" ref={chartRef}>
          <h3>
            <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="2" x2="12" y2="22"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
            Expense Breakdown
          </h3>
          <ChartVisualization results={results} />
        </div>
      </div>
    </div>
  )
}
