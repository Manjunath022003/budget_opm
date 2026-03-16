import { useState } from 'react'
import Tesseract from 'tesseract.js'
import '../styles/ReceiptOCR.css'

export default function ReceiptOCR({ onExtractData }) {
  const [imagePreview, setImagePreview] = useState(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [ocrResult, setOcrResult] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [progress, setProgress] = useState(0)

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setImagePreview(event.target.result)
        setOcrResult(null)
        setExtractedData(null)
      }
      reader.readAsDataURL(file)
    }
  }

  // Extract text from image using OCR
  const handleOCR = async () => {
    if (!imagePreview) {
      alert('Please upload an image first')
      return
    }

    setOcrLoading(true)
    setProgress(0)

    try {
      const result = await Tesseract.recognize(imagePreview, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing') {
            setProgress(Math.round(m.progress * 100))
          }
        }
      })

      const extractedText = result.data.text
      setOcrResult(extractedText)

      // Parse the extracted text
      const parsed = parseReceiptData(extractedText)
      setExtractedData(parsed)
    } catch (error) {
      console.error('OCR Error:', error)
      alert('Error processing image. Please try another image.')
    } finally {
      setOcrLoading(false)
      setProgress(0)
    }
  }

  // Parse receipt data from OCR text
  const parseReceiptData = (text) => {
    // Extract amount - look for currency symbols and numbers
    const amountMatch = text.match(/₹\s*([\d,]+(?:\.\d{2})?)|Total[:\s]+(₹?\s*[\d,]+(?:\.\d{2})?)/i)
    const amount = amountMatch ? amountMatch[1] || amountMatch[2] : ''

    // Clean amount (remove ₹ and commas)
    const cleanAmount = amount
      .replace(/₹/g, '')
      .replace(/,/g, '')
      .trim()

    // Extract vendor/merchant name (usually first few meaningful words)
    const vendorMatch = text.match(/^([A-Za-z\s&]+)/m)
    const vendor = vendorMatch ? vendorMatch[1].trim().split('\n')[0] : ''

    // Categorize based on keywords
    const textLower = text.toLowerCase()
    let category = 'Others'

    if (
      textLower.includes('restaurant') ||
      textLower.includes('food') ||
      textLower.includes('cafe') ||
      textLower.includes('coffee') ||
      textLower.includes('pizza') ||
      textLower.includes('burger') ||
      textLower.includes('bakery')
    ) {
      category = 'Food & Drink'
    } else if (
      textLower.includes('grocery') ||
      textLower.includes('supermarket') ||
      textLower.includes('market')
    ) {
      category = 'Groceries'
    } else if (
      textLower.includes('fuel') ||
      textLower.includes('gas') ||
      textLower.includes('petrol')
    ) {
      category = 'Transportation'
    } else if (
      textLower.includes('medical') ||
      textLower.includes('pharmacy') ||
      textLower.includes('hospital')
    ) {
      category = 'Healthcare'
    } else if (
      textLower.includes('movie') ||
      textLower.includes('entertainment') ||
      textLower.includes('cinema')
    ) {
      category = 'Entertainment'
    } else if (
      textLower.includes('cloth') ||
      textLower.includes('mall') ||
      textLower.includes('shopping')
    ) {
      category = 'Shopping'
    }

    return {
      amount: cleanAmount,
      category,
      vendor: vendor || 'Receipt'
    }
  }

  // Apply extracted data to form
  const handleApplyData = () => {
    if (extractedData && onExtractData) {
      onExtractData(extractedData)
      // Reset form
      setImagePreview(null)
      setOcrResult(null)
      setExtractedData(null)
    }
  }

  return (
    <div className="receipt-ocr-container">
      <div className="receipt-ocr-header">
        <h3>
          <svg className="section-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
            <circle cx="12" cy="13" r="4"></circle>
          </svg>
          Receipt OCR
        </h3>
        <p>Upload a receipt image to auto-extract expense details</p>
      </div>

      <div className="receipt-ocr-content">
        {/* Image Upload Section */}
        <div className="upload-section">
          <label htmlFor="receipt-input" className="upload-label">
            <div className="upload-box">
              {imagePreview ? (
                <img src={imagePreview} alt="Receipt preview" className="receipt-preview" />
              ) : (
                <>
                  <svg className="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                    <circle cx="12" cy="13" r="4"></circle>
                  </svg>
                  <p>Click to upload or drag receipt image</p>
                </>
              )}
            </div>
          </label>
          <input
            id="receipt-input"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="upload-input"
          />

          {imagePreview && (
            <button
              onClick={() => {
                setImagePreview(null)
                setOcrResult(null)
                setExtractedData(null)
              }}
              className="btn-secondary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              Clear Image
            </button>
          )}
        </div>

        {/* OCR Process Section */}
        {imagePreview && !ocrResult && (
          <button onClick={handleOCR} disabled={ocrLoading} className="btn-primary">
            {ocrLoading ? (
              <>
                <span className="spinner-small"></span> Processing ({progress}%)
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                Extract Data from Receipt
              </>
            )}
          </button>
        )}

        {/* OCR Result Section */}
        {ocrResult && (
          <div className="ocr-result">
            <h4>Extracted Text:</h4>
            <div className="ocr-text">
              {ocrResult.substring(0, 300)}...
            </div>

            {extractedData && (
              <div className="extracted-data">
                <h4>Parsed Data:</h4>
                <div className="data-fields">
                  <div className="data-field">
                    <label>Amount:</label>
                    <span className="data-value">₹{extractedData.amount || 'Not detected'}</span>
                  </div>
                  <div className="data-field">
                    <label>Category:</label>
                    <span className="data-value">{extractedData.category}</span>
                  </div>
                  <div className="data-field">
                    <label>Vendor:</label>
                    <span className="data-value">{extractedData.vendor}</span>
                  </div>
                </div>

                <button onClick={handleApplyData} className="btn-apply">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Apply to Form
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
