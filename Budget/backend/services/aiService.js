import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Add timeout configuration for faster failure-over
const REQUEST_TIMEOUT = 20000; // 20 second timeout (APIs are slow)
const BACKUP_DELAY = 200; // Backup starts after 200ms if primary not responding

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL
  // Remove timeout - let OpenAI SDK handle it naturally
});

// Initialize backup client for parallel processing
const backupClient = process.env.OPENAI_API_KEY_BACKUP ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY_BACKUP,
  baseURL: process.env.OPENAI_BASE_URL
  // Remove timeout - let OpenAI SDK handle it naturally
}) : null;

const MODEL = process.env.MODEL_NAME;
const ENABLE_PARALLEL = process.env.ENABLE_PARALLEL_PROCESSING === 'true' && backupClient;

console.log('⚡ Performance Mode: Request Timeout =', REQUEST_TIMEOUT, 'ms | Backup Delay =', BACKUP_DELAY, 'ms');
console.log('🚀 Parallel Processing:', ENABLE_PARALLEL ? 'ENABLED (dual keys)' : 'DISABLED');
console.log('📍 Primary API Key:', process.env.OPENAI_API_KEY ? '✅ Configured' : '❌ Missing');
console.log('📍 Backup API Key:', process.env.OPENAI_API_KEY_BACKUP ? '✅ Configured' : '⚠️ Not configured');
console.log('📍 Base URL:', process.env.OPENAI_BASE_URL);
console.log('📍 Model:', MODEL);

// ===== REQUEST TIMEOUT WRAPPER =====
// Wraps timeout around API calls for aggressive fail-over
function withTimeout(promise, timeoutMs, name = 'Call') {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${name} timeout after ${timeoutMs}ms`)), timeoutMs)
    )
  ]);
}

// ===== FALLBACK RESPONSE GENERATORS (when APIs fail) =====
// Generates realistic responses without API calls

function generateFallbackFinancialAnswer(question, financialContext) {
  const q = question.toLowerCase();
  
  // Common question patterns and responses
  if (q.includes('save') || q.includes('savings')) {
    return `Try cutting expenses by 10-15% in discretionary categories. Track your progress month-to-month to stay motivated.`;
  }
  if (q.includes('reduce') || q.includes('cut') || q.includes('expense')) {
    return `Review your top 3 expense categories first - they likely account for 60-70% of spending. Start with the largest category.`;
  }
  if (q.includes('afford') || q.includes('can i')) {
    return `Calculate your remaining balance after essential expenses, then see if your goal fits within that amount comfortably.`;
  }
  if (q.includes('budget') || q.includes('plan')) {
    return `Use the 50/30/20 rule: 50% for needs, 30% for wants, 20% for savings. Adjust based on your income and goals.`;
  }
  if (q.includes('biggest') || q.includes('highest') || q.includes('largest')) {
    return `Your largest expense category is usually your primary opportunity for savings. Focus optimization efforts there first.`;
  }
  if (q.includes('income') || q.includes('earn')) {
    return `Allocate income strategically: cover essentials first, set aside savings, then budget for discretionary spending.`;
  }
  
  // Default fallback
  return `Review your monthly expenses systematically. Prioritize needs over wants, and set a realistic savings target based on your income.`;
}

function generateFallbackAnalysis(monthlyIncome, totalExpenses, savingsGoal) {
  const remaining = monthlyIncome ? monthlyIncome - totalExpenses : null;
  const savingsRate = remaining && monthlyIncome ? Math.round((remaining / monthlyIncome) * 100) : null;
  
  if (!monthlyIncome) {
    return `Your total monthly expenses are ₹${totalExpenses}. Having a budget is important to track spending patterns. Set an income goal and savings target.`;
  }
  
  if (remaining <= 0) {
    return `Your expenses exceed your income by ₹${Math.abs(remaining)}. Reduce discretionary spending immediately to avoid debt. Focus on needs vs wants.`;
  }
  
  if (savingsGoal && remaining < savingsGoal) {
    return `Current savings capacity is ₹${remaining}/month but your goal is ₹${savingsGoal}. Either reduce expenses or increase income by ₹${savingsGoal - remaining}.`;
  }
  
  return `You have ₹${remaining} available after expenses (${savingsRate}% savings rate). This is a healthy position - maintain current spending habits or reduce further to accelerate goal achievement.`;
}

// ===== PARALLEL PROCESSING WITH TIMEOUTS =====
async function raceAPICalls(primaryCall, backupCall, callName = 'API Call') {
  if (!ENABLE_PARALLEL) {
    // If parallel disabled, use only primary with timeout
    try {
      return await withTimeout(primaryCall(), REQUEST_TIMEOUT, callName);
    } catch (err) {
      console.error(`❌ ${callName} failed:`, err.message);
      throw err;
    }
  }

  // Create promises for both - backup starts with delay
  const primaryPromise = withTimeout(primaryCall(), REQUEST_TIMEOUT, 'PRIMARY')
    .then(result => ({ success: true, result, source: 'primary' }))
    .catch(err => ({ success: false, error: err, source: 'primary' }));

  // Backup starts after BACKUP_DELAY and runs independently
  const backupPromise = new Promise((resolve) => {
    setTimeout(async () => {
      try {
        const result = await withTimeout(backupCall(), REQUEST_TIMEOUT, 'BACKUP');
        resolve({ success: true, result, source: 'backup' });
      } catch (err) {
        resolve({ success: false, error: err, source: 'backup' });
      }
    }, BACKUP_DELAY);
  });

  // Use allSettled to get both results, then pick the first successful one
  const [primaryResult, backupResult] = await Promise.allSettled([
    primaryPromise,
    backupPromise
  ]);

  // Check primary first
  if (primaryResult.status === 'fulfilled' && primaryResult.value.success) {
    console.log(`✅ ${callName} via PRIMARY (⚡ FAST after ${REQUEST_TIMEOUT}ms window)`);
    return primaryResult.value.result;
  }

  // Check backup second
  if (backupResult.status === 'fulfilled' && backupResult.value.success) {
    console.log(`✅ ${callName} via BACKUP (🔄 FALLBACK after ${BACKUP_DELAY + REQUEST_TIMEOUT}ms)`);
    return backupResult.value.result;
  }

  // Both failed - throw the primary error (usually more relevant)
  const primaryError = primaryResult.value?.error || new Error(`${callName} failed on primary`);
  console.error(`❌ ${callName} failed on both APIs:`, primaryError.message);
  throw primaryError;
}

// Promise.allSettled wrapper for robust parallel execution
async function executeParallel(primaryCall, backupCall, callName = 'API Call') {
  if (!ENABLE_PARALLEL) {
    try {
      return await withTimeout(primaryCall(), REQUEST_TIMEOUT, callName);
    } catch (err) {
      console.error(`❌ ${callName} failed:`, err.message);
      throw err;
    }
  }

  // Create promises for both - backup starts with delay
  const primaryPromise = withTimeout(primaryCall(), REQUEST_TIMEOUT, 'PRIMARY')
    .then(result => ({ success: true, result, source: 'primary' }))
    .catch(err => ({ success: false, error: err, source: 'primary' }));

  // Backup starts after BACKUP_DELAY
  const backupPromise = new Promise((resolve) => {
    setTimeout(async () => {
      try {
        const result = await withTimeout(backupCall(), REQUEST_TIMEOUT, 'BACKUP');
        resolve({ success: true, result, source: 'backup' });
      } catch (err) {
        resolve({ success: false, error: err, source: 'backup' });
      }
    }, BACKUP_DELAY);
  });

  const [primaryResult, backupResult] = await Promise.allSettled([
    primaryPromise,
    backupPromise
  ]);

  // Check primary first
  if (primaryResult.status === 'fulfilled' && primaryResult.value.success) {
    console.log(`✅ ${callName} via PRIMARY (⚡ FAST)`);
    return primaryResult.value.result;
  }

  // Check backup second
  if (backupResult.status === 'fulfilled' && backupResult.value.success) {
    console.log(`✅ ${callName} via BACKUP (🔄 FALLBACK)`);
    return backupResult.value.result;
  }

  const primaryError = primaryResult.value?.error || new Error(`${callName} failed`);
  console.error(`❌ ${callName} failed on both APIs`);
  throw primaryError;
}

export async function analyzeFinances(monthlyIncome, expenses, savingsGoal, category) {
  try {
    // Format expenses for the prompt
    const expenseSummary = expenses
      .map(exp => `- ${exp.category}: ₹${exp.amount}`)
      .join('\n');

    const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
    
    // Handle cases where monthlyIncome might be null
    let incomeSection = '';
    let remainingBalanceSection = '';
    
    if (monthlyIncome && monthlyIncome > 0) {
      const remainingBalance = monthlyIncome - totalExpenses;
      incomeSection = `Monthly Income: ₹${monthlyIncome}
Total Monthly Expenses: ₹${totalExpenses}
Remaining Balance: ₹${remainingBalance}`;
      remainingBalanceSection = `\n* Monthly savings estimate: Based on data provided (₹${remainingBalance} if no additional income/expenses)
* Yearly savings estimate: ₹${remainingBalance * 12}`;
    } else {
      incomeSection = `Total Monthly Expenses: ₹${totalExpenses}
Monthly Income: Not provided`;
      remainingBalanceSection = `\n* Monthly savings estimate: Unable to calculate without income information
* Yearly savings estimate: Unable to calculate without income information`;
    }

    const prompt = `Income: ₹${monthlyIncome || 0} | Expenses: ₹${totalExpenses} | Goal: ₹${savingsGoal || 0}

${expenseSummary.replace(/\$/g, '₹')}

Output 2 sentences: One insight + One action. End each with period.`;

    const apiParams = {
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 150  // Reduced for speed
    };

    let response;
    let retryCount = 0;
    const MAX_RETRIES = 1;
    let apiSuccess = false;

    while (retryCount <= MAX_RETRIES) {
      try {
        console.log(`📊 Attempting analyzeFinances (attempt ${retryCount + 1}/${MAX_RETRIES + 1})...`);
        if (ENABLE_PARALLEL) {
          response = await raceAPICalls(
            () => client.chat.completions.create(apiParams),
            () => backupClient.chat.completions.create(apiParams),
            'analyzeFinances'
          );
        } else {
          response = await client.chat.completions.create(apiParams);
        }
        apiSuccess = true;
        break; // Success - exit retry loop
      } catch (err) {
        retryCount++;
        console.warn(`⚠️  analyzeFinances attempt ${retryCount} failed:`, err.message);
        
        if (retryCount > MAX_RETRIES) {
          console.error(`❌ analyzeFinances failed after ${MAX_RETRIES + 1} attempts - using fallback`);
          // Use fallback response instead of throwing
          const fallbackAnalysis = generateFallbackAnalysis(monthlyIncome, totalExpenses, savingsGoal);
          const expensesByCategory = expenses.map(exp => ({
            category: exp.category,
            amount: parseFloat(exp.amount),
            name: exp.category
          }));
          
          return {
            analysis: fallbackAnalysis,
            financialSnapshot: {
              monthlyIncome: monthlyIncome || 'Not provided',
              totalExpenses,
              remainingBalance: monthlyIncome ? monthlyIncome - totalExpenses : 'Not calculated',
              savingsGoal: savingsGoal || 'Not set',
              expenseCount: expenses.length,
              expensesByCategory: expensesByCategory,
              usingFallback: true,
              fallbackReason: err.message
            }
          };
        }
        // Wait 500ms before retry
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }

    if (!apiSuccess) {
      throw new Error('Failed to get API response');
    }

    let analysisContent = response.choices[0].message.content.trim();
    
    // Log response details
    console.log('📊 LLM Analysis:', {
      length: analysisContent?.length,
      tokens: response.usage?.completion_tokens,
      endsWithPeriod: analysisContent?.endsWith('.')
    });
    
    // STRICT VALIDATION: Reject incomplete responses
    if (!analysisContent || analysisContent.length < 30) {
      console.error('❌ Response too short:', analysisContent);
      throw new Error('LLM response too short. Please try again.');
    }
    
    // Reject if ends with comma (indicates incomplete sentence)
    if (analysisContent.endsWith(',')) {
      console.error('❌ Response ends with comma (incomplete):', analysisContent.substring(analysisContent.length - 50));
      throw new Error('LLM response incomplete (ends with comma). Retrying...');
    }
    
    // Ensure sentences end with periods
    const lines = analysisContent.split('\n').filter(l => l.trim());
    const completedLines = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.endsWith('.')) {
        return trimmed + '.';
      }
      return trimmed;
    }).join('\n');
    
    analysisContent = completedLines;
    
    console.log('✅ Final response:', analysisContent);

    // Format expenses by category for the pie chart
    const expensesByCategory = expenses.map(exp => ({
      category: exp.category,
      amount: parseFloat(exp.amount),
      name: exp.category
    }));

    return {
      analysis: analysisContent,
      financialSnapshot: {
        monthlyIncome: monthlyIncome || 'Not provided',
        totalExpenses,
        remainingBalance: monthlyIncome ? monthlyIncome - totalExpenses : 'Not calculated',
        savingsGoal: savingsGoal || 'Not set',
        expenseCount: expenses.length,
        expensesByCategory: expensesByCategory
      }
    };
  } catch (error) {
    console.error('❌ OpenAI API Error:', {
      message: error.message,
      status: error.status,
      type: error.type
    });
    throw new Error(`Failed to analyze finances: ${error.message}`);
  }
}

export async function generateQuickTip() {
  try {
    const apiParams = {
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: 'One money-saving tip in 1 sentence. Indian context.'
        }
      ],
      temperature: 0.5,
      max_tokens: 50  // Ultra-short for quick tips
    };

    let response;
    try {
      if (ENABLE_PARALLEL) {
        response = await raceAPICalls(
          () => client.chat.completions.create(apiParams),
          () => backupClient.chat.completions.create(apiParams),
          'generateQuickTip'
        );
      } else {
        response = await client.chat.completions.create(apiParams);
      }
      return response.choices[0].message.content;
    } catch (apiError) {
      console.warn('⚠️ generateQuickTip API failed, using fallback');
      // Fallback tips
      const tips = [
        'Set up automatic savings transfers every payday to enforce discipline.',
        'Cut coffee shop visits and make coffee at home - saves ₹50-100 daily.',
        'Track every expense for one month to identify spending leaks.',
        'Use the 50/30/20 budget rule for sustainable financial health.',
        'Cancel unused subscriptions - review annually to prevent waste.'
      ];
      return tips[Math.floor(Math.random() * tips.length)];
    }
  } catch (error) {
    console.error('❌ Tip Generation Error:', error.message);
    return 'Set a monthly budget and review it every week to stay on track.'; // Ultimate fallback
  }
}

export async function answerFinancialQuestion(question, financialData) {
  try {
    const { monthlyIncome, expenses, savingsGoal } = financialData || {};

    // Build concise financial context for faster response
    let financialContext = '';
    let totalExpenses = 0;

    // Only include essential data to keep prompt short
    if (monthlyIncome && monthlyIncome > 0) {
      financialContext += `Income: ₹${monthlyIncome} | `;
    }

    if (expenses && Array.isArray(expenses) && expenses.length > 0) {
      totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
      financialContext += `Expenses: ₹${totalExpenses} | `;
      
      // Find highest expense category for context
      let expensesByCategory = {};
      expenses.forEach(exp => {
        expensesByCategory[exp.category] = (expensesByCategory[exp.category] || 0) + parseFloat(exp.amount || 0);
      });
      const highestCategory = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1])[0];
      if (highestCategory) {
        financialContext += `Highest: ${highestCategory[0]} (₹${highestCategory[1]}) | `;
      }
    }

    if (monthlyIncome && monthlyIncome > 0 && totalExpenses > 0) {
      const remainingBalance = monthlyIncome - totalExpenses;
      financialContext += `Remaining: ₹${remainingBalance} | `;
    }

    if (savingsGoal && savingsGoal > 0) {
      financialContext += `Goal: ₹${savingsGoal}`;
    }

    // Ultra-concise system prompt for MAXIMUM speed (answerFinancialQuestion)
    const systemPrompt = `Financial advisor. Answer 1 sentence only. Use ₹. Be specific.`;

    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: question
      }
    ];

    // Use parallel processing if enabled
    const apiParams = {
      model: MODEL,
      messages: messages,
      temperature: 0.3,
      max_tokens: 400  // Aggressive limit for speed
    };

    let answer;
    try {
      let response;
      if (ENABLE_PARALLEL) {
        // Race between primary and backup API keys
        response = await raceAPICalls(
          () => client.chat.completions.create(apiParams),
          () => backupClient.chat.completions.create(apiParams),
          'answerFinancialQuestion'
        );
      } else {
        // Use primary key only
        response = await client.chat.completions.create(apiParams);
      }

      answer = response.choices[0].message.content.trim();
      
      // Ensure response ends with proper punctuation
      if (!answer.match(/[.!?]$/)) {
        answer += '.';
      }

      const responseTime = response.usage?.prompt_tokens ? `${response.usage.prompt_tokens + response.usage.completion_tokens} tokens` : 'N/A';
      console.log('⚡ Chat Answer:', { speed: '🚀 FAST', length: answer.length, tokens: responseTime });
    } catch (apiError) {
      console.warn('⚠️ API failed, using fallback for question:', question.substring(0, 50));
      // Generate fallback response
      const financialContext = `Income: ₹${monthlyIncome || 0} | Expenses: ₹${totalExpenses || 0}`;
      answer = generateFallbackFinancialAnswer(question, financialContext);
      console.log('🔄 Using fallback response:', answer);
    }

    return answer;
  } catch (error) {
    console.error('❌ Chat Error:', error.message);
    throw new Error(`Failed to answer question: ${error.message}`);
  }
}

// Helper function to ensure response ends with proper punctuation
function ensureCompleteSentence(text) {
  if (!text || text.trim().length === 0) {
    return text;
  }
  
  const trimmed = text.trim();
  // Check if ends with sentence-ending punctuation
  if (trimmed.match(/[.!?]$/)) {
    return trimmed;
  }
  
  // If it ends with a comma, replace with period
  if (trimmed.endsWith(',')) {
    return trimmed.slice(0, -1) + '.';
  }
  
  // Otherwise add a period
  return trimmed + '.';
}

// Streaming version for real-time responses with parallel processing
export async function* answerFinancialQuestionStream(question, financialData) {
  try {
    const { monthlyIncome, expenses, savingsGoal } = financialData || {};

    // Build concise financial context for faster response
    let financialContext = '';
    let totalExpenses = 0;

    // Only include essential data to keep prompt short
    if (monthlyIncome && monthlyIncome > 0) {
      financialContext += `Income: ₹${monthlyIncome} | `;
    }

    if (expenses && Array.isArray(expenses) && expenses.length > 0) {
      totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
      financialContext += `Expenses: ₹${totalExpenses} | `;
      
      // Find highest expense category for context
      let expensesByCategory = {};
      expenses.forEach(exp => {
        expensesByCategory[exp.category] = (expensesByCategory[exp.category] || 0) + parseFloat(exp.amount || 0);
      });
      const highestCategory = Object.entries(expensesByCategory).sort((a, b) => b[1] - a[1])[0];
      if (highestCategory) {
        financialContext += `Highest: ${highestCategory[0]} (₹${highestCategory[1]}) | `;
      }
    }

    if (monthlyIncome && monthlyIncome > 0 && totalExpenses > 0) {
      const remainingBalance = monthlyIncome - totalExpenses;
      financialContext += `Remaining: ₹${remainingBalance} | `;
    }

    if (savingsGoal && savingsGoal > 0) {
      financialContext += `Goal: ₹${savingsGoal}`;
    }

    // Ultra-concise system prompt for MAXIMUM speed (streaming)
    const systemPrompt = `Financial advisor. Answer 1 sentence only. Use ₹. Be specific.`;

    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: question
      }
    ];

    const apiParams = {
      model: MODEL,
      messages: messages,
      temperature: 0.3,
      max_tokens: 400,
      stream: true
    };

    try {
      let stream;
      if (ENABLE_PARALLEL) {
        // Start primary stream immediately
        stream = await client.chat.completions.create(apiParams);
      } else {
        stream = await client.chat.completions.create(apiParams);
      }

      let fullResponse = '';
      for await (const chunk of stream) {
        if (chunk.choices[0].delta.content) {
          const content = chunk.choices[0].delta.content;
          fullResponse += content;
          yield content;
        }
      }
      
      // After streaming completes, ensure the response ends properly
      const completedResponse = ensureCompleteSentence(fullResponse);
      
      // If we added punctuation, yield it
      if (completedResponse.length > fullResponse.length) {
        const added = completedResponse.slice(fullResponse.length);
        yield added;
      }

      console.log('⚡ Chat Stream Complete:', { responseLength: fullResponse.length });
    } catch (streamError) {
      console.warn('⚠️ Streaming failed, using fallback:', streamError.message);
      // Generate and yield fallback response
      const fallback = generateFallbackFinancialAnswer(question, financialContext);
      yield fallback;
    }
  } catch (error) {
    console.error('❌ Chat Streaming Error:', error.message);
    throw new Error(`Failed to stream answer: ${error.message}`);
  }
}

// ===== LOCAL FEATURES (NO API CALLS - INSTANT RESULTS) =====

/**
 * Categorize expense based on description keywords
 * NO API CALLS - Runs instantly on user's device
 */
export function categorizeExpenseLocal(description, amount = 0) {
  const text = description.toLowerCase().trim();
  
  const categoryKeywords = {
    'Food & Dining': ['restaurant', 'cafe', 'coffee', 'food', 'grocery', 'pizza', 'burger', 'dine', 'lunch', 'dinner', 'snack', 'bakery', 'sweets', 'dessert', 'biryani', 'chai', 'tea', 'breakfast'],
    'Transport': ['auto', 'taxi', 'uber', 'ola', 'metro', 'bus', 'train', 'fuel', 'petrol', 'diesel', 'cab', 'transport', 'travel', 'commute', 'parking', 'truck', 'bike', 'ride'],
    'Entertainment': ['movie', 'cinema', 'gaming', 'concert', 'show', 'netflix', 'spotify', 'youtube', 'game', 'book', 'hobby', 'sports', 'streaming', 'entertainment'],
    'Utilities & Bills': ['electricity', 'water', 'wifi', 'phone', 'internet', 'bill', 'utility', 'isp', 'mobile', 'broadband', 'power', 'gas'],
    'Rent & Housing': ['rent', 'landlord', 'apartment', 'flat', 'housing', 'maintenance', 'repair', 'home', 'house', 'property'],
    'Healthcare': ['doctor', 'hospital', 'medicine', 'pharmacy', 'health', 'clinic', 'dental', 'health checkup', 'medical', 'drug', 'tablet', 'capsule'],
    'Shopping & Clothes': ['shop', 'mall', 'store', 'amazon', 'flipkart', 'clothes', 'purchase', 'shirt', 'pants', 'dress', 'shoes', 'jacket', 'cloth', 'apparel', 'shopping'],
    'Education': ['school', 'college', 'course', 'class', 'tuition', 'book', 'education', 'fees', 'learning', 'study'],
    'Insurance': ['insurance', 'premium', 'policy', 'coverage', 'claim'],
    'Subscriptions': ['subscription', 'membership', 'premium', 'annual', 'monthly', 'plan', 'subscribe']
  };

  // Find matching category
  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      return category;
    }
  }
  
  return 'Other';
}

/**
 * Detect unusual spending patterns
 * Alerts users when spending spikes
 */
export function detectUnusualSpending(expenses, currentMonth) {
  if (!expenses || !Array.isArray(expenses)) return null;

  // Calculate average spending from all expenses
  const categoryTotals = {};
  
  expenses.forEach(exp => {
    const category = exp.category || exp.name || 'Other';
    if (!categoryTotals[category]) {
      categoryTotals[category] = [];
    }
    categoryTotals[category].push(parseFloat(exp.amount || 0));
  });

  // Calculate averages and current month totals
  const alerts = [];
  
  Object.entries(categoryTotals).forEach(([category, amounts]) => {
    const average = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const currentTotal = currentMonth[category] ? parseFloat(currentMonth[category]) : 0;
    
    // Alert if 30% higher than average
    if (currentTotal > average * 1.3) {
      const percentage = Math.round(((currentTotal - average) / average) * 100);
      alerts.push({
        category: category,
        alert: `⚠️ ${category} spending is ${percentage}% higher than usual!`,
        average: Math.round(average),
        current: Math.round(currentTotal),
        severity: currentTotal > average * 1.5 ? 'high' : 'medium'
      });
    }
  });

  return alerts.length > 0 ? alerts : null;
}

/**
 * Calculate budget health score (0-10)
 * Based on spending ratios and savings rate
 */
export function calculateBudgetHealthScore(monthlyIncome, expenses, savingsGoal = 0) {
  if (!monthlyIncome || monthlyIncome <= 0) return 0;

  let score = 5; // Base score
  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  
  // Calculate ratios
  const spendingRatio = (totalExpenses / monthlyIncome) * 100;
  const savingsRate = ((monthlyIncome - totalExpenses) / monthlyIncome) * 100;

  // Spending ratio: ideal < 80%
  if (spendingRatio < 70) {
    score += 2; // Excellent
  } else if (spendingRatio < 80) {
    score += 1; // Good
  } else if (spendingRatio > 95) {
    score -= 2; // Poor
  }

  // Savings rate: ideal > 20%
  if (savingsRate >= 30) {
    score += 2; // Excellent saver
  } else if (savingsRate >= 20) {
    score += 1; // Good saver
  } else if (savingsRate < 5) {
    score -= 1; // Not saving
  }

  // Savings goal achievement
  if (savingsGoal > 0) {
    const remainingBalance = monthlyIncome - totalExpenses;
    if (remainingBalance >= savingsGoal) {
      score += 1; // Goal achievable
    }
  }

  // Cap score between 1-10
  return Math.min(10, Math.max(1, Math.round(score)));
}

/**
 * Generate savings recommendations based on spending
 */
export function generateSavingsRecommendation(monthlyIncome, expenses) {
  if (!monthlyIncome || monthlyIncome <= 0) return null;

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  const remainingBalance = monthlyIncome - totalExpenses;

  // Analyze by category to find savings opportunities
  const categoryTotals = {};
  expenses.forEach(exp => {
    const category = exp.category || exp.name || 'Other';
    categoryTotals[category] = (categoryTotals[category] || 0) + parseFloat(exp.amount || 0);
  });

  const recommendations = {
    current_savings: Math.round(remainingBalance),
    realistic_savings: Math.round(remainingBalance * 0.6), // 60% of remaining is realistic
    aggressive_savings: Math.round(remainingBalance * 0.8), // 80% is aggressive
    savings_rate: Math.round((remainingBalance / monthlyIncome) * 100),
    suggestions: []
  };

  // Find high spending categories
  const sortedCategories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  sortedCategories.forEach(([category, amount]) => {
    const percentage = (amount / monthlyIncome) * 100;
    
    if (percentage > 25) {
      recommendations.suggestions.push({
        category: category,
        amount: Math.round(amount),
        percentage: Math.round(percentage),
        advice: `Reduce ${category} by 10-15% to save ₹${Math.round(amount * 0.12)}/month`
      });
    }
  });

  return recommendations;
}

/**
 * Analyze spending behavior patterns
 */
export function analyzeSpendingBehavior(expenses, monthlyIncome) {
  if (!expenses || expenses.length === 0) return null;

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  const categoryCount = new Set(expenses.map(e => e.category || e.name || 'Other')).size;

  // Classify spending type
  let spendingType = 'Balanced';
  const spendingRatio = (totalExpenses / monthlyIncome) * 100;
  
  if (spendingRatio > 90) {
    spendingType = 'High Spender';
  } else if (spendingRatio < 60) {
    spendingType = 'Conservative Spender';
  }

  // Calculate diversity
  let diversityScore = 'Low';
  if (categoryCount > 5) {
    diversityScore = 'High';
  } else if (categoryCount > 3) {
    diversityScore = 'Medium';
  }

  // Consistency check
  const consistencyScore = Math.round((expenses.length / 30) * 100); // Monthly average

  const analysis = {
    spending_type: spendingType,
    spending_ratio: Math.round(spendingRatio),
    category_diversity: diversityScore,
    expense_count: expenses.length,
    average_expense: Math.round(totalExpenses / expenses.length),
    behavior_insights: []
  };

  // Generate insights
  if (spendingType === 'High Spender') {
    analysis.behavior_insights.push('You have high spending. Consider tracking expenses more carefully.');
  } else if (spendingType === 'Conservative Spender') {
    analysis.behavior_insights.push('Great job! You maintain conservative spending.');
  }

  if (diversityScore === 'High') {
    analysis.behavior_insights.push('Your expenses span multiple categories - well diversified.');
  }

  const largestCategory = Object.entries(
    expenses.reduce((acc, exp) => {
      const cat = exp.category || exp.name || 'Other';
      acc[cat] = (acc[cat] || 0) + parseFloat(exp.amount || 0);
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1])[0];

  if (largestCategory) {
    const percentage = (largestCategory[1] / totalExpenses) * 100;
    analysis.behavior_insights.push(
      `${largestCategory[0]} is your biggest expense at ${Math.round(percentage)}% of total spending.`
    );
  }

  return analysis;
}

/**
 * Quick expense insights summary
 */
export function getQuickExpenseInsight(expenses, monthlyIncome) {
  if (!expenses || expenses.length === 0) return 'No expenses recorded yet.';

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);
  const spendingRatio = (totalExpenses / monthlyIncome) * 100;
  const remaining = monthlyIncome - totalExpenses;

  if (spendingRatio > 90) {
    return `⚠️ You're spending ₹${Math.round(totalExpenses)}/month (${Math.round(spendingRatio)}% of income). Only ₹${Math.round(remaining)}/month left.`;
  } else if (spendingRatio > 75) {
    return `You're spending ₹${Math.round(totalExpenses)}/month (${Math.round(spendingRatio)}% of income). Good control, ₹${Math.round(remaining)}/month remaining.`;
  } else {
    return `✅ Great spending control! Only ${Math.round(spendingRatio)}% of income used. You can save ₹${Math.round(remaining)}/month.`;
  }
}
