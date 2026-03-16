import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeFinances, generateQuickTip, answerFinancialQuestion, answerFinancialQuestionStream, categorizeExpenseLocal, detectUnusualSpending, calculateBudgetHealthScore, generateSavingsRecommendation, analyzeSpendingBehavior, getQuickExpenseInsight } from './services/aiService.js';
import { analyzeUserFinances, formatFinancialReport } from './services/financeAdvisorService.js';
import { detectRecurringExpenses, formatRecurringReport } from './services/recurringExpenseService.js';
import { compareBudgetWithBenchmarks, getCategoryBenchmark, getAllBenchmarks } from './services/benchmarkService.js';
import { calculateSavingsForecast, projectFutureSavings } from './services/savingsForecastService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5004;

// Middleware
app.use(cors());
app.use(express.json());

// ===== ROUTES =====

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

/**
 * Gemini 3.0 API-based financial analysis endpoint
 * Analyzes user finances based ONLY on their provided inputs
 * No dataset context, no historical comparisons, no external data
 * Income and savings goal are now OPTIONAL - works with just expenses
 */
app.post('/api/analyze', async (req, res) => {
  try {
    const { monthlyIncome, expenses, savingsGoal } = req.body;

    // Validate that at least expenses are provided
    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return res.status(400).json({ 
        error: 'expenses is required and must be an array with at least one category' 
      });
    }

    // Income and savings goal are optional now
    const validatedMonthlyIncome = monthlyIncome ? parseFloat(monthlyIncome) : null;
    const validatedSavingsGoal = savingsGoal ? parseFloat(savingsGoal) : null;

    // Analyze using AI API - uses ONLY current user financial input
    const result = await analyzeFinances(validatedMonthlyIncome, expenses, validatedSavingsGoal);

    res.json({
      success: true,
      analysis: result.analysis,
      financialSnapshot: result.financialSnapshot,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('🔴 Analysis error:', error.message);
    res.status(500).json({ 
      error: error.message || 'Failed to analyze finances. Please check your API key and try again.'
    });
  }
});

/**
 * Generate a quick financial tip using Gemini API
 * Based ONLY on general financial principles, not on any dataset
 */
app.get('/api/quick-tip', async (req, res) => {
  try {
    const tip = await generateQuickTip();
    res.json({
      success: true,
      tip,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Tip generation error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to generate financial tip' 
    });
  }
});

/**
 * India Personal Finance Advisor endpoint
 * Provides local financial analysis based ONLY on user input
 * No dataset, no historical comparisons
 */
app.post('/api/finance-advisor', (req, res) => {
  try {
    const { monthlyIncome, expenses, savingsGoal } = req.body;

    // Validate input
    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({ 
        error: 'Please provide a valid monthlyIncome (number > 0)' 
      });
    }

    if (!expenses || typeof expenses !== 'object' || Object.keys(expenses).length === 0) {
      return res.status(400).json({ 
        error: 'Please provide expenses as an object with categories and amounts' 
      });
    }

    if (!savingsGoal || typeof savingsGoal !== 'number' || savingsGoal <= 0) {
      return res.status(400).json({ 
        error: 'Please provide a valid savingsGoal (number > 0)' 
      });
    }

    // Analyze finances using the India finance advisor service
    // Uses ONLY user-provided financial information
    const analysis = analyzeUserFinances(monthlyIncome, expenses, savingsGoal);

    // Format the report
    const report = formatFinancialReport(analysis);

    res.json({
      success: true,
      analysis: analysis,
      report: report,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Finance advisor error:', error);
    res.status(500).json({ 
      error: error.message || 'An error occurred during financial analysis' 
    });
  }
});

// ===== ERROR HANDLING MIDDLEWARE =====

/**
 * Q&A Chat endpoint
 * Answers questions about user's finances based on their financial data
 * Works with partial financial data - income and expenses are optional
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { question, financialData } = req.body;

    // Validate input
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Question is required and must be a non-empty string' 
      });
    }

    // Financial data is optional - chat works even without it
    if (!financialData) {
      return res.status(400).json({ 
        error: 'Financial data is required' 
      });
    }

    // Get answer from AI
    const answer = await answerFinancialQuestion(question, financialData);

    res.json({
      success: true,
      question: question,
      answer: answer,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process your question' 
    });
  }
});

/**
 * Streaming Q&A Chat endpoint (Server-Sent Events)
 * Returns response chunks as they are generated for real-time feedback
 */
app.post('/api/chat-stream', async (req, res) => {
  try {
    const { question, financialData } = req.body;

    // Validate input
    if (!question || typeof question !== 'string' || question.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Question is required and must be a non-empty string' 
      });
    }

    // Financial data is optional - chat works even without it
    if (!financialData) {
      return res.status(400).json({ 
        error: 'Financial data is required' 
      });
    }

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    try {
      // Stream the answer chunks
      let totalChunks = '';
      let chunkCount = 0;
      
      for await (const chunk of answerFinancialQuestionStream(question, financialData)) {
        totalChunks += chunk;
        chunkCount++;
        // Send each chunk as a data event with explicit content wrapper
        res.write(`data: ${JSON.stringify({ content: chunk, chunkIndex: chunkCount })}\n\n`);
      }
      
      // Log response metrics
      console.log('📤 Streaming complete:', {
        totalLength: totalChunks.length,
        chunks: chunkCount,
        endsWithPunctuation: totalChunks.trim().match(/[.!?]$/) ? 'yes' : 'no',
        preview: totalChunks.substring(0, 100)
      });
      
      // Additional validation: ensure response ends with proper punctuation
      if (totalChunks && !totalChunks.trim().match(/[.!?]$/)) {
        const period = '.';
        res.write(`data: ${JSON.stringify({ content: period, isCompletion: true })}\n\n`);
      }
      
      // Send explicit completion signal
      res.write(`data: ${JSON.stringify({ done: true, totalLength: totalChunks.length })}\n\n`);
      res.end();
    } catch (streamError) {
      console.error('❌ Streaming error:', streamError.message);
      res.write(`data: ${JSON.stringify({ error: streamError.message })}\n\n`);
      res.end();
    }
  } catch (error) {
    console.error('❌ Chat stream setup error:', error.message);
    res.status(500).json({ 
      error: error.message || 'Failed to initiate streaming' 
    });
  }
});

/**
 * Recurring Expense Detection Endpoint
 * Analyzes expenses to identify recurring/fixed payments
 * Helps identify subscriptions, bills, and patterns for optimization
 */
app.post('/api/detect-recurring', (req, res) => {
  try {
    const { expenses, monthlyIncome } = req.body;

    // Validate expenses
    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return res.status(400).json({
        error: 'Expenses array is required and must not be empty'
      });
    }

    // Detect recurring patterns
    const detection = detectRecurringExpenses(expenses, monthlyIncome);

    // Format report
    const report = formatRecurringReport(detection);

    res.json({
      success: true,
      detection,
      report,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Recurring expense detection error:', error);
    res.status(500).json({
      error: error.message || 'Failed to detect recurring expenses'
    });
  }
});

// ===== LOCAL FEATURES (NO API CALLS - INSTANT RESULTS) =====

/**
 * Categorize expense by description (Instant - NO API)
 */
app.post('/api/categorize-expense', (req, res) => {
  try {
    const { description, amount } = req.body;

    if (!description || typeof description !== 'string') {
      return res.status(400).json({
        error: 'Description is required and must be a string'
      });
    }

    const category = categorizeExpenseLocal(description, amount);

    res.json({
      success: true,
      description: description,
      category: category,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Categorization error:', error);
    res.status(500).json({
      error: error.message || 'Failed to categorize expense'
    });
  }
});

/**
 * Detect unusual spending patterns (Instant - NO API)
 */
app.post('/api/spending-alerts', (req, res) => {
  try {
    const { expenses, currentMonth } = req.body;

    if (!expenses || !Array.isArray(expenses)) {
      return res.status(400).json({
        error: 'Expenses array is required'
      });
    }

    const alerts = detectUnusualSpending(expenses, currentMonth || {});

    res.json({
      success: true,
      alerts: alerts,
      hasAlerts: alerts && alerts.length > 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Alert detection error:', error);
    res.status(500).json({
      error: error.message || 'Failed to detect spending alerts'
    });
  }
});

/**
 * Calculate budget health score (Instant - NO API)
 */
app.post('/api/budget-health', (req, res) => {
  try {
    const { monthlyIncome, expenses, savingsGoal } = req.body;

    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income must be a positive number'
      });
    }

    if (!expenses || !Array.isArray(expenses)) {
      return res.status(400).json({
        error: 'Expenses array is required'
      });
    }

    const healthScore = calculateBudgetHealthScore(monthlyIncome, expenses, savingsGoal);

    res.json({
      success: true,
      healthScore: healthScore,
      status: healthScore >= 7 ? 'Excellent' : healthScore >= 5 ? 'Good' : 'Needs Improvement',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Health score error:', error);
    res.status(500).json({
      error: error.message || 'Failed to calculate budget health'
    });
  }
});

/**
 * Get savings recommendations (Instant - NO API)
 */
app.post('/api/savings-recommendation', (req, res) => {
  try {
    const { monthlyIncome, expenses } = req.body;

    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income must be a positive number'
      });
    }

    if (!expenses || !Array.isArray(expenses)) {
      return res.status(400).json({
        error: 'Expenses array is required'
      });
    }

    const recommendation = generateSavingsRecommendation(monthlyIncome, expenses);

    res.json({
      success: true,
      recommendation: recommendation,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Savings recommendation error:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate savings recommendation'
    });
  }
});

/**
 * Analyze spending behavior (Instant - NO API)
 */
app.post('/api/spending-behavior', (req, res) => {
  try {
    const { expenses, monthlyIncome } = req.body;

    if (!expenses || !Array.isArray(expenses)) {
      return res.status(400).json({
        error: 'Expenses array is required'
      });
    }

    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income must be a positive number'
      });
    }

    const analysis = analyzeSpendingBehavior(expenses, monthlyIncome);

    res.json({
      success: true,
      analysis: analysis,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Spending behavior error:', error);
    res.status(500).json({
      error: error.message || 'Failed to analyze spending behavior'
    });
  }
});

/**
 * Get quick expense insight (Instant - NO API)
 */
app.post('/api/quick-insight', (req, res) => {
  try {
    const { expenses, monthlyIncome } = req.body;

    if (!expenses || !Array.isArray(expenses)) {
      return res.status(400).json({
        error: 'Expenses array is required'
      });
    }

    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income must be a positive number'
      });
    }

    const insight = getQuickExpenseInsight(expenses, monthlyIncome);

    res.json({
      success: true,
      insight: insight,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Quick insight error:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate quick insight'
    });
  }
});

// ===== NEW FEATURES: BUDGET COMPARISON & SAVINGS FORECASTING =====

/**
 * Budget Comparison - Compare user spending with industry benchmarks
 * Shows where user is overspending/underspending
 * Provides actionable recommendations per category
 */
app.post('/api/budget-comparison', (req, res) => {
  try {
    const { expenses } = req.body;

    // Validate input
    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return res.status(400).json({
        error: 'Expenses array is required and must not be empty'
      });
    }

    // Get benchmark comparison
    const comparison = compareBudgetWithBenchmarks(expenses);

    res.json({
      success: true,
      comparison: comparison,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Budget comparison error:', error);
    res.status(500).json({
      error: error.message || 'Failed to compare budget with benchmarks'
    });
  }
});

/**
 * Savings Forecast - Calculate how long to reach savings goal
 * Provides optimization scenarios to accelerate goal achievement
 * Shows timeline milestones
 */
app.post('/api/savings-forecast', (req, res) => {
  try {
    const { monthlyIncome, expenses, savingsGoal } = req.body;

    // Validate input
    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income must be a positive number'
      });
    }

    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return res.status(400).json({
        error: 'Expenses array is required and must not be empty'
      });
    }

    if (!savingsGoal || typeof savingsGoal !== 'number' || savingsGoal <= 0) {
      return res.status(400).json({
        error: 'Savings goal must be a positive number'
      });
    }

    // Calculate forecast
    const forecast = calculateSavingsForecast(monthlyIncome, expenses, savingsGoal);

    res.json({
      success: true,
      forecast: forecast,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Savings forecast error:', error);
    res.status(500).json({
      error: error.message || 'Failed to calculate savings forecast'
    });
  }
});

/**
 * 12-Month Savings Projection - Project cumulative savings over time
 * Useful for visualizing long-term growth
 */
app.post('/api/savings-projection', (req, res) => {
  try {
    const { monthlyIncome, expenses, months = 12 } = req.body;

    // Validate input
    if (!monthlyIncome || typeof monthlyIncome !== 'number' || monthlyIncome <= 0) {
      return res.status(400).json({
        error: 'Monthly income must be a positive number'
      });
    }

    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return res.status(400).json({
        error: 'Expenses array is required and must not be empty'
      });
    }

    // Calculate projection
    const projection = projectFutureSavings(monthlyIncome, expenses, months);

    res.json({
      success: true,
      projection: projection,
      months: months,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Savings projection error:', error);
    res.status(500).json({
      error: error.message || 'Failed to calculate savings projection'
    });
  }
});

/**
 * Get all available benchmarks for reference
 */
app.get('/api/benchmarks', (req, res) => {
  try {
    const benchmarks = getAllBenchmarks();

    res.json({
      success: true,
      benchmarks: benchmarks,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Benchmarks fetch error:', error);
    res.status(500).json({
      error: error.message || 'Failed to retrieve benchmarks'
    });
  }
});

// ===== ERROR HANDLING MIDDLEWARE =====

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ===== SERVER START =====

app.listen(PORT, () => {
  console.log(`✓ Server is running on http://localhost:${PORT}`);
  console.log('✓ Using Gemini 3.0 API for financial analysis');
  console.log('✓ All financial analysis is based ONLY on user inputs');
  console.log('✓ No external datasets are used or sent to LLM models');
});