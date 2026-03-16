import ChartVisualization from './ChartVisualization'
import RecurringExpensesAnalysis from './RecurringExpensesAnalysis'
import BudgetComparison from './BudgetComparison'
import SavingsForecast from './SavingsForecast'
import '../styles/Dashboard.css'

export default function Dashboard({ results, financialData }) {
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
    <div className="dashboard">
      <div className="dashboard-container">
        {/* Summary Cards */}
        <div className="dashboard-header">
          <h2>� Financial Summary</h2>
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
          <h3>🤖 AI Recommendations</h3>

          {analysis && analysis.trim().length > 20 ? (
            <div className="analysis-text">{analysis}</div>
          ) : (
            <div className="analysis-empty">
              ❌ Unable to generate analysis. Please check backend and try again.
            </div>
          )}

          <p className="analysis-note">
            💡 This analysis is based on your personal financial data and spending patterns.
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
          <div className="dashboard-section">
            <SavingsForecast
              monthlyIncome={financialData.monthlyIncome}
              expenses={financialData.expenses}
              savingsGoal={financialData.savingsGoal}
            />
          </div>
        )}

        {/* Chart Visualization */}
        <div className="dashboard-section">
          <h3>📈 Expense Breakdown</h3>
          <ChartVisualization results={results} />
        </div>
      </div>
    </div>
  )
}
