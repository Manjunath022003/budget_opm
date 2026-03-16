/**
 * Recurring Expense Detection Service
 * Analyzes expenses to identify recurring/regular payments
 * Helps users identify subscriptions, bills, and fixed costs
 */

export function detectRecurringExpenses(expenses, monthlyIncome = null) {
  try {
    if (!expenses || !Array.isArray(expenses) || expenses.length === 0) {
      return {
        recurringExpenses: [],
        totalRecurringMonthly: 0,
        totalRecurringAnnual: 0,
        potentialSavings: [],
        insights: []
      };
    }

    // Analyze expenses for patterns
    const recurringExpenses = analyzeExpensePatterns(expenses);
    
    // Calculate totals
    const totalRecurringMonthly = recurringExpenses.reduce(
      (sum, exp) => sum + exp.estimatedMonthlyAmount,
      0
    );
    
    const totalRecurringAnnual = totalRecurringMonthly * 12;

    // Generate savings opportunities
    const potentialSavings = generateSavingsOpportunities(
      recurringExpenses,
      monthlyIncome
    );

    // Generate insights
    const insights = generateInsights(recurringExpenses, monthlyIncome);

    return {
      recurringExpenses: recurringExpenses.sort(
        (a, b) => b.estimatedMonthlyAmount - a.estimatedMonthlyAmount
      ),
      totalRecurringMonthly,
      totalRecurringAnnual,
      potentialSavings,
      insights
    };
  } catch (error) {
    console.error('Recurring expense detection failed:', error);
    throw new Error(`Failed to detect recurring expenses: ${error.message}`);
  }
}

function analyzeExpensePatterns(expenses) {
  const recurringExpenses = [];

  // Categories that are typically recurring/fixed
  const typicallyRecurringCategories = {
    'Rent': { frequency: 'monthly', confidence: 0.95, type: 'fixed' },
    'Utilities': { frequency: 'monthly', confidence: 0.90, type: 'fixed' },
    'Mobile & Internet': { frequency: 'monthly', confidence: 0.95, type: 'fixed' },
    'Insurance': { frequency: 'monthly', confidence: 0.95, type: 'fixed' },
    'Health & Fitness': { frequency: 'monthly', confidence: 0.70, type: 'subscription' },
    'Entertainment': { frequency: 'monthly', confidence: 0.50, type: 'subscription' },
    'Subscriptions': { frequency: 'monthly', confidence: 0.95, type: 'subscription' }
  };

  // Group expenses by category
  const expensesByCategory = groupByCategory(expenses);

  // Analyze each category
  for (const [category, categoryExpenses] of Object.entries(
    expensesByCategory
  )) {
    const categoryInfo = typicallyRecurringCategories[category];

    if (categoryInfo) {
      // This is a typically recurring category
      const avgAmount = calculateAverage(categoryExpenses);
      const variance = calculateVariance(categoryExpenses, avgAmount);
      const consistency = calculateConsistency(variance, avgAmount);

      // High consistency = likely recurring
      if (consistency > 0.70) {
        recurringExpenses.push({
          category,
          estimatedMonthlyAmount: avgAmount,
          frequency: categoryInfo.frequency,
          type: categoryInfo.type,
          confidence: Math.min(categoryInfo.confidence * consistency, 0.99),
          totalAmount: categoryExpenses.reduce((sum, ex) => sum + ex.amount, 0),
          occurrences: categoryExpenses.length,
          hint: `This expense appears ${categoryExpenses.length}x with avg ₹${avgAmount.toLocaleString('en-IN')}`,
          variability: {
            min: Math.min(...categoryExpenses.map(e => e.amount)),
            max: Math.max(...categoryExpenses.map(e => e.amount)),
            variance: variance
          }
        });
      }
    } else {
      // Not a typical recurring category, but check if it has high consistency
      const avgAmount = calculateAverage(categoryExpenses);
      const variance = calculateVariance(categoryExpenses, avgAmount);
      const consistency = calculateConsistency(variance, avgAmount);

      // Very consistent spending in unusual category might indicate recurring
      if (consistency > 0.85 && categoryExpenses.length >= 2) {
        recurringExpenses.push({
          category,
          estimatedMonthlyAmount: avgAmount,
          frequency: 'monthly',
          type: 'other',
          confidence: consistency * 0.80, // Lower confidence for unexpected categories
          totalAmount: categoryExpenses.reduce((sum, ex) => sum + ex.amount, 0),
          occurrences: categoryExpenses.length,
          hint: `Unusual pattern: ${categoryExpenses.length}x entry at ₹${avgAmount.toLocaleString('en-IN')}`,
          variability: {
            min: Math.min(...categoryExpenses.map(e => e.amount)),
            max: Math.max(...categoryExpenses.map(e => e.amount)),
            variance: variance
          }
        });
      }
    }
  }

  return recurringExpenses;
}

function groupByCategory(expenses) {
  const grouped = {};
  for (const expense of expenses) {
    const category = expense.category || 'Other';
    if (!grouped[category]) {
      grouped[category] = [];
    }
    grouped[category].push(expense);
  }
  return grouped;
}

function calculateAverage(expenses) {
  if (expenses.length === 0) return 0;
  const sum = expenses.reduce((total, exp) => total + (exp.amount || 0), 0);
  return sum / expenses.length;
}

function calculateVariance(expenses, average) {
  if (expenses.length < 2) return 0;
  const squaredDiffs = expenses.map(
    (exp) => Math.pow((exp.amount || 0) - average, 2)
  );
  return (
    squaredDiffs.reduce((sum, diff) => sum + diff, 0) / expenses.length
  );
}

function calculateConsistency(variance, average) {
  if (average === 0) return 0;
  // Standard deviation as percentage of average
  const stdDev = Math.sqrt(variance);
  const cvPercent = (stdDev / average) * 100;

  // Convert to consistency score (0-1)
  // High consistency = low variation
  return Math.max(0, 1 - cvPercent / 100);
}

function generateSavingsOpportunities(recurringExpenses, monthlyIncome) {
  const opportunities = [];

  // Analyze each recurring expense for reduction potential
  for (const recurring of recurringExpenses) {
    let savingsAmount = 0;
    let savingsReason = '';
    let actionItem = '';

    if (recurring.type === 'subscription') {
      // Subscriptions often have alternatives or can be paused
      savingsAmount = recurring.estimatedMonthlyAmount * 0.3; // Assume 30% could be saved
      savingsReason = `Review unused subscriptions or switch to cheaper alternatives`;
      actionItem = `Cancel or downgrade "${recurring.category}" subscription`;
    } else if (
      recurring.type === 'fixed' &&
      recurring.category === 'Utilities'
    ) {
      // Utilities can often be reduced
      savingsAmount = recurring.estimatedMonthlyAmount * 0.15;
      savingsReason = `Reduce energy consumption and water usage`;
      actionItem = `Implement energy-saving measures`;
    } else if (
      recurring.type === 'fixed' &&
      recurring.category === 'Entertainment'
    ) {
      // Entertainment spending can be reduced
      savingsAmount = recurring.estimatedMonthlyAmount * 0.25;
      savingsReason = `Reduce dining out and entertainment expenses`;
      actionItem = `Plan budget-friendly activities`;
    }

    // Only add if meaningful savings (>₹100/month)
    if (savingsAmount > 100) {
      opportunities.push({
        category: recurring.category,
        potentialMonthlySavings: Math.round(savingsAmount),
        potentialAnnualSavings: Math.round(savingsAmount * 12),
        reason: savingsReason,
        actionItem: actionItem,
        currentAmount: recurring.estimatedMonthlyAmount,
        confidence: recurring.confidence
      });
    }
  }

  return opportunities.sort(
    (a, b) => b.potentialMonthlySavings - a.potentialMonthlySavings
  );
}

function generateInsights(recurringExpenses, monthlyIncome) {
  const insights = [];

  if (recurringExpenses.length === 0) {
    insights.push(
      'No recurring expenses detected. Consider tracking monthly bills for better insights.'
    );
    return insights;
  }

  const totalRecurringMonthly = recurringExpenses.reduce(
    (sum, exp) => sum + exp.estimatedMonthlyAmount,
    0
  );

  // Insight 1: Total recurring percentage
  if (monthlyIncome && monthlyIncome > 0) {
    const recurringPercentage = (totalRecurringMonthly / monthlyIncome) * 100;
    insights.push(
      `📌 Your recurring expenses are ₹${totalRecurringMonthly.toLocaleString('en-IN')}/month (${recurringPercentage.toFixed(1)}% of income)`
    );

    if (recurringPercentage > 60) {
      insights.push(
        '⚠️ Your fixed costs are high - consider renegotiating bills or finding alternatives'
      );
    }
  } else {
    insights.push(
      `📌 Your recurring expenses are estimated at ₹${totalRecurringMonthly.toLocaleString('en-IN')}/month`
    );
  }

  // Insight 2: Top recurring categories
  const topRecurring = recurringExpenses.slice(0, 3);
  const topCategories = topRecurring
    .map((r) => `${r.category} (₹${r.estimatedMonthlyAmount.toLocaleString('en-IN')})`)
    .join(', ');
  insights.push(`🎯 Top recurring expenses: ${topCategories}`);

  // Insight 3: Subscriptions alert
  const subscriptions = recurringExpenses.filter(
    (r) => r.type === 'subscription'
  );
  if (subscriptions.length > 0) {
    const subscriptionTotal = subscriptions.reduce(
      (sum, s) => sum + s.estimatedMonthlyAmount,
      0
    );
    insights.push(
      `📸 Subscriptions: You have ${subscriptions.length} active subscriptions costing ₹${subscriptionTotal.toLocaleString('en-IN')}/month. Review unused ones.`
    );
  }

  // Insight 4: High variability Alert
  const highVariability = recurringExpenses.filter(
    (r) => r.variability.variance > r.estimatedMonthlyAmount * 0.3
  );
  if (highVariability.length > 0) {
    insights.push(
      `⚡ Caution: ${highVariability.length} category(ies) have high spending variability. Consider setting category budgets.`
    );
  }

  return insights;
}

export function formatRecurringReport(detection) {
  let report = '# Recurring Expense Analysis\n\n';

  report += '## Summary\n';
  report += `- Total Recurring Monthly: ₹${detection.totalRecurringMonthly.toLocaleString('en-IN')}\n`;
  report += `- Total Recurring Annual: ₹${detection.totalRecurringAnnual.toLocaleString('en-IN')}\n`;
  report += `- Detected Patterns: ${detection.recurringExpenses.length}\n\n`;

  report += '## Detected Recurring Expenses\n';
  for (const recurring of detection.recurringExpenses) {
    report += `### ${recurring.category}\n`;
    report += `- Frequency: ${recurring.frequency}\n`;
    report += `- Estimated Amount: ₹${recurring.estimatedMonthlyAmount.toLocaleString('en-IN')}\n`;
    report += `- Confidence: ${(recurring.confidence * 100).toFixed(0)}%\n`;
    report += `- Type: ${recurring.type}\n\n`;
  }

  if (detection.potentialSavings.length > 0) {
    report += '## Potential Savings\n';
    for (const saving of detection.potentialSavings) {
      report += `- ${saving.category}: Save ₹${saving.potentialMonthlySavings.toLocaleString('en-IN')}/month\n`;
      report += `  Action: ${saving.actionItem}\n`;
    }
    report += '\n';
  }

  report += '## Insights\n';
  for (const insight of detection.insights) {
    report += `${insight}\n`;
  }

  return report;
}
