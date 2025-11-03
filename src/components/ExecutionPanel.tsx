import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { Play, Square, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { formatDate } from '@/utils/helpers';

export function ExecutionPanel() {
  const { 
    workflow,
    executionState,
    validateCurrentWorkflow,
    executeWorkflow,
    stopExecution,
  } = useWorkflowStore();

  const validation = validateCurrentWorkflow();
  const isExecuting = executionState.isExecuting;

  const handleExecute = () => {
    executeWorkflow();
  };

  const handleStop = () => {
    stopExecution();
  };

  const getNodeStatus = (nodeId: string) => {
    if (!isExecuting) return 'idle';
    if (executionState.currentNodeId === nodeId) return 'executing';
    if (executionState.completedNodes.includes(nodeId)) return 'completed';
    return 'pending';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'executing':
        return <Clock className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'executing':
        return 'text-blue-600 bg-blue-50';
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'error':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="p-4">
      {/* Execution Controls */}
      <div className="mb-4">
        <h3 className="font-semibold text-gray-800 mb-3">Execution</h3>
        
        <div className="space-y-3">
          <button
            onClick={isExecuting ? handleStop : handleExecute}
            disabled={!validation.isValid && !isExecuting}
            className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              isExecuting
                ? 'bg-red-600 text-white hover:bg-red-700'
                : validation.isValid
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isExecuting ? (
              <>
                <Square className="w-4 h-4" />
                <span>Stop Execution</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Execute Workflow</span>
              </>
            )}
          </button>

          {/* Validation Status */}
          <div className="text-xs text-gray-600">
            {validation.isValid ? (
              <div className="flex items-center space-x-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span>Workflow is valid</span>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="flex items-center space-x-2 text-red-600">
                  <XCircle className="w-4 h-4" />
                  <span>{validation.errors.length} error(s) found</span>
                </div>
                {validation.errors.map((error, index) => (
                  <div key={index} className="ml-6 text-red-500 text-xs">
                    • {error.message}
                  </div>
                ))}
              </div>
            )}
            
            {validation.warnings.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex items-center space-x-2 text-yellow-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{validation.warnings.length} warning(s)</span>
                </div>
                {validation.warnings.slice(0, 3).map((warning, index) => (
                  <div key={index} className="ml-6 text-yellow-600 text-xs">
                    • {warning.message}
                  </div>
                ))}
                {validation.warnings.length > 3 && (
                  <div className="ml-6 text-yellow-600 text-xs">
                    ...and {validation.warnings.length - 3} more
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Execution Status */}
      {isExecuting && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2 text-blue-700">
            <Clock className="w-4 h-4 animate-spin" />
            <span className="font-medium">Executing Workflow...</span>
          </div>
          {executionState.currentNodeId && (
            <div className="mt-2 text-sm text-blue-600">
              Current: {workflow.nodes.find(n => n.id === executionState.currentNodeId)?.name || 'Unknown'}
            </div>
          )}
        </div>
      )}

      {/* Node Execution Status */}
      <div className="mb-4">
        <h4 className="font-medium text-sm text-gray-700 mb-3">Node Status</h4>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {workflow.nodes.map((node) => {
            const status = getNodeStatus(node.id);
            return (
              <div
                key={node.id}
                className={`flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                  status === 'executing' ? 'bg-blue-50 border border-blue-200' :
                  status === 'completed' ? 'bg-green-50 border border-green-200' :
                  status === 'error' ? 'bg-red-50 border border-red-200' :
                  'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex-shrink-0">
                  {getStatusIcon(status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium truncate ${
                    status === 'executing' ? 'text-blue-700' :
                    status === 'completed' ? 'text-green-700' :
                    status === 'error' ? 'text-red-700' :
                    'text-gray-700'
                  }`}>
                    {node.name}
                  </div>
                  <div className={`text-xs ${
                    status === 'executing' ? 'text-blue-600' :
                    status === 'completed' ? 'text-green-600' :
                    status === 'error' ? 'text-red-600' :
                    'text-gray-500'
                  }`}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Workflow Statistics */}
      <div className="mb-4">
        <h4 className="font-medium text-sm text-gray-700 mb-3">Statistics</h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="text-center p-2 bg-gray-50 rounded">
            <div className="font-semibold text-gray-900">{workflow.nodes.length}</div>
            <div className="text-gray-500">Nodes</div>
          </div>
          <div className="text-center p-2 bg-gray-50 rounded">
            <div className="font-semibold text-gray-900">{workflow.connections.length}</div>
            <div className="text-gray-500">Connections</div>
          </div>
        </div>
      </div>

      {/* Workflow Info */}
      <div className="text-xs text-gray-500 space-y-1">
        <div>Created: {formatDate(workflow.createdAt)}</div>
        <div>Updated: {formatDate(workflow.updatedAt)}</div>
      </div>
    </div>
  );
}