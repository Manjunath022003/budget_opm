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
        <h3>📸 Receipt OCR</h3>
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
                  <div className="upload-icon">📷</div>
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
              ✕ Clear Image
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
              '🔍 Extract Data from Receipt'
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
                  ✅ Apply to Form
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
