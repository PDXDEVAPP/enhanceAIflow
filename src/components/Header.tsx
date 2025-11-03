import React from 'react';
import { 
  Play, 
  Square, 
  Save, 
  Download, 
  Upload, 
  FolderOpen,
  FileText,
  Settings,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Grid3X3,
  Grid2X2
} from 'lucide-react';
import { useWorkflowStore } from '@/store/workflowStore';
import { downloadJSON, loadJSONFile } from '@/utils/helpers';

export function Header() {
  const {
    workflow,
    executionState,
    canvasState,
    history,
    isModified,
    executeWorkflow,
    stopExecution,
    saveWorkflow,
    undo,
    redo,
    updateZoom,
    toggleGrid,
    newWorkflow,
    loadExampleWorkflow,
    validateCurrentWorkflow,
  } = useWorkflowStore();

  const handleSave = () => {
    const name = prompt('Save workflow as:', workflow.name);
    if (name) {
      saveWorkflow(name);
    }
  };

  const handleExport = () => {
    downloadJSON(workflow, `${workflow.name}.json`);
  };

  const handleImport = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        try {
          const data = await loadJSONFile(file);
          useWorkflowStore.getState().loadWorkflow(data);
        } catch (error) {
          alert('Failed to load workflow file');
        }
      }
    };
    input.click();
  };

  const handleNewWorkflow = () => {
    if (isModified && !confirm('You have unsaved changes. Are you sure you want to create a new workflow?')) {
      return;
    }
    newWorkflow();
  };

  const handleLoadExample = (workflowId: string) => {
    if (isModified && !confirm('You have unsaved changes. Are you sure you want to load an example workflow?')) {
      return;
    }
    loadExampleWorkflow(workflowId);
  };

  const validation = validateCurrentWorkflow();

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
      {/* Left Section - Logo & Title */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-gray-800">AI Workflow Builder</h1>
        </div>
        
        <div className="text-sm text-gray-500">
          {workflow.name}
          {isModified && <span className="text-orange-500 ml-1">•</span>}
        </div>
      </div>

      {/* Center Section - Actions */}
      <div className="flex items-center space-x-1">
        {/* Workflow Actions */}
        <div className="flex items-center space-x-1 mr-4">
          <button
            onClick={handleNewWorkflow}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="New Workflow (Ctrl+N)"
          >
            <FileText className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleSave}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Save Workflow (Ctrl+S)"
          >
            <Save className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleExport}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Export Workflow"
          >
            <Download className="w-4 h-4" />
          </button>
          
          <button
            onClick={handleImport}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Import Workflow"
          >
            <Upload className="w-4 h-4" />
          </button>
        </div>

        {/* History Actions */}
        <div className="flex items-center space-x-1 mr-4">
          <button
            onClick={undo}
            disabled={history.past.length === 0}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Undo (Ctrl+Z)"
          >
            <Undo className="w-4 h-4" />
          </button>
          
          <button
            onClick={redo}
            disabled={history.future.length === 0}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Redo (Ctrl+Y)"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Canvas Controls */}
        <div className="flex items-center space-x-1 mr-4">
          <button
            onClick={() => updateZoom(canvasState.zoom - 25)}
            disabled={canvasState.zoom <= 25}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom Out (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          
          <span className="px-2 text-sm text-gray-600 min-w-[4rem] text-center">
            {canvasState.zoom}%
          </span>
          
          <button
            onClick={() => updateZoom(canvasState.zoom + 25)}
            disabled={canvasState.zoom >= 200}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom In (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          
          <button
            onClick={toggleGrid}
            className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${
              useWorkflowStore.getState().showGrid ? 'bg-blue-50 text-blue-600' : ''
            }`}
            title="Toggle Grid"
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
        </div>

        {/* Execution Controls */}
        <div className="flex items-center space-x-1">
          {executionState.isExecuting ? (
            <button
              onClick={stopExecution}
              className="flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Square className="w-4 h-4" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              onClick={executeWorkflow}
              disabled={!validation.isValid}
              className="flex items-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Execute Workflow (F5)"
            >
              <Play className="w-4 h-4" />
              <span>Execute</span>
            </button>
          )}
        </div>
      </div>

      {/* Right Section - Status */}
      <div className="flex items-center space-x-4">
        {/* Validation Status */}
        {validation.errors.length > 0 && (
          <div className="flex items-center space-x-2 text-red-600">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span className="text-sm">{validation.errors.length} error(s)</span>
          </div>
        )}
        
        {validation.warnings.length > 0 && validation.errors.length === 0 && (
          <div className="flex items-center space-x-2 text-yellow-600">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <span className="text-sm">{validation.warnings.length} warning(s)</span>
          </div>
        )}
        
        {validation.isValid && (
          <div className="flex items-center space-x-2 text-green-600">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm">Valid</span>
          </div>
        )}
        
        {/* Execution Status */}
        {executionState.isExecuting && (
          <div className="flex items-center space-x-2 text-blue-600">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span className="text-sm">Executing...</span>
          </div>
        )}
        
        {/* Example Workflows Dropdown */}
        <div className="relative">
          <button
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Load Example Workflow"
          >
            <FolderOpen className="w-4 h-4" />
          </button>
          
          <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-48">
            <div className="p-2 border-b border-gray-100">
              <h3 className="font-medium text-sm text-gray-800">Example Workflows</h3>
            </div>
            <div className="py-1">
              <button
                onClick={() => handleLoadExample('rag-ingestion')}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                RAG Document Ingestion
              </button>
              <button
                onClick={() => handleLoadExample('rag-chat')}
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
              >
                RAG Chat Assistant
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}