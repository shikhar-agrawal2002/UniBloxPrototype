import React, { useState, useEffect, useMemo } from 'react';
import { UploadCloud, CheckCircle, AlertOctagon, FileSpreadsheet, Play, Download } from 'lucide-react';
import { MappingRow } from './components/MappingRow';
import { ReviewPanel } from './components/ReviewPanel';
import { ProgressBar } from './components/ProgressBar';
import { generateMappings } from './services/geminiService';
import { CANONICAL_FIELDS, MOCK_UPLOAD_DATA } from './constants';
import { MappingState, MappingProposal } from './types';

function App() {
  const [appState, setAppState] = useState<MappingState>('upload');
  const [mappings, setMappings] = useState<MappingProposal[]>([]);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  
  // Validation State
  const validationErrors = useMemo(() => {
    const errors: string[] = [];
    
    // Check required fields
    const mappedTargetIds = new Set(mappings.map(m => m.targetFieldId).filter(Boolean));
    const missingRequired = CANONICAL_FIELDS.filter(f => f.required && !mappedTargetIds.has(f.id));
    
    if (missingRequired.length > 0) {
      errors.push(`Missing required fields: ${missingRequired.map(f => f.label).join(', ')}`);
    }

    // Check low confidence confirmations
    const unconfirmedLowConfidence = mappings.filter(m => 
      m.targetFieldId !== null && 
      m.confidence < 0.5 && 
      !m.isConfirmed
    );

    if (unconfirmedLowConfidence.length > 0) {
      errors.push(`${unconfirmedLowConfidence.length} low-confidence mappings need review.`);
    }

    return errors;
  }, [mappings]);

  const handleUpload = () => {
    setAppState('analyzing');
    // Simulate processing delay then call Gemini
    setTimeout(async () => {
      const generated = await generateMappings(MOCK_UPLOAD_DATA);
      setMappings(generated);
      setAppState('review');
      if (MOCK_UPLOAD_DATA.length > 0) {
        setSelectedSourceId(MOCK_UPLOAD_DATA[0].id);
      }
    }, 2500);
  };

  const handleUpdateMapping = (sourceId: string, targetId: string | null) => {
    setMappings(prev => prev.map(m => {
      if (m.sourceColumnId === sourceId) {
        return {
          ...m,
          targetFieldId: targetId,
          confidence: 1.0, // Manual override is 100% confidence
          layer: 'Manual',
          reasoning: 'Manually mapped by user',
          isConfirmed: true
        };
      }
      return m;
    }));
  };

  const handleConfirmMapping = (sourceId: string) => {
    setMappings(prev => prev.map(m => 
      m.sourceColumnId === sourceId ? { ...m, isConfirmed: true } : m
    ));
  };

  const handleApprove = () => {
    if (validationErrors.length === 0) {
      setAppState('success');
    }
  };

  const selectedSource = MOCK_UPLOAD_DATA.find(s => s.id === selectedSourceId) || null;
  const selectedMapping = mappings.find(m => m.sourceColumnId === selectedSourceId) || null;
  const selectedTarget = CANONICAL_FIELDS.find(t => t.id === selectedMapping?.targetFieldId) || null;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <FileSpreadsheet size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AI Mapping Copilot</h1>
              <p className="text-xs text-gray-500">Insurance Operations • v2.0 Beta</p>
            </div>
          </div>
          {appState === 'review' && (
             <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">client_upload_feb26.csv</span>
                <button 
                  disabled={validationErrors.length > 0}
                  onClick={handleApprove}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    validationErrors.length > 0 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-green-600 text-white hover:bg-green-700 shadow-sm'
                  }`}
                >
                  <CheckCircle size={16} />
                  <span>Approve & Export</span>
                </button>
             </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6">
        
        {/* State: Upload */}
        {appState === 'upload' && (
          <div className="flex flex-col items-center justify-center h-[60vh] bg-white rounded-xl shadow-sm border border-gray-200 border-dashed border-2">
             <div className="bg-blue-50 p-6 rounded-full mb-6">
               <UploadCloud size={48} className="text-blue-600" />
             </div>
             <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Employee Data</h2>
             <p className="text-gray-500 mb-8 max-w-md text-center">
               Drag and drop your CSV or Excel file here. We'll attempt to automatically map fields using the new Gemini 2.5 engine.
             </p>
             <button 
               onClick={handleUpload}
               className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition shadow-lg flex items-center space-x-2"
             >
               <Play size={18} />
               <span>Start Analysis</span>
             </button>
          </div>
        )}

        {/* State: Analyzing */}
        {appState === 'analyzing' && (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <ProgressBar />
          </div>
        )}

        {/* State: Review */}
        {appState === 'review' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex h-[calc(100vh-140px)] overflow-hidden">
            
            {/* Left: Mapping Table */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="font-semibold text-gray-700">Column Mapping</h3>
                <span className="text-xs bg-white px-2 py-1 border rounded text-gray-500">
                  {mappings.filter(m => m.targetFieldId).length} / {MOCK_UPLOAD_DATA.length} Columns Mapped
                </span>
              </div>
              
              {/* Validation Errors Banner */}
              {validationErrors.length > 0 && (
                <div className="bg-red-50 border-b border-red-100 px-6 py-3">
                  <div className="flex items-start space-x-2">
                    <AlertOctagon className="text-red-600 w-5 h-5 flex-shrink-0" />
                    <div className="text-sm text-red-700">
                      <p className="font-semibold">Action Required:</p>
                      <ul className="list-disc list-inside mt-1">
                        {validationErrors.map((err, idx) => <li key={idx}>{err}</li>)}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex-1 overflow-y-auto">
                {MOCK_UPLOAD_DATA.map(source => {
                  const mapping = mappings.find(m => m.sourceColumnId === source.id);
                  if (!mapping) return null;
                  
                  return (
                    <MappingRow 
                      key={source.id}
                      source={source}
                      mapping={mapping}
                      targets={CANONICAL_FIELDS}
                      onUpdate={handleUpdateMapping}
                      onSelect={() => setSelectedSourceId(source.id)}
                      isSelected={selectedSourceId === source.id}
                      onConfirm={handleConfirmMapping}
                    />
                  );
                })}
              </div>
            </div>

            {/* Right: Context Panel */}
            <div className="w-96 flex-shrink-0">
              <ReviewPanel 
                source={selectedSource}
                mapping={selectedMapping}
                target={selectedTarget}
              />
            </div>
          </div>
        )}

        {/* State: Success */}
        {appState === 'success' && (
          <div className="flex flex-col items-center justify-center h-[60vh] bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="bg-green-100 p-6 rounded-full mb-6">
              <CheckCircle size={64} className="text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Mapping Approved!</h2>
            <p className="text-gray-500 mb-8 text-center max-w-md">
              The canonical data has been validated and is ready for the core system. An audit log has been generated.
            </p>
            <div className="flex space-x-4">
              <button 
                onClick={() => window.location.reload()}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
              >
                Map Another File
              </button>
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center space-x-2">
                <Download size={18} />
                <span>Download Result</span>
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}

export default App;