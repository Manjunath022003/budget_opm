# API Testing Examples

## 📌 Corrected Endpoint: `/api/groq/analyze`

This endpoint provides AI-powered financial analysis using ONLY current user input (no dataset references).

---

## Example 1: Basic User Input

### Request
```json
{
  "monthlyIncome": 100000,
  "expenses": {
    "Rent": 40000,
    "Food & Drink": 20000
  },
  "savingsGoal": 60000
}
```

### Expected Response
```json
{
  "success": true,
  "analysis": "Financial Insights\n• Rent accounts for 40% of your income, which is higher than the recommended 30%.\n• Food & Drink spending at 20% is moderate but could be optimized.\n\nOptimization Suggestions\n• Consider affordable housing options to reduce rent to 30% of income.\n• Reduce dining-out expenses through meal planning and home cooking.\n\nSavings Advice\n• Current savings potential: ₹40,000 per month.\n• To reach ₹60,000 savings goal, reduce expenses by ₹20,000.\n• Build emergency fund of 6 months expenses first.\n\nFinancial Health Score: 7/10",
  "financialSnapshot": {
    "monthlyIncome": 100000,
    "totalExpenses": 60000,
    "remainingBalance": 40000,
    "savingsGoal": 60000,
    "savingsGap": 20000,
    "expenses": {
      "Rent": 40000,
      "Food & Drink": 20000
    }
  },
  "timestamp": "2026-03-05T10:30:00.000Z"
}
```

---

## Example 2: Detailed User Input

### Request
```json
{
  "monthlyIncome": 150000,
  "expenses": {
    "Rent": 50000,
    "Food & Drink": 25000,
    "Utilities": 6000,
    "Transportation": 8000,
    "Mobile & Internet": 2000,
    "Entertainment": 4000,
    "Groceries": 8000
  },
  "savingsGoal": 80000
}
```

### Expected Response Structure
```json
{
  "success": true,
  "analysis": "Financial Insights\n• Rent is 33% of income - at the upper limit of recommended 30%.\n• Overall spending across categories is well-distributed.\n• Current expenditure leaves you with a 50% savings rate.\n\nOptimization Suggestions\n• Housing optimization could save ₹5,000-₹8,000.\n• Food category review could reduce costs by ₹3,000-₹5,000.\n• Combined discretionary items (Entertainment + Transportation) are ₹12,000.\n\nSavings Advice\n• Current savings potential: ₹77,000 per month.\n• You're very close to your ₹80,000 goal!\n• Just optimize one major category to exceed your goal.\n• Recommended allocation: 40% emergency fund, 30% long-term investments, 30% goals.\n\nFinancial Health Score: 9/10",
  "financialSnapshot": {
    "monthlyIncome": 150000,
    "totalExpenses": 103000,
    "remainingBalance": 47000,
    "savingsGoal": 80000,
    "savingsGap": 33000,
    "expenses": { /* ... */ }
  },
  "timestamp": "2026-03-05T10:30:00.000Z"
}
```

---

## Example 3: Tight Budget Scenario

### Request
```json
{
  "monthlyIncome": 75000,
  "expenses": {
    "Rent": 35000,
    "Food & Drink": 18000,
    "Utilities": 4000,
    "Transportation": 6000,
    "Healthcare": 2000
  },
  "savingsGoal": 20000
}
```

### Expected Response (Highlights)
```
Financial Insights
• Rent accounts for 46.7% of your income - significantly higher than recommended 30%.
• Combined essential expenses total ₹65,000 (86.7% of income).
• Current savings potential: ₹10,000, which is ₹10,000 short of your goal.

Optimization Suggestions
• Rent reduction is critical - target ₹25,000-₹28,000 through roommates or relocation.
• Food & Drink optimization could save ₹4,000-₹6,000 through smart shopping.
• Transportation review could identify ₹1,000-₹2,000 in savings.

Savings Advice
• To reach ₹20,000 savings goal, you need ₹10,000 additional monthly.
• Priority: Reduce rent. This alone could get you to your goal.
• Build emergency fund on a timeline: Target 3 months initially, then scale to 6 months.
• Invest incrementally once you reach consistent ₹20,000 monthly savings.

Financial Health Score: 4/10
```

---

## cURL Test Commands

### Test Example 1
```bash
curl -X POST http://localhost:5000/api/groq/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "monthlyIncome": 100000,
    "expenses": {
      "Rent": 40000,
      "Food & Drink": 20000
    },
    "savingsGoal": 60000
  }'
```

### Test Example 2
```bash
curl -X POST http://localhost:5000/api/groq/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "monthlyIncome": 150000,
    "expenses": {
      "Rent": 50000,
      "Food & Drink": 25000,
      "Utilities": 6000,
      "Transportation": 8000,
      "Mobile & Internet": 2000,
      "Entertainment": 4000,
      "Groceries": 8000
    },
    "savingsGoal": 80000
  }'
```

---

## Error Responses

### Missing Required Field
```json
{
  "error": "monthlyIncome is required and must be a positive number"
}
```

### Invalid Expenses Format
```json
{
  "error": "expenses is required and must be an object with at least one category"
}
```

### Invalid Savings Goal
```json
{
  "error": "savingsGoal is required and must be a positive number"
}
```

---

## Key Points

✅ No dataset references in responses  
✅ Analysis focuses on CURRENT user input only  
✅ All amounts in Indian Rupees (₹)  
✅ Practical, actionable recommendations  
✅ Financial health score based on spending patterns  
✅ No historical comparisons
