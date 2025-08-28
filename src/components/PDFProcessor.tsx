import { useState, useEffect } from 'react'
import FileUpload from './FileUpload'
import InteractivePDFViewer from './InteractivePDFViewer'
import { PDFService } from '../services/PDFService'
import type { PDFModificationConfig } from '../services/PDFService'

interface PDFProcessorProps {
  templateFile: File
}

interface CardData {
  companyName: string
  phoneNumber: string
  website: string
  logoFile?: File
}

interface LogoSelection {
  id: string
  x: number
  y: number
  width: number
  height: number
  scale: number
}

interface TextSelection {
  id: string
  x: number
  y: number
  width: number
  height: number
  field: 'phone' | 'website'
  fontSize: number
}

export default function PDFProcessor({ templateFile }: PDFProcessorProps) {
  const [cardData, setCardData] = useState<CardData>({
    companyName: '',
    phoneNumber: '',
    website: ''
  })
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [pdfService] = useState(() => new PDFService())
  const [config, setConfig] = useState<PDFModificationConfig | null>(null)
  const [showInteractiveSetup, setShowInteractiveSetup] = useState(false)

  const handleLogoUpload = (file: File) => {
    setLogoFile(file)
  }

  const handleInputChange = (field: keyof CardData, value: string) => {
    setCardData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleInteractiveConfigComplete = (logoSelections: LogoSelection[], textSelections: TextSelection[]) => {
    // Convert interactive selections to PDF service config format
    const pdfConfig: PDFModificationConfig = {
      logoPositions: logoSelections.map(logo => ({
        x: logo.x,
        y: logo.y,
        width: logo.width,
        height: logo.height,
        scale: logo.scale
      })),
      textPositions: textSelections.map(text => ({
        x: text.x,
        y: text.y,
        fontSize: text.fontSize,
        field: text.field
      }))
    }
    
    setConfig(pdfConfig)
    setShowInteractiveSetup(false)
  }

  const handleGenerateCard = async () => {
    if (!cardData.companyName || !cardData.phoneNumber || !cardData.website) {
      alert('Please fill in all required fields')
      return
    }

    if (!config) {
      setShowInteractiveSetup(true)
      return
    }

    setIsProcessing(true)
    
    try {
      // Load template if not already loaded
      await pdfService.loadTemplate(templateFile)
      
      const pdfBytes = await pdfService.modifyPDF(
        logoFile,
        cardData.phoneNumber,
        cardData.website,
        config
      )
      
      // Create download link
      const blob = new Blob([pdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${cardData.companyName.toLowerCase().replace(/\s+/g, '-')}-benefits-card.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      alert('Benefits card generated successfully!')
    } catch (error) {
      console.error('Error generating card:', error)
      alert('Error generating card: ' + error)
    } finally {
      setIsProcessing(false)
    }
  }

  if (showInteractiveSetup) {
    return (
      <InteractivePDFViewer
        file={templateFile}
        onConfigComplete={handleInteractiveConfigComplete}
        onCancel={() => setShowInteractiveSetup(false)}
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Template Info */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Template Information</h3>
          <div className="space-y-2">
            <p><strong>Template:</strong> {templateFile.name}</p>
            <p><strong>Size:</strong> {(templateFile.size / 1024).toFixed(1)} KB</p>
            <p><strong>Status:</strong> {config ? '✅ Configured' : '❌ Not configured'}</p>
          </div>
          {config && (
            <div className="mt-4 space-y-2">
              <p className="text-sm text-gray-600">
                <strong>Logo positions:</strong> {config.logoPositions.length}
              </p>
              <p className="text-sm text-gray-600">
                <strong>Text positions:</strong> {config.textPositions.length}
              </p>
              <button
                onClick={() => setShowInteractiveSetup(true)}
                className="btn-secondary text-sm"
              >
                Edit Configuration
              </button>
            </div>
          )}
        </div>

        {/* Logo Upload */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Upload New Logo</h3>
          <FileUpload
            onFileSelect={handleLogoUpload}
            accept="image/*"
            label="Upload Logo"
            description="Upload your company logo (PNG, JPG)"
          />
          {logoFile && (
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
              <p className="text-green-800">✓ Logo uploaded: {logoFile.name}</p>
            </div>
          )}
        </div>
      </div>

      {/* Company Information */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Company Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name *
            </label>
            <input
              type="text"
              value={cardData.companyName}
              onChange={(e) => handleInputChange('companyName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter company name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number *
            </label>
            <input
              type="tel"
              value={cardData.phoneNumber}
              onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="(555) 123-4567"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Website *
            </label>
            <input
              type="url"
              value={cardData.website}
              onChange={(e) => handleInputChange('website', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com"
            />
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="text-center">
        <button
          onClick={handleGenerateCard}
          disabled={isProcessing || !cardData.companyName || !cardData.phoneNumber || !cardData.website}
          className="btn-primary text-lg px-8 py-3"
        >
          {isProcessing ? 'Generating...' : config ? 'Generate Benefits Card' : 'Configure Template & Generate'}
        </button>
      </div>
    </div>
  )
}
