/**
 * Personal Finance Advisor Service for India
 * Analyzes user finances and provides structured recommendations
 */

export function analyzeUserFinances(monthlyIncome, expenses, savingsGoal) {
  try {
    // Calculate totals
    const totalExpenses = Object.values(expenses).reduce((sum, amount) => sum + amount, 0);
    const remainingBalance = monthlyIncome - totalExpenses;
    const savingsGap = savingsGoal - remainingBalance;

    // Calculate spending percentages
    const spendingPercentages = {};
    Object.entries(expenses).forEach(([category, amount]) => {
      spendingPercentages[category] = ((amount / monthlyIncome) * 100).toFixed(1);
    });

    // Identify high spending categories (>30% is high)
    const highSpendingCategories = Object.entries(spendingPercentages)
      .filter(([_, percentage]) => parseFloat(percentage) > 30)
      .map(([category, percentage]) => ({ category, percentage }));

    // Generate insights
    const insights = generateInsights(expenses, monthlyIncome, spendingPercentages, highSpendingCategories);

    // Generate optimization suggestions
    const optimizations = generateOptimizations(expenses, savingsGap);

    // Generate savings advice
    const savingsAdvice = generateSavingsAdvice(remainingBalance, savingsGoal, savingsGap);

    // Calculate health score (0-10)
    const healthScore = calculateHealthScore(spendingPercentages, remainingBalance, monthlyIncome);

    return {
      financialInsights: insights,
      optimizationSuggestions: optimizations,
      savingsAdvice: savingsAdvice,
      financialHealthScore: healthScore,
      summary: {
        monthlyIncome,
        totalExpenses,
        remainingBalance,
        savingsGoal,
        savingsGap: savingsGap > 0 ? savingsGap : 0,
        spendingPercentages
      }
    };
  } catch (error) {
    throw new Error(`Finance analysis failed: ${error.message}`);
  }
}

function generateInsights(expenses, monthlyIncome, spendingPercentages, highSpendingCategories) {
  const insights = [];

  // Analyze each category
  highSpendingCategories.forEach(({ category, percentage }) => {
    const recommendedPercentage = category === 'Rent' ? 30 : category === 'Food & Drink' ? 15 : 20;
    insights.push(
      `• ${category} accounts for ${percentage}% of your income which is higher than the recommended ${recommendedPercentage}%.`
    );
  });

  // Add general insight if spending is good
  if (highSpendingCategories.length === 0) {
    insights.push('• Your spending distribution is well-balanced across categories.');
  }

  return insights;
}

function generateOptimizations(expenses, savingsGap) {
  const optimizations = [];

  // Suggestions based on high expenses
  if (expenses['Rent'] && expenses['Rent'] > 30000) {
    optimizations.push('• Consider finding affordable accommodation or exploring roommate options to reduce housing costs.');
  }

  if (expenses['Food & Drink'] && expenses['Food & Drink'] > 15000) {
    optimizations.push('• Reduce dining-out expenses by 15–25% through meal planning and home cooking.');
  }

  // General tracking suggestion
  optimizations.push('• Track discretionary spending categories to identify and eliminate non-essential purchases.');

  // Savings-specific suggestion
  if (savingsGap > 5000) {
    optimizations.push(`• Review and reduce discretionary spending by ₹${savingsGap.toLocaleString('en-IN')} to meet savings goals.`);
  }

  return optimizations;
}

function generateSavingsAdvice(remainingBalance, savingsGoal, savingsGap) {
  const advice = [];

  advice.push(`• Current savings potential: ₹${remainingBalance.toLocaleString('en-IN')} per month.`);

  if (savingsGap > 0) {
    advice.push(`• To reach ₹${savingsGoal.toLocaleString('en-IN')} savings goal you need to reduce expenses by ₹${savingsGap.toLocaleString('en-IN')}.`);
  } else {
    advice.push(`• You can already achieve your savings goal of ₹${savingsGoal.toLocaleString('en-IN')} per month.`);
    advice.push(`• With an extra ₹${Math.abs(savingsGap).toLocaleString('en-IN')} buffer, consider investing the surplus in mutual funds or pension schemes.`);
  }

  advice.push('• Build an emergency fund equivalent to 6 months of expenses.');
  advice.push('• Invest surplus savings in tax-efficient instruments like ELSS, PPF, or NPS.');

  return advice;
}

function calculateHealthScore(spendingPercentages, remainingBalance, monthlyIncome) {
  let score = 5; // Base score

  // Check rent percentage (ideal: ≤30%)
  if (spendingPercentages['Rent'] && parseFloat(spendingPercentages['Rent']) <= 30) {
    score += 2;
  } else if (spendingPercentages['Rent'] && parseFloat(spendingPercentages['Rent']) > 40) {
    score -= 1;
  }

  // Check savings rate (ideal: ≥30%)
  const savingsRate = (remainingBalance / monthlyIncome) * 100;
  if (savingsRate >= 30) {
    score += 2;
  } else if (savingsRate < 10) {
    score -= 1;
  }

  // Check overall spending balance
  if (Object.values(spendingPercentages).every(pct => parseFloat(pct) <= 30)) {
    score += 1;
  }

  return Math.min(10, Math.max(1, score));
}

export function formatFinancialReport(analysis) {
  let report = '# Financial Insights\n\n';

  report += analysis.financialInsights.join('\n') + '\n\n';

  report += '# Optimization Suggestions\n\n';
  report += analysis.optimizationSuggestions.join('\n') + '\n\n';

  report += '# Savings Advice\n\n';
  report += analysis.savingsAdvice.join('\n') + '\n\n';

  report += `Financial Health Score: ${analysis.financialHealthScore}/10`;

  return report;
}
