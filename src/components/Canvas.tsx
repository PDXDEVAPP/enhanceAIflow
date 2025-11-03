import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useWorkflowStore } from '@/store/workflowStore';
import { NodeComponent } from './Node';
import { ConnectionLine } from './ConnectionLine';
import { Position } from '@/types/workflow';
import { snapToGrid } from '@/utils/helpers';

interface DragState {
  isDragging: boolean;
  draggedNodeId: string | null;
  offset: Position;
}

export function Canvas() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    draggedNodeId: null,
    offset: { x: 0, y: 0 },
  });

  const {
    workflow,
    canvasState,
    showGrid,
    selectedNodeId,
    addNode,
    updateNode,
    updatePan,
    updateZoom,
  } = useWorkflowStore();

  // Convert client coordinates to canvas coordinates
  const getCanvasPosition = useCallback((clientX: number, clientY: number): Position => {
    if (!canvasRef.current) return { x: 0, y: 0 };

    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) - canvasState.pan.x) * (canvasState.zoom / 100);
    const y = ((clientY - rect.top) - canvasState.pan.y) * (canvasState.zoom / 100);

    return canvasState.snapToGrid ? snapToGrid({ x, y }) : { x, y };
  }, [canvasState]);

  // Handle canvas drop
  const handleCanvasDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      
      if (data.type === 'node' && data.nodeType) {
        const position = getCanvasPosition(e.clientX, e.clientY);
        addNode(data.nodeType, position);
      }
    } catch (error) {
      console.error('Failed to parse drop data:', error);
    }
  }, [getCanvasPosition, addNode]);

  // Handle canvas drag over
  const handleCanvasDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  // Handle mouse down for panning
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.ctrlKey)) { // Middle click or Ctrl+Left click
      e.preventDefault();
      
      const startX = e.clientX;
      const startY = e.clientY;
      const startPan = { ...canvasState.pan };

      const handleMouseMove = (e: MouseEvent) => {
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        
        updatePan({
          x: startPan.x + deltaX,
          y: startPan.y + deltaY,
        });
      };

      const handleMouseUp = () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };

      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
  }, [canvasState.pan, updatePan]);

  // Handle mouse wheel for zooming
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault();
      
      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.max(25, Math.min(200, canvasState.zoom * zoomFactor));
      
      // Zoom towards mouse position
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const zoomRatio = newZoom / canvasState.zoom;
        
        updatePan({
          x: mouseX - (mouseX - canvasState.pan.x) * zoomRatio,
          y: mouseY - (mouseY - canvasState.pan.y) * zoomRatio,
        });
      }
      
      updateZoom(newZoom);
    }
  }, [canvasState, updatePan, updateZoom]);

  // Handle node drag
  const handleNodeDragStart = useCallback((nodeId: string, offset: Position) => {
    setDragState({
      isDragging: true,
      draggedNodeId: nodeId,
      offset,
    });
  }, []);

  const handleNodeDrag = useCallback((nodeId: string, position: Position) => {
    const node = workflow.nodes.find(n => n.id === nodeId);
    if (!node) return;

    const newPosition = canvasState.snapToGrid 
      ? snapToGrid(position) 
      : position;

    updateNode(nodeId, { position: newPosition });
  }, [workflow.nodes, canvasState.snapToGrid, updateNode]);

  const handleNodeDragEnd = useCallback(() => {
    setDragState({
      isDragging: false,
      draggedNodeId: null,
      offset: { x: 0, y: 0 },
    });
  }, []);

  // Handle canvas click to clear selection
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      useWorkflowStore.getState().selectNode(null);
    }
  }, []);

  // Apply canvas transform
  const canvasStyle = {
    transform: `translate(${canvasState.pan.x}px, ${canvasState.pan.y}px) scale(${canvasState.zoom / 100})`,
    transformOrigin: '0 0',
  };

  return (
    <div
      ref={canvasRef}
      className="w-full h-full relative overflow-hidden canvas-container"
      onDrop={handleCanvasDrop}
      onDragOver={handleCanvasDragOver}
      onMouseDown={handleCanvasMouseDown}
      onWheel={handleWheel}
      onClick={handleCanvasClick}
      style={showGrid ? {
        backgroundImage: `
          linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
      } : {}}
    >
      {/* SVG Layer for Connections */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
        style={canvasStyle}
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill="#3b82f6"
            />
          </marker>
          <marker
            id="arrowhead-executing"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon
              points="0 0, 10 3.5, 0 7"
              fill="#10b981"
            />
          </marker>
        </defs>
        
        {workflow.connections.map((connection) => {
          const fromNode = workflow.nodes.find(n => n.id === connection.from);
          const toNode = workflow.nodes.find(n => n.id === connection.to);
          
          if (!fromNode || !toNode) return null;
          
          const executingNodeId = useWorkflowStore.getState().executingNodeId;
          const isExecuting = executingNodeId === connection.from;
          
          return (
            <ConnectionLine
              key={connection.id}
              fromNode={fromNode}
              toNode={toNode}
              fromPort={connection.fromPort}
              toPort={connection.toPort}
              isExecuting={isExecuting}
            />
          );
        })}
      </svg>

      {/* Node Layer */}
      <div
        className="absolute inset-0 z-10"
        style={canvasStyle}
      >
        {workflow.nodes.map((node) => (
          <NodeComponent
            key={node.id}
            node={node}
            isSelected={selectedNodeId === node.id}
            isExecuting={useWorkflowStore.getState().executingNodeId === node.id}
            onDragStart={handleNodeDragStart}
            onDrag={handleNodeDrag}
            onDragEnd={handleNodeDragEnd}
          />
        ))}
      </div>

      {/* Canvas Controls Overlay */}
      <div className="absolute bottom-4 left-4 z-20">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2 flex items-center space-x-2">
          <div className="text-xs text-gray-600">
            Zoom: {canvasState.zoom}% | Pan: ({canvasState.pan.x}, {canvasState.pan.y})
          </div>
        </div>
      </div>

      {/* Instructions Overlay */}
      {workflow.nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-5 pointer-events-none">
          <div className="text-center text-gray-500 max-w-md">
            <div className="text-4xl mb-4">🚀</div>
            <h3 className="text-xl font-semibold mb-2">Welcome to AI Workflow Builder</h3>
            <p className="text-sm mb-4">
              Start building your workflow by dragging nodes from the left palette onto this canvas.
            </p>
            <div className="flex justify-center space-x-4 text-xs">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Drag & Drop</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Connect Nodes</span>
              </div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Execute Workflow</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}