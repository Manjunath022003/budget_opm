# Budget Optimization Assistant - Quick Start Guide

## 🚀 Quick Start (3 Steps)

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies  
```bash
cd frontend
npm install
```

### Step 3: Run Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```
Expected output: `🚀 Server running on http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Expected output: `VITE v5.x.x ready in xx ms`

Then open: **http://localhost:3000** in your browser

---

## 📊 What the App Does

1. **You Input**: Monthly income, expenses by category, savings goal
2. **AI Learns**: First understands patterns in the historical dataset
3. **AI Analyzes**: Your specific financial situation
4. **You Get**: Personalized savings recommendations

---

## 💡 Example Usage

1. Enter Monthly Income: `$5000`
2. Add Expenses:
   - Food & Drink: `$500`
   - Rent: `$1500`
   - Entertainment: `$300`
   - Utilities: `$150`
   - Shopping: `$200`
3. Set Savings Goal: `$1000`
4. Click "Analyze My Budget"

The AI will provide recommendations like:
- Where you're overspending compared to historical trends
- Categories where you can safely cut costs
- Specific actionable steps to improve your budget
- Projected monthly/yearly savings

---

## 🔧 Tech Stack

- **Backend**: Node.js + Express + OpenAI SDK
- **Frontend**: React + Vite
- **API**: RESTful endpoints
- **Database**: CSV file (historical data)
- **AI**: Google Gemini 3 Pro (via OpenAI API)

---

## 📁 Project Structure

```
Budget/
├── backend/                    # Express API
│   ├── data/                   # Historical CSV data
│   ├── services/               # AI & Data processing
│   ├── server.js               # Main server file
│   └── .env                    # API keys
├── frontend/                   # React app
│   ├── src/
│   │   ├── components/         # React components
│   │   └── App.jsx             # Main app
│   └── vite.config.js
└── README.md                   # Full documentation
```

---

## 🔗 API Endpoints

- `POST /api/analyze` - Analyze finances and get recommendations
- `GET /api/health` - Check if server is running
- `GET /api/stats` - Get dataset statistics

---

## ❓ Troubleshooting

**Port already in use?**
- Backend: Change PORT in `.env`
- Frontend: Vite will auto-use next available port

**API errors?**
- Verify OpenAI API key in `backend/.env`
- Check internet connection
- Both servers must be running

**CORS errors?**
- Backend must be running on port 5000
- Frontend requests go to http://localhost:5000

---

## 🎯 Features

✅ AI analyzes your financial data  
✅ Learns from historical spending patterns  
✅ Provides category-wise optimization tips  
✅ Estimates savings potential  
✅ Beautiful, responsive UI  
✅ Real-time analysis  

---

Enjoy your Budget Optimization Assistant! 💰✨
