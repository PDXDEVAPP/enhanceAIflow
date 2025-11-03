import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { NODE_TYPES } from '@/types/workflow';
import { Settings, Trash2, Copy, RotateCcw } from 'lucide-react';

export function PropertiesPanel() {
  const { 
    workflow, 
    selectedNodeId, 
    updateNode, 
    removeNode, 
    duplicateNode,
  } = useWorkflowStore();

  const selectedNode = workflow.nodes.find(n => n.id === selectedNodeId);
  const nodeType = selectedNode ? NODE_TYPES.find(nt => nt.id === selectedNode.type) : null;

  if (!selectedNode || !nodeType) {
    return (
      <div className="p-4">
        <div className="text-center text-gray-500">
          <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <h3 className="font-medium mb-1">No Node Selected</h3>
          <p className="text-sm">Select a node to view and edit its properties</p>
        </div>
        
        <div className="mt-6">
          <h4 className="font-medium text-sm text-gray-700 mb-3">Node Types</h4>
          <div className="space-y-2">
            {NODE_TYPES.map((type) => (
              <div
                key={type.id}
                className="flex items-center space-x-3 p-2 border border-gray-200 rounded-lg"
              >
                <span className="text-sm">{type.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{type.name}</div>
                  <div className="text-xs text-gray-500">{type.description}</div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  type.category === 'trigger' ? 'bg-blue-100 text-blue-700' :
                  type.category === 'input' ? 'bg-green-100 text-green-700' :
                  type.category === 'ai' ? 'bg-purple-100 text-purple-700' :
                  type.category === 'action' ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {type.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleConfigChange = (key: string, value: any) => {
    updateNode(selectedNode.id, {
      config: {
        ...selectedNode.config,
        [key]: value,
      },
    });
  };

  const handleNameChange = (name: string) => {
    updateNode(selectedNode.id, { name });
  };

  const handleRemove = () => {
    if (confirm(`Are you sure you want to remove "${selectedNode.name}"?`)) {
      removeNode(selectedNode.id);
    }
  };

  const handleDuplicate = () => {
    duplicateNode(selectedNode.id);
  };

  const renderConfigField = (key: string, value: any, fieldType: string) => {
    switch (fieldType) {
      case 'text':
      case 'number':
        return (
          <input
            type={fieldType}
            value={value || ''}
            onChange={(e) => handleConfigChange(key, fieldType === 'number' ? Number(e.target.value) : e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        );
      
      case 'boolean':
        return (
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleConfigChange(key, e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">
              {value ? 'Enabled' : 'Disabled'}
            </span>
          </label>
        );
      
      case 'select':
        const options = getSelectOptions(key);
        return (
          <select
            value={value || ''}
            onChange={(e) => handleConfigChange(key, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );
      
      case 'textarea':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => handleConfigChange(key, e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        );
      
      case 'json':
        return (
          <textarea
            value={typeof value === 'object' ? JSON.stringify(value, null, 2) : value || ''}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                handleConfigChange(key, parsed);
              } catch {
                // Invalid JSON, don't update
              }
            }}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none font-mono"
          />
        );
      
      default:
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleConfigChange(key, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        );
    }
  };

  const getFieldType = (key: string): string => {
    // Map common config keys to input types
    const typeMap: { [key: string]: string } = {
      'multiline': 'boolean',
      'required': 'boolean',
      'min': 'number',
      'max': 'number',
      'step': 'number',
      'temperature': 'number',
      'maxTokens': 'number',
      'timeout': 'number',
      'maxIterations': 'number',
      'method': 'select',
      'model': 'select',
      'condition': 'select',
      'operator': 'select',
      'template': 'select',
      'type': 'select',
      'iterator': 'select',
      'systemPrompt': 'textarea',
      'placeholder': 'text',
      'label': 'text',
      'url': 'text',
      'to': 'text',
      'subject': 'text',
      'body': 'textarea',
      'value': 'text',
      'path': 'text',
      'headers': 'json',
      'response': 'select',
    };
    
    return typeMap[key] || 'text';
  };

  const getSelectOptions = (key: string) => {
    switch (key) {
      case 'method':
        return [
          { value: 'GET', label: 'GET' },
          { value: 'POST', label: 'POST' },
          { value: 'PUT', label: 'PUT' },
          { value: 'DELETE', label: 'DELETE' },
          { value: 'PATCH', label: 'PATCH' },
        ];
      
      case 'model':
        return [
          { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
          { value: 'gpt-4', label: 'GPT-4' },
          { value: 'text-embedding-ada-002', label: 'Embedding ADA-002' },
        ];
      
      case 'condition':
        return [
          { value: 'equals', label: 'Equals' },
          { value: 'not_equals', label: 'Not Equals' },
          { value: 'contains', label: 'Contains' },
          { value: 'not_contains', label: 'Not Contains' },
          { value: 'greater_than', label: 'Greater Than' },
          { value: 'less_than', label: 'Less Than' },
        ];
      
      case 'operator':
        return [
          { value: '==', label: 'Equals (==)' },
          { value: '===', label: 'Strict Equals (===)' },
          { value: '!=', label: 'Not Equals (!=)' },
          { value: '!==', label: 'Strict Not Equals (!==)' },
          { value: '>', label: 'Greater Than (>)' },
          { value: '<', label: 'Less Than (<)' },
          { value: '>=', label: 'Greater Than or Equal (>=)' },
          { value: '<=', label: 'Less Than or Equal (<=)' },
        ];
      
      case 'type':
        return [
          { value: 'for', label: 'For Loop' },
          { value: 'while', label: 'While Loop' },
          { value: 'foreach', label: 'For Each' },
        ];
      
      case 'template':
        return [
          { value: 'basic', label: 'Basic' },
          { value: 'html', label: 'HTML' },
          { value: 'text', label: 'Text Only' },
        ];
      
      case 'response':
        return [
          { value: 'json', label: 'JSON' },
          { value: 'text', label: 'Text' },
          { value: 'xml', label: 'XML' },
        ];
      
      default:
        return [];
    }
  };

  const renderFieldLabel = (key: string) => {
    const label = key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace(/([a-z])([A-Z])/g, '$1 $2');
    
    return label;
  };

  return (
    <div className="p-4 border-b border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Properties</h3>
        <div className="flex items-center space-x-1">
          <button
            onClick={handleDuplicate}
            className="p-1 hover:bg-gray-100 rounded"
            title="Duplicate Node"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            onClick={handleRemove}
            className="p-1 hover:bg-red-100 text-red-600 rounded"
            title="Remove Node"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Node Info */}
      <div className="mb-4">
        <div className="flex items-center space-x-3 mb-3">
          <span className="text-lg">{nodeType.icon}</span>
          <div>
            <div className="font-medium text-gray-900">{nodeType.name}</div>
            <div className="text-sm text-gray-500">{nodeType.description}</div>
          </div>
        </div>

        <div className="flex items-center space-x-2 mb-3">
          <span className={`px-2 py-1 text-xs rounded-full ${
            nodeType.category === 'trigger' ? 'bg-blue-100 text-blue-700' :
            nodeType.category === 'input' ? 'bg-green-100 text-green-700' :
            nodeType.category === 'ai' ? 'bg-purple-100 text-purple-700' :
            nodeType.category === 'action' ? 'bg-orange-100 text-orange-700' :
            'bg-gray-100 text-gray-700'
          }`}>
            {nodeType.category}
          </span>
          <span className="text-xs text-gray-500">
            {nodeType.inputs.length} input{nodeType.inputs.length !== 1 ? 's' : ''}, {nodeType.outputs.length} output{nodeType.outputs.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Node Name */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Node Name
        </label>
        <input
          type="text"
          value={selectedNode.name}
          onChange={(e) => handleNameChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Configuration Fields */}
      {Object.entries(selectedNode.config).length > 0 && (
        <div className="mb-4">
          <h4 className="font-medium text-sm text-gray-700 mb-3">Configuration</h4>
          <div className="space-y-4">
            {Object.entries(selectedNode.config).map(([key, value]) => (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {renderFieldLabel(key)}
                </label>
                {renderConfigField(key, value, getFieldType(key))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Port Information */}
      <div className="mb-4">
        <h4 className="font-medium text-sm text-gray-700 mb-3">Ports</h4>
        
        {nodeType.inputs.length > 0 && (
          <div className="mb-3">
            <h5 className="text-xs font-medium text-gray-600 mb-2">Inputs</h5>
            <div className="space-y-1">
              {nodeType.inputs.map((input) => (
                <div key={input.id} className="flex items-center justify-between text-sm">
                  <span>{input.name}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-500">{input.type}</span>
                    {input.required && (
                      <span className="text-xs text-red-500">*</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {nodeType.outputs.length > 0 && (
          <div>
            <h5 className="text-xs font-medium text-gray-600 mb-2">Outputs</h5>
            <div className="space-y-1">
              {nodeType.outputs.map((output) => (
                <div key={output.id} className="flex items-center justify-between text-sm">
                  <span>{output.name}</span>
                  <span className="text-xs text-gray-500">{output.type}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Position Information */}
      <div className="text-xs text-gray-500">
        Position: ({selectedNode.position.x}, {selectedNode.position.y})
      </div>
    </div>
  );
}