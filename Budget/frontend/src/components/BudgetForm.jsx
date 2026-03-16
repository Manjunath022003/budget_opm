import { useState } from 'react'
import ReceiptOCR from './ReceiptOCR'

const EXPENSE_CATEGORIES = [
  'Food & Drink',
  'Utilities',
  'Rent',
  'Entertainment',
  'Shopping',
  'Health & Fitness',
  'Travel',
  'Other'
]

export default function BudgetForm({ onAnalyze, loading }) {
  const [monthlyIncome, setMonthlyIncome] = useState('')
  const [savingsGoal, setSavingsGoal] = useState('')
  const [expenses, setExpenses] = useState([
    { category: 'Food & Drink', amount: '' }
  ])

  // Handle OCR extracted data
  const handleOCRExtract = (ocrData) => {
    // Map OCR category to our categories, default to 'Other' if not found
    const mappedCategory = EXPENSE_CATEGORIES.includes(ocrData.category)
      ? ocrData.category
      : 'Other'

    // Add extracted expense to list
    const newExpense = {
      category: mappedCategory,
      amount: ocrData.amount
    }

    setExpenses([...expenses, newExpense])

    // Optional: Scroll to the newly added expense
    setTimeout(() => {
      const expensesList = document.querySelector('.expense-item:last-child')
      expensesList?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const addExpense = () => {
    setExpenses([...expenses, { category: 'Food & Drink', amount: '' }])
  }

  const removeExpense = (index) => {
    if (expenses.length > 1) {
      setExpenses(expenses.filter((_, i) => i !== index))
    }
  }

  const updateExpense = (index, field, value) => {
    const newExpenses = [...expenses]
    newExpenses[index][field] = value
    setExpenses(newExpenses)
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // Allow submission if at least one expense is provided
    // Income and savings goal are now OPTIONAL
    const validExpenses = expenses.filter(exp => exp.amount && parseFloat(exp.amount) > 0)
    if (validExpenses.length === 0) {
      alert('Please add at least one expense')
      return
    }

    // Proceed with analysis regardless of whether income is filled
    // The backend will handle null/missing values
    onAnalyze({
      monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : null,
      expenses: validExpenses.map(exp => ({
        category: exp.category,
        amount: parseFloat(exp.amount)
      })),
      savingsGoal: savingsGoal ? parseFloat(savingsGoal) : null
    })
  }

  // Quick chat without full form - user can ask questions with partial data
  const handleQuickChat = (e) => {
    e.preventDefault()

    const validExpenses = expenses.filter(exp => exp.amount && parseFloat(exp.amount) > 0)

    // Send whatever data is available
    onAnalyze({
      monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : null,
      expenses: validExpenses.length > 0 ? validExpenses.map(exp => ({
        category: exp.category,
        amount: parseFloat(exp.amount)
      })) : [],
      savingsGoal: savingsGoal ? parseFloat(savingsGoal) : null
    })
  }

  return (
    <div className="card">
      <h2>📝 Your Financial Information</h2>

      {/* Receipt OCR Component */}
      <ReceiptOCR onExtractData={handleOCRExtract} />

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Monthly Income (₹) - Optional</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={monthlyIncome}
            onChange={(e) => setMonthlyIncome(e.target.value)}
            placeholder="Enter your monthly income"
          />
        </div>

        <div className="form-group">
          <label>Savings Goal (₹) - Optional</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={savingsGoal}
            onChange={(e) => setSavingsGoal(e.target.value)}
            placeholder="Enter your monthly savings goal"
          />
        </div>

        <div className="form-group">
          <label>Monthly Expenses</label>
          {expenses.map((expense, index) => (
            <div key={index} className="expense-item">
              <select
                value={expense.category}
                onChange={(e) => updateExpense(index, 'category', e.target.value)}
              >
                {EXPENSE_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                min="0"
                value={expense.amount}
                onChange={(e) => updateExpense(index, 'amount', e.target.value)}
                placeholder="Amount"
              />
              {expenses.length > 1 && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => removeExpense(index)}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-add"
          onClick={addExpense}
        >
          + Add Expense
        </button>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ marginTop: '20px' }}
        >
          {loading ? 'Analyzing...' : '🔍 Analyze My Budget'}
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleQuickChat}
          disabled={loading}
          style={{ marginTop: '20px', marginLeft: '10px' }}
          title="Open chat without full analysis"
        >
          💬 Quick Chat
        </button>
      </form>
    </div>
  )
}
