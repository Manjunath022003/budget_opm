import { useState } from 'react';
import PDFExportService from '../services/PDFExportService';
import '../styles/ExportButton.css';

export default function ExportButton({
  financialData,
  isLoading = false,
  onExportStart,
  onExportComplete,
  onExportError
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);

  const isDataAvailable = () => {
    return (
      financialData &&
      financialData.monthlyIncome !== undefined &&
      financialData.totalExpenses !== undefined
    );
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setError(null);

      if (onExportStart) {
        onExportStart();
      }

      // Prepare financial data for PDF
      const dataForPDF = {
        monthlyIncome: financialData.monthlyIncome,
        totalExpenses: financialData.totalExpenses,
        remainingBalance: financialData.remainingBalance,
        savingsGoal: financialData.savingsGoal,
        aiRecommendations: financialData.aiRecommendations,
        recurringExpenses: financialData.recurringExpenses,
        budgetComparison: financialData.budgetComparison,
        savingsForecast: financialData.savingsForecast
      };

      // Generate PDF
      const pdfBlob = await PDFExportService.generatePDF(dataForPDF);

      // Generate filename with current date
      const today = new Date();
      const dateStr = today.toISOString().split('T')[0];
      const filename = `Budget_Analytics_${dateStr}.pdf`;

      // Download PDF
      PDFExportService.downloadPDF(pdfBlob, filename);

      setIsExporting(false);

      if (onExportComplete) {
        onExportComplete();
      }
    } catch (err) {
      console.error('Export error:', err);
      setIsExporting(false);
      setError(err.message);

      if (onExportError) {
        onExportError(err);
      }
    }
  };

  const handleRetry = () => {
    setError(null);
    handleExport();
  };

  const isDisabled = !isDataAvailable() || isExporting || isLoading;

  return (
    <div className="export-button-container">
      <button
        className="export-button"
        onClick={handleExport}
        disabled={isDisabled}
        title={!isDataAvailable() ? 'Financial data not available' : 'Export as PDF'}
      >
        <svg
          className="export-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        Export as PDF
      </button>

      {error && (
        <div className="export-error">
          <span className="error-message">{error}</span>
          <button className="retry-button" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
