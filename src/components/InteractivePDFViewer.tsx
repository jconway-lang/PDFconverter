import { useEffect, useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`

interface Position {
  x: number
  y: number
  width: number
  height: number
}

interface LogoSelection extends Position {
  id: string
  scale: number
}

interface TextSelection extends Position {
  id: string
  field: 'phone' | 'website'
  fontSize: number
}

interface InteractivePDFViewerProps {
  file: File
  onConfigComplete: (logoPositions: LogoSelection[], textPositions: TextSelection[]) => void
  onCancel: () => void
}

export default function InteractivePDFViewer({ file, onConfigComplete, onCancel }: InteractivePDFViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [pdfDoc, setPdfDoc] = useState<any>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [scale, setScale] = useState(1.5)
  const [logoSelections, setLogoSelections] = useState<LogoSelection[]>([])
  const [textSelections, setTextSelections] = useState<TextSelection[]>([])
  const [selectionMode, setSelectionMode] = useState<'logo' | 'text'>('logo')
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null)
  const [currentSelection, setCurrentSelection] = useState<Position | null>(null)

  useEffect(() => {
    loadPDF()
  }, [file])

  useEffect(() => {
    if (pdfDoc) {
      renderPage()
    }
  }, [pdfDoc, currentPage, scale, logoSelections, textSelections])

  const loadPDF = async () => {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      setPdfDoc(pdf)
      setTotalPages(pdf.numPages)
    } catch (error) {
      console.error('Error loading PDF:', error)
      alert('Error loading PDF file')
    }
  }

  const renderPage = async () => {
    if (!pdfDoc || !canvasRef.current) return

    try {
      const page = await pdfDoc.getPage(currentPage)
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      const viewport = page.getViewport({ scale })
      canvas.width = viewport.width
      canvas.height = viewport.height

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise

      // Draw existing selections
      drawSelections(context, viewport)
    } catch (error) {
      console.error('Error rendering page:', error)
    }
  }

  const drawSelections = (context: CanvasRenderingContext2D, viewport: any) => {
    // Draw logo selections
    logoSelections.forEach((selection, index) => {
      context.strokeStyle = '#3b82f6'
      context.lineWidth = 2
      context.setLineDash([5, 5])
      context.strokeRect(selection.x, selection.y, selection.width, selection.height)
      
      // Draw label
      context.fillStyle = '#3b82f6'
      context.font = '12px Arial'
      context.fillText(`Logo ${index + 1} (${selection.scale}x)`, selection.x, selection.y - 5)
    })

    // Draw text selections
    textSelections.forEach((selection, index) => {
      context.strokeStyle = '#10b981'
      context.lineWidth = 2
      context.setLineDash([3, 3])
      context.strokeRect(selection.x, selection.y, selection.width, selection.height)
      
      // Draw label
      context.fillStyle = '#10b981'
      context.font = '12px Arial'
      context.fillText(`${selection.field} (${selection.fontSize}px)`, selection.x, selection.y - 5)
    })

    // Draw current selection being made
    if (currentSelection) {
      context.strokeStyle = selectionMode === 'logo' ? '#3b82f6' : '#10b981'
      context.lineWidth = 2
      context.setLineDash([8, 4])
      context.strokeRect(currentSelection.x, currentSelection.y, currentSelection.width, currentSelection.height)
    }
  }

  const getMousePos = (event: React.MouseEvent): { x: number; y: number } => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    }
  }

  const handleMouseDown = (event: React.MouseEvent) => {
    setIsDrawing(true)
    const pos = getMousePos(event)
    setDrawStart(pos)
    setCurrentSelection({ x: pos.x, y: pos.y, width: 0, height: 0 })
  }

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDrawing || !drawStart) return

    const pos = getMousePos(event)
    setCurrentSelection({
      x: Math.min(drawStart.x, pos.x),
      y: Math.min(drawStart.y, pos.y),
      width: Math.abs(pos.x - drawStart.x),
      height: Math.abs(pos.y - drawStart.y)
    })
  }

  const handleMouseUp = (event: React.MouseEvent) => {
    if (!isDrawing || !drawStart || !currentSelection) return

    const pos = getMousePos(event)
    const selection: Position = {
      x: Math.min(drawStart.x, pos.x),
      y: Math.min(drawStart.y, pos.y),
      width: Math.abs(pos.x - drawStart.x),
      height: Math.abs(pos.y - drawStart.y)
    }

    // Only add selection if it has reasonable size
    if (selection.width > 10 && selection.height > 10) {
      if (selectionMode === 'logo') {
        const newLogoSelection: LogoSelection = {
          ...selection,
          id: `logo-${Date.now()}`,
          scale: 1.0
        }
        setLogoSelections([...logoSelections, newLogoSelection])
      } else {
        const newTextSelection: TextSelection = {
          ...selection,
          id: `text-${Date.now()}`,
          field: 'phone',
          fontSize: 12
        }
        setTextSelections([...textSelections, newTextSelection])
      }
    }

    setIsDrawing(false)
    setDrawStart(null)
    setCurrentSelection(null)
  }

  const removeSelection = (id: string, type: 'logo' | 'text') => {
    if (type === 'logo') {
      setLogoSelections(logoSelections.filter(s => s.id !== id))
    } else {
      setTextSelections(textSelections.filter(s => s.id !== id))
    }
  }

  const updateLogoScale = (id: string, scale: number) => {
    setLogoSelections(logoSelections.map(s => 
      s.id === id ? { ...s, scale } : s
    ))
  }

  const updateTextField = (id: string, field: 'phone' | 'website') => {
    setTextSelections(textSelections.map(s => 
      s.id === id ? { ...s, field } : s
    ))
  }

  const updateFontSize = (id: string, fontSize: number) => {
    setTextSelections(textSelections.map(s => 
      s.id === id ? { ...s, fontSize } : s
    ))
  }

  const handleComplete = () => {
    onConfigComplete(logoSelections, textSelections)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Interactive Template Setup</h3>
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectionMode('logo')}
            className={`px-3 py-1 rounded ${selectionMode === 'logo' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            Select Logos
          </button>
          <button
            onClick={() => setSelectionMode('text')}
            className={`px-3 py-1 rounded ${selectionMode === 'text' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}
          >
            Select Text
          </button>
        </div>
      </div>

      <div className="flex space-x-6">
        {/* PDF Viewer */}
        <div className="flex-1">
          <div className="bg-white border rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                  className="btn-secondary"
                >
                  Previous
                </button>
                <span className="py-2 px-3">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage >= totalPages}
                  className="btn-secondary"
                >
                  Next
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <label className="text-sm">Zoom:</label>
                <select
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="border rounded px-2 py-1"
                >
                  <option value={0.5}>50%</option>
                  <option value={1.0}>100%</option>
                  <option value={1.5}>150%</option>
                  <option value={2.0}>200%</option>
                </select>
              </div>
            </div>

            <div 
              ref={containerRef}
              className="border rounded overflow-auto bg-gray-100"
              style={{ maxHeight: '600px' }}
            >
              <canvas
                ref={canvasRef}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                style={{ cursor: 'crosshair' }}
              />
            </div>

            <div className="mt-4 text-sm text-gray-600">
              <p>💡 <strong>Instructions:</strong></p>
              <p>• Click and drag to select logo areas (blue) or text areas (green)</p>
              <p>• Use the controls below to adjust settings for each selection</p>
            </div>
          </div>
        </div>

        {/* Selection Controls */}
        <div className="w-80 space-y-4">
          {/* Logo Selections */}
          {logoSelections.length > 0 && (
            <div className="card">
              <h4 className="font-semibold mb-3">Logo Selections ({logoSelections.length})</h4>
              <div className="space-y-3">
                {logoSelections.map((selection, index) => (
                  <div key={selection.id} className="border rounded p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Logo {index + 1}</span>
                      <button
                        onClick={() => removeSelection(selection.id, 'logo')}
                        className="text-red-600 hover:text-red-800"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs text-gray-600">Scale:</label>
                        <input
                          type="range"
                          min="0.1"
                          max="3"
                          step="0.1"
                          value={selection.scale}
                          onChange={(e) => updateLogoScale(selection.id, parseFloat(e.target.value))}
                          className="w-full"
                        />
                        <span className="text-xs text-gray-500">{selection.scale}x</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Text Selections */}
          {textSelections.length > 0 && (
            <div className="card">
              <h4 className="font-semibold mb-3">Text Selections ({textSelections.length})</h4>
              <div className="space-y-3">
                {textSelections.map((selection, index) => (
                  <div key={selection.id} className="border rounded p-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">Text {index + 1}</span>
                      <button
                        onClick={() => removeSelection(selection.id, 'text')}
                        className="text-red-600 hover:text-red-800"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs text-gray-600">Field:</label>
                        <select
                          value={selection.field}
                          onChange={(e) => updateTextField(selection.id, e.target.value as 'phone' | 'website')}
                          className="w-full text-sm border rounded px-2 py-1"
                        >
                          <option value="phone">Phone Number</option>
                          <option value="website">Website</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600">Font Size:</label>
                        <input
                          type="number"
                          min="8"
                          max="72"
                          value={selection.fontSize}
                          onChange={(e) => updateFontSize(selection.id, parseInt(e.target.value))}
                          className="w-full text-sm border rounded px-2 py-1"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button
          onClick={handleComplete}
          disabled={logoSelections.length === 0 && textSelections.length === 0}
          className="btn-primary"
        >
          Use Configuration ({logoSelections.length} logos, {textSelections.length} text areas)
        </button>
      </div>
    </div>
  )
}
