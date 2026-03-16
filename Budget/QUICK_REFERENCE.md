# Quick Reference: Budget Optimization AI Service

## 🎯 What Was Fixed

| ❌ OLD BEHAVIOR | ✅ NEW BEHAVIOR |
|---|---|
| AI references dataset | AI analyzes only user input |
| "Historically you spent..." | Direct analysis of current finances |
| Uses dollar signs ($) | Uses Indian Rupees (₹) |
| Slow (2-3s response) | Fast (1-2s response) |
| High token usage | Optimized prompts |

---

## 📋 Service Overview

**File**: `backend/services/groqFinanceService.js`

**Main Function**:
```javascript
analyzeUserFinances(monthlyIncome, expenses, savingsGoal)
```

**Returns**:
```javascript
{
  analysis: "Formatted AI response",
  financialSnapshot: {
    monthlyIncome,
    totalExpenses,
    remainingBalance,
    savingsGoal,
    savingsGap,
    expenses: {}
  }
}
```

---

## 🔌 API Endpoint

```
POST /api/groq/analyze
```

### Request Format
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

### Response Format
```json
{
  "success": true,
  "analysis": "Financial Insights\n• [analysis text]",
  "financialSnapshot": { /* ... */ },
  "timestamp": "2026-03-05T10:30:00Z"
}
```

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install groq-sdk
```

### 2. Set Environment Variable
```bash
GROQ_API_KEY=gsk_xxxxx
```

### 3. Make API Call
```javascript
const response = await fetch('/api/groq/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    monthlyIncome: 100000,
    expenses: { "Rent": 40000, "Food & Drink": 20000 },
    savingsGoal: 60000
  })
});
```

### 4. Use Response
```javascript
const data = await response.json();
console.log(data.analysis);  // AI recommendation
console.log(data.financialSnapshot);  // Financial metrics
```

---

## 📊 Prompt Template

```
You are a personal finance advisor for users in India.

CURRENT MONTHLY FINANCIAL INFORMATION (PROVIDED BY USER):
- Monthly Income: ₹{monthlyIncome}
- Expenses:
  - Category: ₹Amount (% of income)
- Remaining Balance: ₹{remainingBalance}
- Savings Goal: ₹{savingsGoal}

INSTRUCTIONS:
✅ Analyze ONLY provided information
❌ Do NOT reference historical data
❌ Do NOT mention datasets or past trends
✅ Use Indian Rupees (₹)
✅ Provide practical recommendations

OUTPUT:
Financial Insights
• [insight]

Optimization Suggestions
• [suggestion]

Savings Advice
• [advice]

Financial Health Score: X/10
```

---

## 🔍 Input Validation

```javascript
// Monthly Income - Required
✅ monthlyIncome: 100000  // number > 0
❌ monthlyIncome: "100000"  // string
❌ monthlyIncome: -5000  // negative

// Expenses - Required
✅ expenses: { "Rent": 40000, "Food": 20000 }
❌ expenses: [{ category: "Rent", amount: 40000 }]
❌ expenses: {}  // empty

// Savings Goal - Required
✅ savingsGoal: 60000  // number > 0
❌ savingsGoal: undefined
❌ savingsGoal: "60000"  // string
```

---

## 📈 Understanding Financial Health Score

| Score | Meaning | Action |
|-------|---------|--------|
| 9-10 | Excellent | Maintain current habits, invest surplus |
| 7-8 | Good | Small optimizations needed, on track |
| 5-6 | Fair | Review spending, reduce high categories |
| 3-4 | Poor | Major changes needed, prioritize savings |
| 1-2 | Critical | Immediate action required, reduce expenses |

**Factors**:
- Rent/Housing ratio (should be ≤30%)
- Savings rate (should be ≥30%)
- Expense distribution balance

---

## 🛠️ Common Customizations

### Change LLM Model
```javascript
const message = await groq.messages.create({
  model: 'mixtral-8x7b-32768',  // ← Change here
  // ... other options
});
```

Available models:
- `mixtral-8x7b-32768` (recommended)
- `llama2-70b-4096`
- `gemma-7b-it`

### Adjust Response Length
```javascript
const message = await groq.messages.create({
  max_tokens: 1024,  // ← Increase/decrease
  // ... other options
});
```

### Modify Prompt Template
Edit the `buildFinancePrompt()` function in `groqFinanceService.js`

---

## 💡 Example Scenarios

### High Rent (40%+)
Response will focus on:
- Housing cost optimization
- Roommate/relocation options
- Immediate impact of rent reduction

### Low Savings Rate (<10%)
Response will focus on:
- Emergency fund importance
- Expense reduction opportunities
- Budget restructuring

### Already Meeting Goal
Response will focus on:
- Investment strategies
- Wealth building
- Tax-efficient savings

---

## 🐛 Debugging

### Check if Service Can Be Called
```javascript
import { analyzeUserFinances } from './services/groqFinanceService.js';
const result = await analyzeUserFinances(100000, {"Rent": 40000}, 60000);
```

### Verify API Key
```javascript
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
console.log("API Key set:", !!process.env.GROQ_API_KEY);
```

### Log Request/Response
```javascript
console.log("Request:", { monthlyIncome, expenses, savingsGoal });
console.log("Response:", result);
```

---

## 📚 Related Files

- `IMPLEMENTATION_GUIDE.md` - Full technical details
- `API_TEST_EXAMPLES.md` - Request/response examples
- `MIGRATION_GUIDE.md` - Migration from old system
- `backend/services/groqFinanceService.js` - Service code
- `backend/server.js` - API endpoint code

---

## ✅ Verification Checklist

- [ ] New endpoint works (POST /api/groq/analyze)
- [ ] Returns JSON with `analysis` and `financialSnapshot`
- [ ] No error messages about GROQ_API_KEY
- [ ] Expense object format works (not array)
- [ ] All amounts in ₹ (no $ symbols)
- [ ] No dataset references in AI response
- [ ] Financial health score present (1-10)

---

## 🎓 Learning Resources

1. **Quick Test**: See `API_TEST_EXAMPLES.md`
2. **Full Reference**: See `IMPLEMENTATION_GUIDE.md`
3. **Source Code**: `backend/services/groqFinanceService.js`
4. **Groq Docs**: https://console.groq.com/docs
