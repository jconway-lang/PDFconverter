import { useState } from 'react'
import FileUpload from './components/FileUpload'
import PDFProcessor from './components/PDFProcessor'

type Mode = 'upload' | 'process'

interface TemplateData {
  file: File
  name: string
}

function App() {
  const [mode, setMode] = useState<Mode>('upload')
  const [templateData, setTemplateData] = useState<TemplateData | null>(null)

  const handleTemplateUpload = (file: File) => {
    setTemplateData({
      file,
      name: file.name
    })
    setMode('process')
  }

  const handleBackToUpload = () => {
    setTemplateData(null)
    setMode('upload')
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Benefits Card Generator
          </h1>
          <p className="text-gray-600">
            Upload your template and generate personalized benefits cards
          </p>
        </header>

        {mode === 'upload' && (
          <div className="card">
            <h2 className="text-2xl font-semibold mb-6">Step 1: Upload Template</h2>
            <FileUpload
              onFileSelect={handleTemplateUpload}
              accept=".pdf"
              label="Upload PDF Template"
              description="Drag and drop your PDF template here, or click to browse"
            />
          </div>
        )}

        {mode === 'process' && templateData && (
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Step 2: Generate Cards</h2>
              <button
                onClick={handleBackToUpload}
                className="btn-secondary"
              >
                ← Back to Upload
              </button>
            </div>
            <PDFProcessor templateFile={templateData.file} />
          </div>
        )}
      </div>
    </div>
  )
}

export default App
