import React from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { NODE_TYPES } from '@/types/workflow';
import { cn } from '@/utils/cn';

interface NodeCategoryProps {
  title: string;
  nodes: typeof NODE_TYPES;
  onNodeDragStart: (e: React.DragEvent, nodeType: string) => void;
}

function NodeCategory({ title, nodes, onNodeDragStart }: NodeCategoryProps) {
  return (
    <div className="mb-4">
      <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
        {title}
      </h3>
      <div className="px-2 space-y-1">
        {nodes.map((nodeType) => (
          <div
            key={nodeType.id}
            draggable
            onDragStart={(e) => onNodeDragStart(e, nodeType.id)}
            className={cn(
              "palette-item group cursor-grab active:cursor-grabbing",
              "flex items-center space-x-3 p-3 border border-gray-200 rounded-lg",
              "hover:bg-gray-50 hover:border-gray-300 transition-all",
              "hover:shadow-sm"
            )}
            title={nodeType.description}
          >
            <div className="text-lg flex-shrink-0">
              {nodeType.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm text-gray-900 group-hover:text-gray-700">
                {nodeType.name}
              </div>
              <div className="text-xs text-gray-500 truncate">
                {nodeType.description}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NodePalette() {
  const { addNode } = useWorkflowStore();

  const handleNodeDragStart = (e: React.DragEvent, nodeType: string) => {
    e.dataTransfer.setData('application/json', JSON.stringify({
      type: 'node',
      nodeType,
    }));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const triggerNodes = NODE_TYPES.filter(n => n.category === 'trigger');
  const inputNodes = NODE_TYPES.filter(n => n.category === 'input');
  const aiNodes = NODE_TYPES.filter(n => n.category === 'ai');
  const actionNodes = NODE_TYPES.filter(n => n.category === 'action');
  const controlNodes = NODE_TYPES.filter(n => n.category === 'control');

  return (
    <div className="p-3">
      <div className="text-xs text-gray-500 mb-4">
        Drag nodes onto the canvas to build your workflow
      </div>
      
      <NodeCategory 
        title="Triggers" 
        nodes={triggerNodes} 
        onNodeDragStart={handleNodeDragStart} 
      />
      
      <NodeCategory 
        title="Inputs" 
        nodes={inputNodes} 
        onNodeDragStart={handleNodeDragStart} 
      />
      
      <NodeCategory 
        title="AI Models" 
        nodes={aiNodes} 
        onNodeDragStart={handleNodeDragStart} 
      />
      
      <NodeCategory 
        title="Actions" 
        nodes={actionNodes} 
        onNodeDragStart={handleNodeDragStart} 
      />
      
      <NodeCategory 
        title="Control Flow" 
        nodes={controlNodes} 
        onNodeDragStart={handleNodeDragStart} 
      />

      <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-medium text-sm text-blue-800 mb-2">💡 Quick Start</h4>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• Drag nodes from the palette</li>
          <li>• Connect nodes by dragging from output to input ports</li>
          <li>• Click nodes to configure them</li>
          <li>• Press F5 or click Execute to run</li>
        </ul>
      </div>

      <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
        <h4 className="font-medium text-sm text-gray-700 mb-2">⌨️ Keyboard Shortcuts</h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+Z</kbd> Undo</li>
          <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Ctrl+Y</kbd> Redo</li>
          <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">Delete</kbd> Remove node</li>
          <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">+/</kbd> Zoom in/out</li>
          <li>• <kbd className="px-1 py-0.5 bg-gray-200 rounded text-xs">F5</kbd> Execute</li>
        </ul>
      </div>
    </div>
  );
}