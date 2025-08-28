import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

interface FileUploadProps {
  onFileSelect: (file: File) => void
  accept?: string
  label?: string
  description?: string
}

export default function FileUpload({ 
  onFileSelect, 
  accept = "*", 
  label = "Upload File",
  description = "Drag and drop a file here, or click to browse"
}: FileUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0])
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept ? { [accept]: [] } : undefined,
    multiple: false
  })

  return (
    <div
      {...getRootProps()}
      className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
        isDragActive
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 hover:border-gray-400'
      }`}
    >
      <input {...getInputProps()} />
      <div className="space-y-4">
        <div className="text-6xl text-gray-400">📄</div>
        <h3 className="text-xl font-semibold text-gray-900">{label}</h3>
        <p className="text-gray-600">{description}</p>
        {isDragActive && (
          <p className="text-blue-600 font-medium">Drop the file here...</p>
        )}
      </div>
    </div>
  )
}
