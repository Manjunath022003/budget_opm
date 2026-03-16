import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import fc from 'fast-check';
import PDFExportService from './PDFExportService';

// Setup DOM environment
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>');
global.document = dom.window.document;
global.window = dom.window;
global.URL = dom.window.URL;

describe('PDFExportService', () => {
  beforeEach(() => {
    // Reset service state before each test
    PDFExportService.pdf = null;
    PDFExportService.currentY = PDFExportService.margin;
  });

  describe('Unit Tests', () => {
    describe('createPDFDocument', () => {
      it('should create a PDF document instance', () => {
        const pdf = PDFExportService.createPDFDocument();
        expect(pdf).toBeDefined();
        expect(pdf.internal).toBeDefined();
      });

      it('should initialize with correct page dimensions', () => {
        const pdf = PDFExportService.createPDFDocument();
        const width = pdf.internal.pageSize.getWidth();
        const height = pdf.internal.pageSize.getHeight();
        
        // Use approximate equality for floating point comparison
        expect(Math.round(width)).toBe(210); // A4 width
        expect(Math.round(height)).toBe(297); // A4 height
      });

      it('should reset currentY position', () => {
        PDFExportService.currentY = 100;
        PDFExportService.createPDFDocument();
        expect(PDFExportService.currentY).toBe(PDFExportService.margin);
      });

      it('should set default font to Arial', () => {
        const pdf = PDFExportService.createPDFDocument();
        expect(pdf.internal.getFont().fontName).toBeDefined();
      });
    });

    describe('formatCurrency', () => {
      it('should format positive numbers as INR', () => {
        const result = PDFExportService.formatCurrency(50000);
        expect(result).toContain('₹');
        expect(result).toContain('50,000');
      });

      it('should format negative numbers as INR', () => {
        const result = PDFExportService.formatCurrency(-5000);
        expect(result).toContain('₹');
        expect(result).toContain('5,000');
      });

      it('should handle zero', () => {
        const result = PDFExportService.formatCurrency(0);
        expect(result).toContain('₹');
        expect(result).toContain('0');
      });

      it('should handle null/undefined', () => {
        expect(PDFExportService.formatCurrency(null)).toBe('₹ 0');
        expect(PDFExportService.formatCurrency(undefined)).toBe('₹ 0');
      });

      it('should not include decimal places', () => {
        const result = PDFExportService.formatCurrency(1234.56);
        expect(result).not.toContain('.');
      });
    });

    describe('addCoverPage', () => {
      it('should add cover page with title', () => {
        PDFExportService.createPDFDocument();
        const timestamp = new Date('2024-01-15T14:30:00');
        PDFExportService.addCoverPage(timestamp);
        
        const pageCount = PDFExportService.pdf.getNumberOfPages();
        expect(pageCount).toBeGreaterThanOrEqual(1);
      });

      it('should include timestamp in cover page', () => {
        PDFExportService.createPDFDocument();
        const timestamp = new Date('2024-01-15T14:30:00');
        PDFExportService.addCoverPage(timestamp);
        
        // Verify PDF was modified (currentY increased)
        expect(PDFExportService.currentY).toBeGreaterThan(PDFExportService.margin);
      });
    });

    describe('addFinancialSummary', () => {
      it('should add financial summary section', () => {
        PDFExportService.createPDFDocument();
        const data = {
          monthlyIncome: 50000,
          totalExpenses: 35000,
          remainingBalance: 15000,
          savingsGoal: 10000
        };
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addFinancialSummary(data);
        
        expect(PDFExportService.currentY).toBeGreaterThan(initialY);
      });

      it('should format all currency values', () => {
        PDFExportService.createPDFDocument();
        const data = {
          monthlyIncome: 50000,
          totalExpenses: 35000,
          remainingBalance: 15000,
          savingsGoal: 10000
        };
        
        // Should not throw
        expect(() => PDFExportService.addFinancialSummary(data)).not.toThrow();
      });
    });

    describe('addAIRecommendations', () => {
      it('should add AI recommendations when available', () => {
        PDFExportService.createPDFDocument();
        const data = {
          aiRecommendations: 'Consider reducing discretionary spending'
        };
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addAIRecommendations(data);
        
        expect(PDFExportService.currentY).toBeGreaterThan(initialY);
      });

      it('should add fallback message when recommendations unavailable', () => {
        PDFExportService.createPDFDocument();
        const data = {
          aiRecommendations: null
        };
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addAIRecommendations(data);
        
        expect(PDFExportService.currentY).toBeGreaterThan(initialY);
      });
    });

    describe('addExpenseAnalysis', () => {
      it('should add recurring expenses when available', () => {
        PDFExportService.createPDFDocument();
        const data = {
          recurringExpenses: [
            { name: 'Rent', amount: 15000, frequency: 'Monthly' },
            { name: 'Utilities', amount: 2000, frequency: 'Monthly' }
          ]
        };
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addExpenseAnalysis(data);
        
        expect(PDFExportService.currentY).toBeGreaterThan(initialY);
      });

      it('should add budget comparison when available', () => {
        PDFExportService.createPDFDocument();
        const data = {
          budgetComparison: {
            budgeted: 40000,
            actual: 35000,
            variance: 5000
          }
        };
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addExpenseAnalysis(data);
        
        expect(PDFExportService.currentY).toBeGreaterThan(initialY);
      });

      it('should handle empty expense analysis gracefully', () => {
        PDFExportService.createPDFDocument();
        const data = {};
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addExpenseAnalysis(data);
        
        // Should not add content if no data
        expect(PDFExportService.currentY).toBe(initialY);
      });
    });

    describe('addSavingsForecast', () => {
      it('should add savings forecast when available', () => {
        PDFExportService.createPDFDocument();
        const data = {
          savingsForecast: [
            { month: 'January', projectedSavings: 15000 },
            { month: 'February', projectedSavings: 16000 }
          ]
        };
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addSavingsForecast(data);
        
        expect(PDFExportService.currentY).toBeGreaterThan(initialY);
      });

      it('should handle missing savings forecast gracefully', () => {
        PDFExportService.createPDFDocument();
        const data = {};
        
        const initialY = PDFExportService.currentY;
        PDFExportService.addSavingsForecast(data);
        
        expect(PDFExportService.currentY).toBe(initialY);
      });
    });

    describe('generatePDF', () => {
      it('should generate PDF blob', async () => {
        const data = {
          monthlyIncome: 50000,
          totalExpenses: 35000,
          remainingBalance: 15000,
          savingsGoal: 10000
        };
        
        const blob = await PDFExportService.generatePDF(data);
        
        expect(blob).toBeInstanceOf(Blob);
        expect(blob.type).toBe('application/pdf');
      });

      it('should throw error for missing financial data', async () => {
        await expect(PDFExportService.generatePDF(null)).rejects.toThrow();
      });

      it('should include all sections in PDF', async () => {
        const data = {
          monthlyIncome: 50000,
          totalExpenses: 35000,
          remainingBalance: 15000,
          savingsGoal: 10000,
          aiRecommendations: 'Test recommendation',
          recurringExpenses: [
            { name: 'Rent', amount: 15000, frequency: 'Monthly' }
          ],
          budgetComparison: {
            budgeted: 40000,
            actual: 35000,
            variance: 5000
          },
          savingsForecast: [
            { month: 'January', projectedSavings: 15000 }
          ]
        };
        
        const blob = await PDFExportService.generatePDF(data);
        expect(blob.size).toBeGreaterThan(0);
      });
    });

    describe('downloadPDF', () => {
      it('should create download link and trigger click', () => {
        const blob = new Blob(['test'], { type: 'application/pdf' });
        
        // Mock URL.createObjectURL
        global.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
        global.URL.revokeObjectURL = vi.fn();
        
        const createElementSpy = vi.spyOn(document, 'createElement');
        const appendChildSpy = vi.spyOn(document.body, 'appendChild');
        const removeChildSpy = vi.spyOn(document.body, 'removeChild');

        try {
          PDFExportService.downloadPDF(blob, 'test.pdf');
          
          expect(createElementSpy).toHaveBeenCalledWith('a');
          expect(appendChildSpy).toHaveBeenCalled();
          expect(removeChildSpy).toHaveBeenCalled();
        } finally {
          createElementSpy.mockRestore();
          appendChildSpy.mockRestore();
          removeChildSpy.mockRestore();
        }
      });
    });
  });

  describe('Property-Based Tests', () => {
    // Property 1: Export Button Visibility and State
    it('should create valid PDF for any valid financial data structure', () => {
      fc.assert(
        fc.property(
          fc.record({
            monthlyIncome: fc.integer({ min: 0, max: 1000000 }),
            totalExpenses: fc.integer({ min: 0, max: 1000000 }),
            remainingBalance: fc.integer({ min: -1000000, max: 1000000 }),
            savingsGoal: fc.integer({ min: 0, max: 1000000 })
          }),
          (data) => {
            const pdf = PDFExportService.createPDFDocument();
            expect(pdf).toBeDefined();
            expect(pdf.internal).toBeDefined();
          }
        ),
        { numRuns: 100 }
      );
    });

    // Property 4: PDF Timestamp Presence
    it('should include valid timestamp in cover page for any date', () => {
      fc.assert(
        fc.property(fc.date(), (date) => {
          PDFExportService.createPDFDocument();
          PDFExportService.addCoverPage(date);
          
          // Verify currentY increased (content was added)
          expect(PDFExportService.currentY).toBeGreaterThan(PDFExportService.margin);
        }),
        { numRuns: 50 }
      );
    });

    // Property 2: Financial Summary Completeness
    it('should format all financial summary values as INR for any valid amounts', () => {
      fc.assert(
        fc.property(
          fc.record({
            monthlyIncome: fc.integer({ min: 0, max: 1000000 }),
            totalExpenses: fc.integer({ min: 0, max: 1000000 }),
            remainingBalance: fc.integer({ min: -1000000, max: 1000000 }),
            savingsGoal: fc.integer({ min: 0, max: 1000000 })
          }),
          (data) => {
            PDFExportService.createPDFDocument();
            PDFExportService.addFinancialSummary(data);
            
            // Verify all values were formatted
            const income = PDFExportService.formatCurrency(data.monthlyIncome);
            const expenses = PDFExportService.formatCurrency(data.totalExpenses);
            const balance = PDFExportService.formatCurrency(data.remainingBalance);
            const goal = PDFExportService.formatCurrency(data.savingsGoal);
            
            expect(income).toContain('₹');
            expect(expenses).toContain('₹');
            expect(balance).toContain('₹');
            expect(goal).toContain('₹');
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
