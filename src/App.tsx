import React, { useEffect } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Header } from '@/components/Header';
import { NodePalette } from '@/components/NodePalette';
import { Canvas } from '@/components/Canvas';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { ExecutionPanel } from '@/components/ExecutionPanel';
import { Toast } from '@/components/Toast';
import './styles/globals.css';

function App() {
  const { loadFromLocalStorage } = useWorkflowStore();

  // Load saved workflow on component mount
  useEffect(() => {
    loadFromLocalStorage();
  }, [loadFromLocalStorage]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd/Ctrl + Z for undo
      if ((event.metaKey || event.ctrlKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        useWorkflowStore.getState().undo();
      }
      
      // Cmd/Ctrl + Shift + Z or Cmd/Ctrl + Y for redo
      if (((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'Z') ||
          ((event.metaKey || event.ctrlKey) && event.key === 'y')) {
        event.preventDefault();
        useWorkflowStore.getState().redo();
      }
      
      // Cmd/Ctrl + S for save
      if ((event.metaKey || event.ctrlKey) && event.key === 's') {
        event.preventDefault();
        const name = prompt('Save workflow as:', useWorkflowStore.getState().workflow.name);
        if (name) {
          useWorkflowStore.getState().saveWorkflow(name);
        }
      }
      
      // Delete key for removing selected node
      if (event.key === 'Delete' || event.key === 'Backspace') {
        const { selectedNodeId, removeNode } = useWorkflowStore.getState();
        if (selectedNodeId) {
          removeNode(selectedNodeId);
        }
      }
      
      // Escape key to clear selection
      if (event.key === 'Escape') {
        useWorkflowStore.getState().selectNode(null);
      }
      
      // Plus key for zoom in
      if (event.key === '=' || event.key === '+') {
        event.preventDefault();
        const { canvasState, updateZoom } = useWorkflowStore.getState();
        updateZoom(canvasState.zoom + 25);
      }
      
      // Minus key for zoom out
      if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        const { canvasState, updateZoom } = useWorkflowStore.getState();
        updateZoom(canvasState.zoom - 25);
      }
      
      // Ctrl/Cmd + 0 for reset zoom
      if ((event.metaKey || event.ctrlKey) && event.key === '0') {
        event.preventDefault();
        useWorkflowStore.getState().updateZoom(100);
      }
      
      // F5 for execute workflow
      if (event.key === 'F5') {
        event.preventDefault();
        useWorkflowStore.getState().executeWorkflow();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toast = useWorkflowStore(state => state.toast);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <Header />
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Node Palette */}
        <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-3 border-b border-gray-200">
            <h2 className="font-semibold text-gray-800">Node Palette</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            <NodePalette />
          </div>
        </div>
        
        {/* Center - Canvas */}
        <div className="flex-1 relative">
          <Canvas />
        </div>
        
        {/* Right Panel - Properties & Execution */}
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
          <div className="flex-1 overflow-y-auto">
            <PropertiesPanel />
          </div>
          <div className="border-t border-gray-200">
            <ExecutionPanel />
          </div>
        </div>
      </div>
      
      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => useWorkflowStore.getState().hideToast()}
        />
      )}
    </div>
  );
}

export default App;