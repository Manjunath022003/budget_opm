import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts'

const COLORS = ['#00B4D8', '#0097B2', '#00D9F7', '#00A3CC', '#0084B6', '#0073A0', '#00628A', '#005174']

export default function ChartVisualization({ results }) {
  const { financialSnapshot } = results
  
  // Prepare expense category data for pie chart - handle both array and object formats
  let expenseCategoryData = []
  if (financialSnapshot.expensesByCategory) {
    if (Array.isArray(financialSnapshot.expensesByCategory)) {
      // Ensure amounts are numbers for proper calculation
      expenseCategoryData = financialSnapshot.expensesByCategory.map(item => ({
        category: item.category,
        amount: parseFloat(item.amount) || 0,
        name: item.name || item.category
      }))
    } else {
      // Convert object to array format
      expenseCategoryData = Object.entries(financialSnapshot.expensesByCategory).map(([category, amount]) => ({
        category,
        amount: parseFloat(amount) || 0,
        name: category
      }))
    }
  }

  // Prepare income vs expenses data for bar chart
  const incomeVsExpensesData = [
    {
      name: 'Monthly Data',
      Income: financialSnapshot.monthlyIncome,
      Expenses: financialSnapshot.totalExpenses,
      Savings: Math.max(0, financialSnapshot.monthlyIncome - financialSnapshot.totalExpenses)
    }
  ]

  const formatCurrency = (value) => {
    return `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          padding: '10px 15px',
          borderRadius: '8px',
          border: '2px solid #00B4D8',
          backdropFilter: 'blur(10px)'
        }}>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color, margin: '4px 0', fontWeight: '600' }}>
              {entry.name}: {formatCurrency(entry.value)}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          padding: '10px 15px',
          borderRadius: '8px',
          border: '2px solid #00B4D8',
          backdropFilter: 'blur(10px)'
        }}>
          <p style={{ margin: '0', fontWeight: '600', color: '#333' }}>
            {payload[0].name}
          </p>
          <p style={{ margin: '4px 0', color: payload[0].fill, fontWeight: '600' }}>
            {formatCurrency(payload[0].value)}
          </p>
          <p style={{ margin: '4px 0', color: '#666', fontSize: '0.9rem' }}>
            {payload[0].percent ? (payload[0].percent * 100).toFixed(1) : 0}%
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="chart-visualization">
      <h2 style={{ marginBottom: '30px', textAlign: 'center' }}>📊 Visual Analytics Dashboard</h2>
      
      <div className="charts-grid">
        {/* Expense Category Breakdown - Pie Chart */}
        <div className="chart-container">
          <h3>Expense Category Breakdown</h3>
          {expenseCategoryData && expenseCategoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={expenseCategoryData}
                  cx="50%"
                  cy="45%"
                  labelLine={false}
                  label={({ category, percent }) => percent > 0.05 ? `${category}: ${(percent * 100).toFixed(0)}%` : ''}
                  outerRadius={80}
                  fill="#00B4D8"
                  dataKey="amount"
                  nameKey="name"
                >
                  {expenseCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value, entry) => `${entry.payload.name}: ₹${entry.payload.amount.toLocaleString('en-IN')}`}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ textAlign: 'center', color: '#666', padding: '40px 20px' }}>No expense data available</p>
          )}
        </div>

        {/* Income vs Expenses Comparison - Bar Chart */}
        <div className="chart-container">
          <h3>Income vs Expenses Overview</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={incomeVsExpensesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
              <XAxis dataKey="name" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="Income" fill="#00B4D8" radius={[8, 8, 0, 0]} style={{ fontSize: '0.9rem' }} />
              <Bar dataKey="Expenses" fill="#0097B2" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Savings" fill="#51cf66" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-label">Total Income</div>
          <div className="summary-value">{formatCurrency(financialSnapshot.monthlyIncome)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Total Expenses</div>
          <div className="summary-value">{formatCurrency(financialSnapshot.totalExpenses)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Balanced Amount</div>
          <div className="summary-value" style={{
            color: financialSnapshot.remainingBalance >= 0 ? '#d4f4dd' : '#ffcccc'
          }}>
            {formatCurrency(Math.abs(financialSnapshot.remainingBalance))}
          </div>
          <div className="summary-status">
            {financialSnapshot.remainingBalance >= 0 ? '✓ Surplus' : '⚠ Deficit'}
          </div>
        </div>
        {financialSnapshot.savingsGoal && (
          <div className="summary-card">
            <div className="summary-label">Savings Goal</div>
            <div className="summary-value">{financialSnapshot.savingsGoal}</div>
          </div>
        )}
      </div>
    </div>
  )
}
