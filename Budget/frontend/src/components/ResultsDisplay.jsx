import ChartVisualization from './ChartVisualization'
import RecurringExpensesAnalysis from './RecurringExpensesAnalysis'
import BudgetComparison from './BudgetComparison'
import SavingsForecast from './SavingsForecast'

export default function ResultsDisplay({ results, financialData }) {
  const { financialSnapshot, analysis } = results

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value)
  }

  return (
    <div className="results">
      <h2>✨ AI-Powered Analysis Results</h2>

      <div className="snapshot">
        <div className="stat-box">
          <div className="label">Monthly Income</div>
          <div className="value">{formatCurrency(financialSnapshot.monthlyIncome)}</div>
        </div>

        <div className="stat-box">
          <div className="label">Total Expenses</div>
          <div className="value">{formatCurrency(financialSnapshot.totalExpenses)}</div>
        </div>

        <div className="stat-box">
          <div className="label">Remaining Balance</div>
          <div
            className="value"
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

        <div className="stat-box">
          <div className="label">Savings Goal</div>
          <div className="value">
            {financialSnapshot.savingsGoal || 'Not Set'}
          </div>
        </div>
      </div>

      <h3 style={{ color: '#00B4D8', marginBottom: '15px', marginTop: '30px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <svg style={{ width: '24px', height: '24px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"></path>
        </svg>
        AI Recommendations
      </h3>

      {analysis && analysis.trim().length > 20 ? (
        <div className="analysis-text">{analysis}</div>
      ) : (
        <div style={{
          background: '#fed7d7',
          border: '1px solid #fc8181',
          borderRadius: '8px',
          padding: '15px',
          color: '#c53030',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <svg style={{ width: '20px', height: '20px', flexShrink: 0 }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          Unable to generate analysis. Please check backend and try again.
        </div>
      )}

      <p
        style={{
          marginTop: '20px',
          fontSize: '0.9rem',
          color: '#555',
          textAlign: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px'
        }}
      >
        <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
        This analysis is based on historical financial data patterns and your personal expenses.
      </p>

      {/* Recurring Expenses Analysis */}
      {financialData?.expenses && (
        <RecurringExpensesAnalysis 
          expenses={financialData.expenses} 
          monthlyIncome={financialData.monthlyIncome}
        />
      )}

      {/* NEW FEATURES: Budget Comparison */}
      {financialData?.expenses && (
        <BudgetComparison expenses={financialData.expenses} />
      )}

      {/* NEW FEATURES: Savings Forecast */}
      {financialData?.monthlyIncome && financialData?.expenses && financialData?.savingsGoal && (
        <SavingsForecast
          monthlyIncome={financialData.monthlyIncome}
          expenses={financialData.expenses}
          savingsGoal={financialData.savingsGoal}
        />
      )}

      {/* Dashboard */}
      <div style={{ marginTop: '40px' }}>
        <ChartVisualization results={results} />
      </div>
    </div>
  )
}