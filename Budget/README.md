# Budget Optimization Assistant

A full-stack application that analyzes your personal finances and provides AI-powered budget optimization recommendations.

## Features

- 📊 **Financial Analysis**: Analyze your income and expenses
- 🤖 **AI Recommendations**: Get personalized savings suggestions powered by OpenAI
- 📈 **Dataset Learning**: AI learns from historical financial data patterns
- 💡 **Smart Insights**: Category-based expense analysis and optimization tips
- 🎯 **Savings Goals**: Track progress towards your savings objectives

## Project Structure

```
Budget/
├── backend/                    # Node.js/Express API
│   ├── data/
│   │   └── Personal_Finance_Dataset.csv
│   ├── services/
│   │   ├── aiService.js       # OpenAI integration
│   │   └── datasetService.js  # Dataset processing
│   ├── server.js              # Express server
│   ├── package.json
│   └── .env                   # API keys
└── frontend/                   # React application
    ├── src/
    │   ├── components/
    │   │   ├── BudgetForm.jsx
    │   │   └── ResultsDisplay.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Setup Instructions

### Backend Setup

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Verify `.env` contains your API keys:
```
OPENAI_API_KEY=sk-tjVMdf5TETEUi-t4NJun9w
OPENAI_BASE_URL=https://api.ai.kodekloud.com/v1
MODEL_NAME=google/gemini-3-pro-preview
```

4. Start the server:
```bash
npm start
```
or for development with auto-reload:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. In a new terminal, navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Health Check
```
GET /api/health
```

### Analyze Finances
```
POST /api/analyze

Body:
{
  "monthlyIncome": 5000,
  "expenses": [
    { "category": "Food & Drink", "amount": 500 },
    { "category": "Rent", "amount": 1500 }
  ],
  "savingsGoal": 1000
}

Response:
{
  "success": true,
  "recommendations": {
    "analysis": "...",
    "financialSnapshot": {...}
  }
}
```

### Dataset Statistics
```
GET /api/stats

Response:
{
  "totalTransactions": ...,
  "totalIncome": ...,
  "totalExpenses": ...,
  "categoryBreakdown": {...},
  "dateRange": {...}
}
```

## How It Works

1. **Dataset Learning**: On startup, the backend loads and analyzes the CSV dataset to understand spending patterns
2. **Form Input**: Users enter their monthly income, expenses by category, and savings goals
3. **AI Analysis**: The system sends the dataset context + user data to OpenAI's Gemini model
4. **Smart Recommendations**: The AI provides:
   - Budget analysis comparing their spending to historical trends
   - Savings opportunities in each category
   - Top 3-5 actionable optimization suggestions
   - Projected savings with recommended changes
   - Risk assessment of spending patterns

## Technologies Used

### Backend
- **Express.js**: Web framework
- **Node.js**: Runtime environment
- **OpenAI SDK**: AI integration
- **csv-parser**: CSV data processing

### Frontend
- **React**: UI framework
- **Vite**: Build tool
- **Axios**: HTTP client
- **CSS3**: Styling with gradients and animations

## Environment Variables

Create a `.env` file in the backend folder:

```
OPENAI_API_KEY=your_api_key
OPENAI_BASE_URL=https://api.ai.kodekloud.com/v1
MODEL_NAME=google/gemini-3-pro-preview
PORT=5000
NODE_ENV=development
```

## Features Explained

### Financial Analysis
- Calculates remaining balance after expenses
- Tracks progress towards savings goals
- Compares spending patterns to dataset trends

### AI-Powered Recommendations
- Analyzes category-wise spending
- Identifies high-spending areas
- Suggests realistic cost-cutting measures
- Projects potential savings

### Data-Driven Insights
- Dataset includes 1000+ transactions across multiple categories
- Average spending patterns by category
- Income vs. expense ratios
- Historical date ranges for contextual analysis

## Troubleshooting

**Backend won't start:**
- Ensure Node.js is installed
- Check that port 5000 is not in use
- Verify `.env` file exists with correct API keys

**Frontend won't connect:**
- Ensure backend is running on port 5000
- Check browser console for CORS errors
- Verify API endpoint in browser DevTools Network tab

**No results from API:**
- Check backend logs for errors
- Verify OpenAI API key is valid
- Check internet connection

## Future Enhancements

- [ ] Historical tracking of budget recommendations
- [ ] Multi-user accounts with authentication
- [ ] Budget comparison with demographics
- [ ] Automated expense import from bank APIs
- [ ] File-based expense upload
- [ ] Export reports as PDF
- [ ] Monthly budget alerts
