/**
 * Budget Benchmarking Service
 * Compares user spending against industry standards for India
 * Shows where user is overspending/underspending
 */

// Indian industry average spending benchmarks (monthly)
// Based on typical urban middle-class spending patterns
const INDUSTRY_BENCHMARKS = {
  'Food & Drink': { min: 4000, max: 8000, avg: 6000, label: 'Food & Dining' },
  'Rent': { min: 10000, max: 25000, avg: 15000, label: 'Rent/Housing' },
  'Utilities': { min: 2000, max: 5000, avg: 3500, label: 'Utilities' },
  'Entertainment': { min: 1500, max: 4000, avg: 2500, label: 'Entertainment' },
  'Shopping': { min: 2000, max: 6000, avg: 4000, label: 'Shopping' },
  'Health & Fitness': { min: 1000, max: 3000, avg: 2000, label: 'Health & Fitness' },
  'Travel': { min: 2000, max: 5000, avg: 3500, label: 'Travel/Transport' },
  'Education': { min: 5000, max: 15000, avg: 10000, label: 'Education' },
  'Other': { min: 1000, max: 3000, avg: 2000, label: 'Other Expenses' }
};

export function compareBudgetWithBenchmarks(expenses) {
  try {
    const comparison = {
      totalExpenses: 0,
      totalBenchmark: 0,
      categoryComparisons: [],
      overallStatus: '',
      insights: []
    };

    // Process each expense
    expenses.forEach(exp => {
      const category = exp.category;
      const amount = parseFloat(exp.amount);
      const benchmark = INDUSTRY_BENCHMARKS[category];

      if (!benchmark) {
        return; // Skip categories not in benchmark
      }

      const percentageOfAvg = ((amount / benchmark.avg) * 100).toFixed(1);
      const difference = amount - benchmark.avg;
      const status = amount > benchmark.max ? 'High' : amount < benchmark.min ? 'Low' : 'Normal';

      comparison.categoryComparisons.push({
        category: category,
        userSpend: amount,
        avgSpend: benchmark.avg,
        minBenchmark: benchmark.min,
        maxBenchmark: benchmark.max,
        percentageOfAvg: parseFloat(percentageOfAvg),
        difference: difference,
        status: status,
        recommendation: generateCategoryRecommendation(category, amount, benchmark)
      });

      comparison.totalExpenses += amount;
      comparison.totalBenchmark += benchmark.avg;
    });

    // Calculate overall status
    const totalDifference = comparison.totalExpenses - comparison.totalBenchmark;
    const percentageDifference = ((totalDifference / comparison.totalBenchmark) * 100).toFixed(1);

    if (comparison.totalExpenses > comparison.totalBenchmark * 1.2) {
      comparison.overallStatus = 'High - Significantly above average spending';
    } else if (comparison.totalExpenses > comparison.totalBenchmark * 1.05) {
      comparison.overallStatus = 'Slightly Above Average - Manageable but room for optimization';
    } else if (comparison.totalExpenses < comparison.totalBenchmark * 0.8) {
      comparison.overallStatus = 'Low - Very frugal spending';
    } else {
      comparison.overallStatus = 'Normal - Within average spending range';
    }

    // Generate top insights
    comparison.insights = generateBenchmarkInsights(
      comparison.categoryComparisons,
      percentageDifference,
      comparison.totalExpenses,
      comparison.totalBenchmark
    );

    return comparison;
  } catch (error) {
    console.error('Benchmark comparison error:', error);
    throw new Error(`Failed to compare budget: ${error.message}`);
  }
}

function generateCategoryRecommendation(category, amount, benchmark) {
  if (amount > benchmark.max) {
    const excess = amount - benchmark.max;
    const percent = ((excess / benchmark.max) * 100).toFixed(0);
    return `You're spending ₹${excess.toFixed(0)} (${percent}%) above the recommended maximum. Consider reducing by negotiating bills or finding alternatives.`;
  } else if (amount < benchmark.min) {
    return `Below average - You're managing this category well!`;
  } else {
    return `Within normal range - Your spending is reasonable.`;
  }
}

function generateBenchmarkInsights(comparisons, percentageDiff, total, benchmark) {
  const insights = [];

  // Find top overspend categories
  const overspendCategories = comparisons
    .filter(c => c.difference > 0)
    .sort((a, b) => b.difference - a.difference)
    .slice(0, 3);

  // Find top underspend categories
  const underspendCategories = comparisons
    .filter(c => c.difference < 0)
    .sort((a, b) => a.difference - b.difference)
    .slice(0, 2);

  if (overspendCategories.length > 0) {
    const top = overspendCategories[0];
    insights.push({
      type: 'warning',
      text: `You're spending ₹${Math.abs(top.difference).toFixed(0)} extra on ${top.category} compared to average. This is your biggest opportunity to save.`,
      category: top.category,
      savingsPotential: Math.abs(top.difference)
    });
  }

  if (underspendCategories.length > 0) {
    const categories = underspendCategories.map(c => c.category).join(', ');
    insights.push({
      type: 'positive',
      text: `Great job! You're spending less than average on ${categories}. Keep maintaining these habits!`,
      category: categories
    });
  }

  if (percentageDiff > 0) {
    insights.push({
      type: 'info',
      text: `Overall, you're spending ₹${Math.abs(benchmark - total).toFixed(0)} more than the average person (${Math.abs(percentageDiff)}% higher).`
    });
  }

  return insights;
}

export function getCategoryBenchmark(category) {
  return INDUSTRY_BENCHMARKS[category] || null;
}

export function getAllBenchmarks() {
  return INDUSTRY_BENCHMARKS;
}
