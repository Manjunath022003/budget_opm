/**
 * Savings Forecasting Service
 * Calculates how long to reach savings goal based on current spending
 * Provides optimization scenarios
 */

export function calculateSavingsForecast(monthlyIncome, expenses, savingsGoal) {
  try {
    // Calculate totals
    const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);
    const currentMonthlySavings = monthlyIncome - totalExpenses;

    // Base forecast
    const forecast = {
      monthlyIncome: monthlyIncome,
      totalExpenses: totalExpenses,
      currentMonthlySavings: currentMonthlySavings,
      savingsGoal: savingsGoal,
      savingsRate: ((currentMonthlySavings / monthlyIncome) * 100).toFixed(2),
      baselineMonthsToGoal: 0,
      baselineYearsToGoal: 0,
      canReachGoal: false,
      optimizationScenarios: [],
      savingsTimeline: [],
      milestones: []
    };

    // Check if goal can be reached
    if (currentMonthlySavings > 0) {
      forecast.baselineMonthsToGoal = Math.ceil(savingsGoal / currentMonthlySavings);
      forecast.baselineYearsToGoal = (forecast.baselineMonthsToGoal / 12).toFixed(1);
      forecast.canReachGoal = true;

      // Generate timeline milestones
      forecast.milestones = generateMilestones(currentMonthlySavings, savingsGoal, forecast.baselineMonthsToGoal);
    } else {
      forecast.baselineMonthsToGoal = Infinity;
      forecast.baselineYearsToGoal = 'Never';
      forecast.canReachGoal = false;
    }

    // Generate optimization scenarios
    forecast.optimizationScenarios = generateOptimizationScenarios(
      monthlyIncome,
      expenses,
      currentMonthlySavings,
      savingsGoal
    );

    return forecast;
  } catch (error) {
    console.error('Savings forecast error:', error);
    throw new Error(`Failed to calculate savings forecast: ${error.message}`);
  }
}

function generateMilestones(monthlySavings, goal, monthsToGoal) {
  const milestones = [];
  const quarterGoal = goal / 4;

  for (let i = 1; i <= 4; i++) {
    const milestoneSavings = quarterGoal * i;
    const monthsToMilestone = Math.ceil(milestoneSavings / monthlySavings);
    const percentComplete = ((i / 4) * 100).toFixed(0);

    milestones.push({
      quarter: i,
      targetAmount: milestoneSavings,
      monthsToReach: monthsToMilestone,
      percentComplete: parseInt(percentComplete),
      label: `₹${milestoneSavings.toFixed(0)}/${milestoneSavings.toFixed(0)}`
    });
  }

  return milestones;
}

function generateOptimizationScenarios(monthlyIncome, expenses, currentSavings, goal) {
  const scenarios = [];

  // Sort categories by amount (descending) to prioritize high-spending cuts
  const sortedExpenses = [...expenses].sort((a, b) => 
    parseFloat(b.amount) - parseFloat(a.amount)
  );

  // Scenario 1: Cut highest spending category by 20%
  if (sortedExpenses.length > 0) {
    const topCategory = sortedExpenses[0];
    const cutAmount = parseFloat(topCategory.amount) * 0.2;
    const newSavings = currentSavings + cutAmount;
    const newMonthsToGoal = Math.ceil(goal / newSavings);

    scenarios.push({
      name: `Reduce ${topCategory.category} by 20%`,
      description: `Cut ₹${cutAmount.toFixed(0)} from your highest spending category`,
      amountCut: cutAmount,
      newMonthlySavings: newSavings,
      monthsToGoal: newMonthsToGoal,
      monthsSaved: Math.ceil(goal / currentSavings) - newMonthsToGoal,
      difficulty: 'Easy',
      emoji: '✂️'
    });
  }

  // Scenario 2: Cut top 2 categories by 15% each
  if (sortedExpenses.length >= 2) {
    const cut1 = parseFloat(sortedExpenses[0].amount) * 0.15;
    const cut2 = parseFloat(sortedExpenses[1].amount) * 0.15;
    const totalCut = cut1 + cut2;
    const newSavings = currentSavings + totalCut;
    const newMonthsToGoal = Math.ceil(goal / newSavings);

    scenarios.push({
      name: `Optimize top 2 spending categories`,
      description: `Reduce both ${sortedExpenses[0].category} and ${sortedExpenses[1].category} by 15%`,
      amountCut: totalCut,
      newMonthlySavings: newSavings,
      monthsToGoal: newMonthsToGoal,
      monthsSaved: Math.ceil(goal / currentSavings) - newMonthsToGoal,
      difficulty: 'Medium',
      emoji: '📊'
    });
  }

  // Scenario 3: Comprehensive - Cut all discretionary by 25%
  const discretionaryCategories = ['Entertainment', 'Shopping', 'Food & Drink'];
  let discretionaryCuts = 0;

  expenses.forEach(exp => {
    if (discretionaryCategories.includes(exp.category)) {
      discretionaryCuts += parseFloat(exp.amount) * 0.25;
    }
  });

  if (discretionaryCuts > 0) {
    const newSavings = currentSavings + discretionaryCuts;
    const newMonthsToGoal = Math.ceil(goal / newSavings);

    scenarios.push({
      name: `Cut discretionary spending by 25%`,
      description: `Reduce Entertainment, Shopping, and Food by 25%`,
      amountCut: discretionaryCuts,
      newMonthlySavings: newSavings,
      monthsToGoal: newMonthsToGoal,
      monthsSaved: Math.ceil(goal / currentSavings) - newMonthsToGoal,
      difficulty: 'Hard',
      emoji: '💪'
    });
  }

  return scenarios;
}

export function calculateMonthlyProgress(startDate, currentSavings, monthlyAmount) {
  const today = new Date();
  const monthsDiff = (today.getFullYear() - startDate.getFullYear()) * 12 + 
                     (today.getMonth() - startDate.getMonth());
  
  const projectedSavings = monthlyAmount * monthsDiff;
  const actualVsProjected = currentSavings - projectedSavings;

  return {
    monthsElapsed: monthsDiff,
    projectedSavings: projectedSavings,
    actualSavings: currentSavings,
    variance: actualVsProjected,
    status: actualVsProjected > 0 ? 'Ahead of schedule' : 'On track'
  };
}

export function projectFutureSavings(monthlyIncome, expenses, months = 12) {
  const monthlyAmount = monthlyIncome - expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const projection = [];

  for (let i = 1; i <= months; i++) {
    projection.push({
      month: i,
      cumulativeSavings: monthlyAmount * i,
      monthlyLabel: `Month ${i}`
    });
  }

  return projection;
}
