import { useState, useEffect } from 'react'
import axios from 'axios'
import {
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
import '../styles/BudgetComparison.css'

export default function BudgetComparison({ expenses }) {
  const [comparison, setComparison] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (expenses && expenses.length > 0) {
      fetchComparison()
    }
  }, [expenses])

  const fetchComparison = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await axios.post('http://localhost:5004/api/budget-comparison', {
        expenses: expenses
      })

      setComparison(response.data.comparison)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch comparison')
      console.error('Error fetching comparison:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="comparison-loading">📊 Analyzing your spending patterns...</div>
  if (error) return <div className="comparison-error">❌ {error}</div>
  if (!comparison) return null

  const chartData = comparison.categoryComparisons.map(cat => ({
    category: cat.category,
    'Your Spending': cat.userSpend,
    'Average Spending': cat.avgSpend,
    name: cat.category
  }))

  const getStatusColor = (status) => {
    switch (status) {
      case 'High':
        return '#ff6b6b'
      case 'Low':
        return '#51cf66'
      case 'Normal':
        return '#00B4D8'
      default:
        return '#666'
    }
  }

  return (
    <div className="budget-comparison">
      <h3>📊 Budget Comparison with Industry Standards</h3>

      <div className="overall-status">
        <div className="status-box">
          <span className="status-label">Your Total Spending:</span>
          <span className="status-value">₹{comparison.totalExpenses.toLocaleString('en-IN')}</span>
        </div>
        <div className="status-box">
          <span className="status-label">Average Spending:</span>
          <span className="status-value">₹{comparison.totalBenchmark.toLocaleString('en-IN')}</span>
        </div>
        <div className="status-box">
          <span className="status-label">Status:</span>
          <span className="status-value" style={{ color: '#00B4D8' }}>
            {comparison.overallStatus}
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="category" angle={-45} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip
              formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
              contentStyle={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '8px' }}
            />
            <Legend />
            <Bar dataKey="Your Spending" fill="#0097B2" />
            <Bar dataKey="Average Spending" fill="#00d9f7" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category-wise breakdown */}
      <div className="categories-breakdown">
        <h4>Category Analysis</h4>
        {comparison.categoryComparisons.map((cat, idx) => (
          <div key={idx} className="category-item">
            <div className="category-header">
              <span className="category-name">{cat.category}</span>
              <span
                className="category-status"
                style={{ backgroundColor: getStatusColor(cat.status), color: 'white' }}
              >
                {cat.status} - {cat.percentageOfAvg}% of average
              </span>
            </div>

            <div className="category-details">
              <div className="detail">
                <span>Your Spend:</span>
                <strong style={{ color: '#ff6b6b' }}>₹{cat.userSpend.toLocaleString('en-IN')}</strong>
              </div>
              <div className="detail">
                <span>Average:</span>
                <strong style={{ color: '#00B4D8' }}>₹{cat.avgSpend.toLocaleString('en-IN')}</strong>
              </div>
              <div className="detail">
                <span>Range:</span>
                <span>
                  ₹{cat.minBenchmark.toLocaleString('en-IN')} - ₹{cat.maxBenchmark.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="recommendation">{cat.recommendation}</div>
          </div>
        ))}
      </div>

      {/* Key Insights */}
      {comparison.insights && comparison.insights.length > 0 && (
        <div className="insights-section">
          <h4>💡 Key Insights</h4>
          {comparison.insights.map((insight, idx) => {
            let icon = '💡'
            if (insight.type === 'warning') icon = '⚠️'
            if (insight.type === 'positive') icon = '✅'

            return (
              <div key={idx} className={`insight insight-${insight.type}`}>
                <span className="icon">{icon}</span>
                <span className="text">{insight.text}</span>
                {insight.savingsPotential && (
                  <span className="saving-potential">
                    Potential Saving: ₹{insight.savingsPotential.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
