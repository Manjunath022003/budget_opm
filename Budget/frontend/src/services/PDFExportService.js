import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * PDFExportService - Handles client-side PDF generation and download
 * Professional, clean, and properly aligned PDF generation
 */
class PDFExportService {
  constructor() {
    this.pdf = null;
    this.pageHeight = 297; // A4 height in mm
    this.pageWidth = 210; // A4 width in mm
    this.margin = 12;
    this.contentWidth = this.pageWidth - 2 * this.margin;
    this.currentY = this.margin;
    this.lineHeight = 7;
  }

  /**
   * Creates a new jsPDF instance with proper configuration
   */
  createPDFDocument() {
    this.pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    this.pdf.setFont('Helvetica', 'normal');
    this.pdf.setFontSize(10);
    this.currentY = this.margin;

    return this.pdf;
  }

  /**
   * Adds a new page if needed
   */
  addPageIfNeeded(requiredSpace = 20) {
    if (this.currentY + requiredSpace > this.pageHeight - this.margin) {
      this.pdf.addPage();
      this.currentY = this.margin;
    }
  }

  /**
   * Adds page numbers
   */
  addPageNumbers() {
    const pageCount = this.pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      this.pdf.setPage(i);
      this.pdf.setFontSize(8);
      this.pdf.setTextColor(150, 150, 150);
      this.pdf.text(
        `Page ${i} of ${pageCount}`,
        this.pageWidth - this.margin - 15,
        this.pageHeight - 8
      );
    }
  }

  /**
   * Adds cover page
   */
  addCoverPage(timestamp) {
    // Blue header background
    this.pdf.setFillColor(0, 180, 216);
    this.pdf.rect(0, 0, this.pageWidth, 80, 'F');

    // Title
    this.pdf.setFontSize(28);
    this.pdf.setFont('Helvetica', 'bold');
    this.pdf.setTextColor(255, 255, 255);
    this.pdf.text('Financial Analytics', this.pageWidth / 2, 30, { align: 'center' });
    this.pdf.text('Report', this.pageWidth / 2, 42, { align: 'center' });

    // Subtitle
    this.pdf.setFontSize(11);
    this.pdf.setFont('Helvetica', 'normal');
    this.pdf.text('Your Personalized Financial Insights', this.pageWidth / 2, 55, {
      align: 'center'
    });

    // Date
    this.pdf.setFontSize(9);
    const formattedDate = timestamp.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    this.pdf.text(`Generated: ${formattedDate}`, this.pageWidth / 2, 68, { align: 'center' });

    this.currentY = 95;
    this.pdf.setTextColor(0, 0, 0);
  }

  /**
   * Adds section header
   */
  addSectionHeader(title) {
    this.addPageIfNeeded(12);

    this.pdf.setFontSize(14);
    this.pdf.setFont('Helvetica', 'bold');
    this.pdf.setTextColor(0, 180, 216);
    this.pdf.text(title, this.margin, this.currentY);

    // Underline
    this.pdf.setDrawColor(0, 180, 216);
    this.pdf.setLineWidth(0.5);
    this.pdf.line(this.margin, this.currentY + 2, this.pageWidth - this.margin, this.currentY + 2);

    this.currentY += 10;
    this.pdf.setTextColor(0, 0, 0);
  }

  /**
   * Adds financial summary with proper card layout
   */
  addFinancialSummary(data) {
    this.addSectionHeader('Financial Summary');

    const items = [
      { label: 'Monthly Income', value: data.monthlyIncome },
      { label: 'Total Expenses', value: data.totalExpenses },
      { label: 'Remaining Balance', value: data.remainingBalance },
      { label: 'Savings Goal', value: data.savingsGoal }
    ];

    // 2x2 grid
    const cardWidth = (this.contentWidth - 3) / 2;
    const cardHeight = 18;

    for (let i = 0; i < items.length; i++) {
      const row = Math.floor(i / 2);
      const col = i % 2;
      const x = this.margin + col * (cardWidth + 3);
      const y = this.currentY + row * (cardHeight + 2);

      // Card background
      this.pdf.setFillColor(255, 255, 255);
      this.pdf.setDrawColor(200, 200, 200);
      this.pdf.setLineWidth(0.5);
      this.pdf.rect(x, y, cardWidth, cardHeight, 'FD');

      // Label
      this.pdf.setFontSize(8);
      this.pdf.setFont('Helvetica', 'normal');
      this.pdf.setTextColor(80, 80, 80);
      this.pdf.text(items[i].label, x + 2, y + 4);

      // Value
      this.pdf.setFontSize(11);
      this.pdf.setFont('Helvetica', 'bold');
      this.pdf.setTextColor(0, 100, 150);
      const value = this.formatCurrency(items[i].value);
      this.pdf.text(value, x + 2, y + 12);
    }

    this.currentY += 40;
    this.pdf.setTextColor(0, 0, 0);
  }

  /**
   * Adds AI recommendations
   */
  addAIRecommendations(data) {
    this.addSectionHeader('AI Recommendations');

    const text = data.aiRecommendations || 'No recommendations available';

    this.pdf.setFontSize(9);
    this.pdf.setFont('Helvetica', 'normal');
    this.pdf.setTextColor(40, 40, 40);

    const maxWidth = this.contentWidth - 2;
    const lines = this.pdf.splitTextToSize(text, maxWidth);

    lines.forEach((line) => {
      this.addPageIfNeeded(6);
      this.pdf.text(line, this.margin + 1, this.currentY);
      this.currentY += 5;
    });

    this.currentY += 3;
  }

  /**
   * Adds recurring expenses table
   */
  addRecurringExpenses(data) {
    if (!data.recurringExpenses || data.recurringExpenses.length === 0) return;

    this.addSectionHeader('Recurring Expenses');

    const col1 = this.margin;
    const col2 = this.margin + 90;
    const col3 = this.margin + 140;

    // Header
    this.pdf.setFillColor(0, 180, 216);
    this.pdf.setTextColor(255, 255, 255);
    this.pdf.setFont('Helvetica', 'bold');
    this.pdf.setFontSize(9);

    this.pdf.rect(this.margin, this.currentY - 3, this.contentWidth, 6, 'F');
    this.pdf.text('Category', col1 + 1, this.currentY);
    this.pdf.text('Amount', col2 + 1, this.currentY);
    this.pdf.text('Frequency', col3 + 1, this.currentY);

    this.currentY += 8;

    // Rows
    this.pdf.setTextColor(0, 0, 0);
    this.pdf.setFont('Helvetica', 'normal');
    this.pdf.setFontSize(9);

    data.recurringExpenses.forEach((expense, index) => {
      this.addPageIfNeeded(6);

      // Alternating background
      if (index % 2 === 0) {
        this.pdf.setFillColor(250, 250, 250);
        this.pdf.rect(this.margin, this.currentY - 3, this.contentWidth, 5, 'F');
      }

      this.pdf.text(expense.name, col1 + 1, this.currentY);
      this.pdf.text(this.formatCurrency(expense.amount), col2 + 1, this.currentY);
      this.pdf.text(expense.frequency, col3 + 1, this.currentY);

      this.currentY += 5;
    });

    this.currentY += 3;
  }

  /**
   * Adds budget comparison
   */
  addBudgetComparison(data) {
    if (!data.budgetComparison) return;

    this.addSectionHeader('Budget Comparison');

    const items = [
      { label: 'Budgeted Amount', value: data.budgetComparison.budgeted },
      { label: 'Actual Spending', value: data.budgetComparison.actual },
      { label: 'Variance', value: data.budgetComparison.variance }
    ];

    this.pdf.setFontSize(9);
    this.pdf.setFont('Helvetica', 'normal');

    items.forEach((item, index) => {
      this.addPageIfNeeded(6);

      // Background
      if (index % 2 === 0) {
        this.pdf.setFillColor(250, 250, 250);
        this.pdf.rect(this.margin, this.currentY - 3, this.contentWidth, 5, 'F');
      }

      this.pdf.setTextColor(0, 0, 0);
      this.pdf.text(item.label, this.margin + 1, this.currentY);

      this.pdf.setTextColor(0, 180, 216);
      this.pdf.setFont('Helvetica', 'bold');
      this.pdf.text(this.formatCurrency(item.value), this.pageWidth - this.margin - 25, this.currentY);

      this.pdf.setFont('Helvetica', 'normal');
      this.currentY += 5;
    });

    this.currentY += 3;
  }

  /**
   * Adds key metrics
   */
  addKeyMetrics(data) {
    this.addSectionHeader('Key Metrics');

    const metrics = [];

    if (data.monthlyIncome && data.totalExpenses) {
      const savingsRate = ((data.monthlyIncome - data.totalExpenses) / data.monthlyIncome * 100).toFixed(1);
      metrics.push({ label: 'Savings Rate', value: `${savingsRate}%` });
    }

    if (data.totalExpenses && data.monthlyIncome) {
      const expenseRatio = (data.totalExpenses / data.monthlyIncome * 100).toFixed(1);
      metrics.push({ label: 'Expense Ratio', value: `${expenseRatio}%` });
    }

    if (data.recurringExpenses) {
      const totalRecurring = data.recurringExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      metrics.push({ label: 'Total Recurring', value: this.formatCurrency(totalRecurring) });
    }

    if (data.remainingBalance && data.savingsGoal && data.savingsGoal > 0) {
      const progress = Math.min((data.remainingBalance / data.savingsGoal * 100).toFixed(1), 100);
      metrics.push({ label: 'Goal Progress', value: `${progress}%` });
    }

    // 2x2 grid
    const metricWidth = (this.contentWidth - 2) / 2;
    const metricHeight = 14;

    metrics.forEach((metric, index) => {
      const row = Math.floor(index / 2);
      const col = index % 2;
      const x = this.margin + col * (metricWidth + 2);
      const y = this.currentY + row * (metricHeight + 2);

      // Box
      this.pdf.setFillColor(255, 255, 255);
      this.pdf.setDrawColor(200, 200, 200);
      this.pdf.setLineWidth(0.5);
      this.pdf.rect(x, y, metricWidth, metricHeight, 'FD');

      // Label
      this.pdf.setFontSize(8);
      this.pdf.setFont('Helvetica', 'normal');
      this.pdf.setTextColor(80, 80, 80);
      this.pdf.text(metric.label, x + 2, y + 4);

      // Value
      this.pdf.setFontSize(10);
      this.pdf.setFont('Helvetica', 'bold');
      this.pdf.setTextColor(0, 100, 150);
      this.pdf.text(metric.value, x + 2, y + 11);
    });

    this.currentY += Math.ceil(metrics.length / 2) * (metricHeight + 2) + 3;
  }

  /**
   * Adds expense chart
   */
  async addExpenseChart(chartElement) {
    if (!chartElement) return;

    try {
      this.addSectionHeader('Expense Breakdown Chart');
      this.addPageIfNeeded(75);

      const chartImage = await this.renderChartAsImage(chartElement);
      const chartWidth = this.contentWidth;
      const chartHeight = 55;

      this.pdf.addImage(chartImage, 'PNG', this.margin, this.currentY, chartWidth, chartHeight);
      this.currentY += chartHeight + 5;
    } catch (error) {
      console.error('Error adding expense chart:', error);
    }
  }

  /**
   * Adds savings forecast chart
   */
  async addSavingsForecastChart(chartElement) {
    if (!chartElement) return;

    try {
      this.addSectionHeader('Savings Forecast Chart');
      this.addPageIfNeeded(75);

      const chartImage = await this.renderChartAsImage(chartElement);
      const chartWidth = this.contentWidth;
      const chartHeight = 55;

      this.pdf.addImage(chartImage, 'PNG', this.margin, this.currentY, chartWidth, chartHeight);
      this.currentY += chartHeight + 5;
    } catch (error) {
      console.error('Error adding savings forecast chart:', error);
    }
  }

  /**
   * Renders chart as image
   */
  async renderChartAsImage(chartElement) {
    try {
      if (!chartElement) {
        throw new Error('Chart element not found');
      }

      const canvas = await html2canvas(chartElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: true
      });

      return canvas.toDataURL('image/png');
    } catch (error) {
      console.error('Error rendering chart:', error);
      throw error;
    }
  }

  /**
   * Formats currency
   */
  formatCurrency(value) {
    if (value === null || value === undefined) {
      return '₹ 0';
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }

  /**
   * Generates complete PDF
   */
  async generatePDF(financialData) {
    try {
      if (!financialData) {
        throw new Error('Financial data is required');
      }

      this.createPDFDocument();

      // Cover page
      const timestamp = new Date();
      this.addCoverPage(timestamp);

      // Financial summary
      if (financialData.monthlyIncome !== undefined) {
        this.addFinancialSummary(financialData);
      }

      // AI recommendations
      if (financialData.aiRecommendations) {
        this.addAIRecommendations(financialData);
      }

      // Recurring expenses
      if (financialData.recurringExpenses && financialData.recurringExpenses.length > 0) {
        this.addRecurringExpenses(financialData);
      }

      // Budget comparison
      if (financialData.budgetComparison) {
        this.addBudgetComparison(financialData);
      }

      // Key metrics
      this.addKeyMetrics(financialData);

      // Charts
      if (financialData.chartElements?.expenseBreakdown) {
        await this.addExpenseChart(financialData.chartElements.expenseBreakdown);
      }

      if (financialData.chartElements?.savingsForecast) {
        await this.addSavingsForecastChart(financialData.chartElements.savingsForecast);
      }

      // Page numbers
      this.addPageNumbers();

      return this.pdf.output('blob');
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  }

  /**
   * Downloads PDF
   */
  downloadPDF(pdfBlob, filename) {
    try {
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      throw new Error(`DOWNLOAD_ERROR: ${error.message}`);
    }
  }

  /**
   * Opens PDF in new tab
   */
  openPDFInNewTab(pdfBlob) {
    try {
      const url = URL.createObjectURL(pdfBlob);
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error opening PDF:', error);
      throw new Error(`OPEN_PDF_ERROR: ${error.message}`);
    }
  }
}

export default new PDFExportService();
