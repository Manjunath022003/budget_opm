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

      <h3 style={{ color: '#00B4D8', marginBottom: '15px', marginTop: '30px' }}>
        🤖 AI Recommendations
      </h3>

      {analysis && analysis.trim().length > 20 ? (
        <div className="analysis-text">{analysis}</div>
      ) : (
        <div style={{
          background: 'rgba(255, 165, 0, 0.1)',
          border: '1px solid #ffa500',
          borderRadius: '8px',
          padding: '15px',
          color: '#ff9500',
          marginBottom: '20px'
        }}>
          ❌ Unable to generate analysis. Please check backend and try again.
        </div>
      )}

      <p
        style={{
          marginTop: '20px',
          fontSize: '0.9rem',
          color: '#555',
          textAlign: 'center'
        }}
      >
        💡 This analysis is based on historical financial data patterns and your personal expenses.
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