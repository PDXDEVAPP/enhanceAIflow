import React, { useRef, useState } from 'react';
import { Node, NODE_TYPES, ConnectionPoint } from '@/types/workflow';
import { useWorkflowStore } from '@/store/workflowStore';
import { Position } from '@/types/workflow';
import { cn } from '@/utils/cn';

interface NodeComponentProps {
  node: Node;
  isSelected: boolean;
  isExecuting: boolean;
  onDragStart: (nodeId: string, offset: Position) => void;
  onDrag: (nodeId: string, position: Position) => void;
  onDragEnd: () => void;
}

interface PortProps {
  port: ConnectionPoint;
  type: 'input' | 'output';
  isConnected: boolean;
  onStartConnection?: (portId: string) => void;
  onEndConnection?: (portId: string) => void;
}

function Port({ port, type, isConnected, onStartConnection, onEndConnection }: PortProps) {
  const isOutput = type === 'output';
  
  return (
    <div
      className={cn(
        "absolute w-3 h-3 rounded-full border-2 transition-colors",
        isOutput ? "right-0 translate-x-1.5" : "left-0 -translate-x-1.5",
        isConnected 
          ? "bg-blue-500 border-blue-600" 
          : "bg-white border-gray-300 hover:border-blue-400",
        isOutput ? "top-1/2 -translate-y-1/2" : "top-1/2 -translate-y-1/2",
        "cursor-pointer z-20"
      )}
      title={`${port.name} (${port.type})${port.required ? ' - Required' : ''}`}
      onMouseDown={(e) => {
        if (isOutput && onStartConnection) {
          e.stopPropagation();
          onStartConnection(port.id);
        }
      }}
      onMouseUp={(e) => {
        if (!isOutput && onEndConnection) {
          e.stopPropagation();
          onEndConnection(port.id);
        }
      }}
    />
  );
}

interface ConnectionPortProps {
  node: Node;
  portId: string;
  type: 'input' | 'output';
  isConnecting: boolean;
  onStartConnection: (portId: string) => void;
  onEndConnection: (portId: string) => void;
}

function ConnectionPort({ 
  node, 
  portId, 
  type, 
  isConnecting, 
  onStartConnection, 
  onEndConnection 
}: ConnectionPortProps) {
  const nodeType = NODE_TYPES.find(nt => nt.id === node.type);
  if (!nodeType) return null;

  const port = type === 'input' 
    ? nodeType.inputs.find(p => p.id === portId)
    : nodeType.outputs.find(p => p.id === portId);
    
  if (!port) return null;

  const connections = useWorkflowStore(state => state.workflow.connections);
  const isConnected = connections.some(conn => 
    type === 'input' ? conn.to === node.id && conn.toPort === portId
                 : conn.from === node.id && conn.fromPort === portId
  );

  return (
    <Port
      port={port}
      type={type}
      isConnected={isConnected}
      onStartConnection={onStartConnection}
      onEndConnection={onEndConnection}
    />
  );
}

export function NodeComponent({
  node,
  isSelected,
  isExecuting,
  onDragStart,
  onDrag,
  onDragEnd,
}: NodeComponentProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Position>({ x: 0, y: 0 });
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [connectingTo, setConnectingTo] = useState<string | null>(null);

  const { 
    workflow, 
    selectNode, 
    removeNode, 
    duplicateNode,
    addConnection,
  } = useWorkflowStore();

  const nodeType = NODE_TYPES.find(nt => nt.id === node.type);

  if (!nodeType) {
    return null;
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) { // Left click
      e.preventDefault();
      selectNode(node.id);

      const rect = nodeRef.current?.getBoundingClientRect();
      if (rect) {
        const offset = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
        setDragOffset(offset);
        setIsDragging(true);
        onDragStart(node.id, offset);
      }
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging) {
      e.preventDefault();
      
      const canvas = nodeRef.current?.closest('.canvas-container');
      if (canvas) {
        const canvasRect = canvas.getBoundingClientRect();
        const position = {
          x: e.clientX - canvasRect.left - dragOffset.x,
          y: e.clientY - canvasRect.top - dragOffset.y,
        };
        onDrag(node.id, position);
      }
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      onDragEnd();
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    
    const action = window.prompt(
      'Node actions:\n• Type "delete" to remove\n• Type "duplicate" to copy\n• Type "config" to configure',
      ''
    );
    
    switch (action?.toLowerCase()) {
      case 'delete':
        removeNode(node.id);
        break;
      case 'duplicate':
        duplicateNode(node.id);
        break;
      case 'config':
        selectNode(node.id);
        break;
    }
  };

  const handleStartConnection = (portId: string) => {
    setConnectingFrom(portId);
  };

  const handleEndConnection = (portId: string) => {
    if (connectingFrom) {
      const success = addConnection(node.id, node.id, connectingFrom, portId);
      if (!success) {
        useWorkflowStore.getState().showToast(
          'Failed to create connection',
          'error'
        );
      }
    }
    setConnectingFrom(null);
    setConnectingTo(null);
  };

  const handleReceiveConnection = (portId: string) => {
    setConnectingTo(portId);
  };

  const handleCompleteConnection = (sourcePortId: string, targetPortId: string) => {
    const success = addConnection(node.id, node.id, sourcePortId, targetPortId);
    if (!success) {
      useWorkflowStore.getState().showToast(
        'Failed to create connection',
        'error'
      );
    }
    setConnectingFrom(null);
    setConnectingTo(null);
  };

  // Set up global mouse events for dragging
  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={nodeRef}
      className={cn(
        "node absolute min-w-[200px] max-w-[280px] bg-white border-2 rounded-lg shadow-sm",
        "transition-all duration-200 cursor-pointer select-none",
        isSelected && "border-blue-500 shadow-lg",
        isExecuting && "border-green-500 shadow-green-100 animate-pulse-slow",
        isDragging && "shadow-lg scale-105 z-30",
        "hover:shadow-md"
      )}
      style={{
        left: node.position.x,
        top: node.position.y,
        zIndex: isSelected ? 20 : isDragging ? 30 : 10,
      }}
      onMouseDown={handleMouseDown}
      onContextMenu={handleContextMenu}
    >
      {/* Header */}
      <div className="node-header flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm">{nodeType.icon}</span>
          <span className="font-medium text-sm">{nodeType.name}</span>
        </div>
        {isExecuting && (
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        )}
      </div>

      {/* Content */}
      <div className="node-content">
        <div className="text-sm text-gray-600">{node.name}</div>
        {Object.keys(node.config).length > 0 && (
          <div className="text-xs text-gray-500 mt-1">
            {Object.keys(node.config).length} configuration{Object.keys(node.config).length > 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Ports */}
      {nodeType.inputs.length > 0 && (
        <div className="absolute left-0 top-0 h-full w-0">
          {nodeType.inputs.map((input) => (
            <ConnectionPort
              key={input.id}
              node={node}
              portId={input.id}
              type="input"
              isConnecting={connectingTo === input.id}
              onStartConnection={() => {}} // Not used for inputs
              onEndConnection={handleReceiveConnection}
            />
          ))}
        </div>
      )}

      {nodeType.outputs.length > 0 && (
        <div className="absolute right-0 top-0 h-full w-0">
          {nodeType.outputs.map((output) => (
            <ConnectionPort
              key={output.id}
              node={node}
              portId={output.id}
              type="output"
              isConnecting={connectingFrom === output.id}
              onStartConnection={handleStartConnection}
              onEndConnection={() => {}} // Not used for outputs
            />
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="node-footer">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{nodeType.category}</span>
          <div className="flex items-center space-x-1">
            {/* Connection count indicator */}
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-blue-400 rounded-full" title="Inputs"></div>
              <span className="text-xs">
                {workflow.connections.filter(c => c.to === node.id).length}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full" title="Outputs"></div>
              <span className="text-xs">
                {workflow.connections.filter(c => c.from === node.id).length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}