import React, { useState, useEffect } from 'react';
import { TemplateConfig } from '../services/PDFService';

interface TemplateConfigProps {
  templateFile: File;
  onConfigComplete: (config: TemplateConfig) => void;
  onBack: () => void;
}

const TemplateConfigComponent: React.FC<TemplateConfigProps> = ({
  templateFile,
  onConfigComplete,
  onBack
}) => {
  const [config, setConfig] = useState<TemplateConfig>({});
  const [availableFields, setAvailableFields] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTemplateFields();
  }, [templateFile]);

  const loadTemplateFields = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Import PDFService dynamically to avoid SSR issues
      const { PDFService } = await import('../services/PDFService');
      const pdfService = new PDFService();
      
      const detectedConfig = await pdfService.loadTemplate(templateFile);
      setConfig(detectedConfig);

      // Get all available fields
      const arrayBuffer = await templateFile.arrayBuffer();
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(arrayBuffer);
      const form = doc.getForm();
      const fields = form.getFields();
      const fieldNames = fields.map(field => field.getName());
      setAvailableFields(fieldNames);

    } catch (err) {
      console.error('Error loading template:', err);
      setError('Failed to load template. Please ensure it\'s a valid PDF with form fields.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (fieldType: keyof TemplateConfig, value: string) => {
    setConfig(prev => ({
      ...prev,
      [fieldType]: value
    }));
  };

  const handleContinue = () => {
    // Validate that at least one field is mapped
    if (!config.phoneField && !config.websiteField && !config.companyField) {
      setError('Please map at least one field (Phone, Website, or Company Name)');
      return;
    }
    onConfigComplete(config);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading template and detecting form fields...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center">
            <div className="text-red-600 mb-4">
              <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Template Error</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={onBack}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Configure Template Fields</h2>
        <p className="text-gray-600">
          Map the form fields in your PDF template to the company data
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Template: {templateFile.name}</h3>
          <p className="text-sm text-gray-600 mb-4">
            Available form fields: {availableFields.length > 0 ? availableFields.join(', ') : 'None detected'}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number Field
            </label>
            <select
              value={config.phoneField || ''}
              onChange={(e) => handleFieldChange('phoneField', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a field...</option>
              {availableFields.map(field => (
                <option key={field} value={field}>{field}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Website Field
            </label>
            <select
              value={config.websiteField || ''}
              onChange={(e) => handleFieldChange('websiteField', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a field...</option>
              {availableFields.map(field => (
                <option key={field} value={field}>{field}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name Field
            </label>
            <select
              value={config.companyField || ''}
              onChange={(e) => handleFieldChange('companyField', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a field...</option>
              {availableFields.map(field => (
                <option key={field} value={field}>{field}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Logo Field (Optional)
            </label>
            <select
              value={config.logoField || ''}
              onChange={(e) => handleFieldChange('logoField', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a field...</option>
              {availableFields.map(field => (
                <option key={field} value={field}>{field}</option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="flex justify-between mt-6">
          <button
            onClick={onBack}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            ← Back
          </button>
          <button
            onClick={handleContinue}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Continue to Data Entry →
          </button>
        </div>
      </div>
    </div>
  );
};

export default TemplateConfigComponent;
