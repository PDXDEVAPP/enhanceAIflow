import React from 'react';
import { Node } from '@/types/workflow';
import { cn } from '@/utils/cn';

interface ConnectionLineProps {
  fromNode: Node;
  toNode: Node;
  fromPort: string;
  toPort: string;
  isExecuting?: boolean;
}

export function ConnectionLine({
  fromNode,
  toNode,
  fromPort,
  toPort,
  isExecuting = false,
}: ConnectionLineProps) {
  // Calculate connection points
  const fromX = fromNode.position.x + 200; // Right edge of node + port offset
  const fromY = fromNode.position.y + 60;  // Center of node
  
  const toX = toNode.position.x; // Left edge of node
  const toY = toNode.position.y + 60; // Center of node

  // Calculate control points for smooth curves
  const distance = Math.abs(toX - fromX);
  const controlOffset = Math.min(distance * 0.5, 100);
  
  const startX = fromNode.position.x + 200;
  const startY = fromNode.position.y + 60;
  
  const endX = toNode.position.x;
  const endY = toNode.position.y + 60;
  
  const controlX1 = startX + controlOffset;
  const controlY1 = startY;
  
  const controlX2 = endX - controlOffset;
  const controlY2 = endY;

  // Create path
  const path = `M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`;

  return (
    <g>
      {/* Main path */}
      <path
        d={path}
        className={cn(
          "connection-line",
          isExecuting && "animate-flow"
        )}
        stroke={isExecuting ? "#10b981" : "#3b82f6"}
        strokeWidth={isExecuting ? "3" : "2"}
        fill="none"
        markerEnd={isExecuting ? "url(#arrowhead-executing)" : "url(#arrowhead)"}
      />
      
      {/* Background path for better hit detection */}
      <path
        d={path}
        stroke="transparent"
        strokeWidth="10"
        fill="none"
        style={{ pointerEvents: 'stroke' }}
        className="cursor-pointer"
        onClick={() => {
          // TODO: Handle connection selection/deletion
          console.log('Connection clicked:', fromNode.name, '->', toNode.name);
        }}
      />
    </g>
  );
}