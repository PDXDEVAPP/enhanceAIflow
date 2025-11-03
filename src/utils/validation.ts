import { Workflow, Node, Connection, ValidationResult, ValidationError, ValidationWarning, NODE_TYPES } from '@/types/workflow';

export function validateWorkflow(workflow: Workflow): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // Check for orphaned nodes
  const connectedNodes = new Set<string>();
  workflow.connections.forEach(conn => {
    connectedNodes.add(conn.from);
    connectedNodes.add(conn.to);
  });

  workflow.nodes.forEach(node => {
    if (connectedNodes.size > 0 && !connectedNodes.has(node.id)) {
      warnings.push({
        type: 'unused-node',
        message: `Node "${node.name}" is not connected to any other nodes`,
        nodeId: node.id,
      });
    }
  });

  // Check for circular dependencies
  const circularDeps = findCircularDependencies(workflow);
  circularDeps.forEach(cycle => {
    errors.push({
      type: 'circular-dependency',
      message: `Circular dependency detected: ${cycle.join(' → ')}`,
    });
  });

  // Check for invalid connections
  workflow.connections.forEach(connection => {
    const fromNode = workflow.nodes.find(n => n.id === connection.from);
    const toNode = workflow.nodes.find(n => n.id === connection.to);

    if (!fromNode || !toNode) {
      errors.push({
        type: 'invalid-connection',
        message: `Connection references non-existent node`,
        connectionId: connection.id,
      });
      return;
    }

    const fromNodeType = NODE_TYPES.find(nt => nt.id === fromNode.type);
    const toNodeType = NODE_TYPES.find(nt => nt.id === toNode.type);

    if (!fromNodeType || !toNodeType) {
      errors.push({
        type: 'invalid-connection',
        message: `Connection references unknown node type`,
        connectionId: connection.id,
      });
      return;
    }

    // Check if the from port exists
    const fromPortExists = fromNodeType.outputs.some(port => port.id === connection.fromPort);
    if (!fromPortExists) {
      errors.push({
        type: 'invalid-connection',
        message: `Port "${connection.fromPort}" does not exist on node "${fromNode.name}"`,
        connectionId: connection.id,
      });
    }

    // Check if the to port exists
    const toPortExists = toNodeType.inputs.some(port => port.id === connection.toPort);
    if (!toPortExists) {
      errors.push({
        type: 'invalid-connection',
        message: `Port "${connection.toPort}" does not exist on node "${toNode.name}"`,
        connectionId: connection.id,
      });
    }
  });

  // Check for unconnected required inputs
  workflow.nodes.forEach(node => {
    const nodeType = NODE_TYPES.find(nt => nt.id === node.type);
    if (!nodeType) return;

    const connectedInputs = new Set<string>();
    workflow.connections.forEach(conn => {
      if (conn.to === node.id) {
        connectedInputs.add(conn.toPort);
      }
    });

    nodeType.inputs.forEach(input => {
      if (input.required && !connectedInputs.has(input.id)) {
        errors.push({
          type: 'missing-required-input',
          message: `Required input "${input.name}" is not connected on node "${node.name}"`,
          nodeId: node.id,
        });
      }
    });
  });

  // Check for unconnected outputs
  workflow.nodes.forEach(node => {
    const nodeType = NODE_TYPES.find(nt => nt.id === node.type);
    if (!nodeType) return;

    const connectedOutputs = new Set<string>();
    workflow.connections.forEach(conn => {
      if (conn.from === node.id) {
        connectedOutputs.add(conn.fromPort);
      }
    });

    nodeType.outputs.forEach(output => {
      if (!connectedOutputs.has(output.id)) {
        warnings.push({
          type: 'unconnected-output',
          message: `Output "${output.name}" is not connected on node "${node.name}"`,
          nodeId: node.id,
        });
      }
    });
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

function findCircularDependencies(workflow: Workflow): string[][] {
  const cycles: string[][] = [];
  const visited = new Set<string>();
  const recStack = new Set<string>();

  function dfs(nodeId: string, path: string[]): void {
    if (recStack.has(nodeId)) {
      // Found a cycle
      const cycleStartIndex = path.indexOf(nodeId);
      if (cycleStartIndex !== -1) {
        cycles.push([...path.slice(cycleStartIndex), nodeId]);
      }
      return;
    }

    if (visited.has(nodeId)) {
      return;
    }

    visited.add(nodeId);
    recStack.add(nodeId);

    const outgoingConnections = workflow.connections.filter(conn => conn.from === nodeId);
    outgoingConnections.forEach(conn => {
      dfs(conn.to, [...path, nodeId]);
    });

    recStack.delete(nodeId);
  }

  workflow.nodes.forEach(node => {
    if (!visited.has(node.id)) {
      dfs(node.id, []);
    }
  });

  return cycles;
}

export function getTopologicalOrder(workflow: Workflow): { order: string[], hasCycle: boolean } {
  const order: string[] = [];
  const visited = new Set<string>();
  const recStack = new Set<string>();

  function visit(nodeId: string): boolean {
    if (recStack.has(nodeId)) {
      return true; // Cycle detected
    }
    if (visited.has(nodeId)) {
      return false; // Already processed
    }

    visited.add(nodeId);
    recStack.add(nodeId);

    const outgoingConnections = workflow.connections.filter(conn => conn.from === nodeId);
    for (const conn of outgoingConnections) {
      if (visit(conn.to)) {
        return true; // Cycle detected
      }
    }

    recStack.delete(nodeId);
    order.push(nodeId);
    return false;
  }

  // Find trigger nodes (nodes with no inputs)
  const triggerNodes = workflow.nodes.filter(node => {
    const hasInputs = workflow.connections.some(conn => conn.to === node.id);
    return !hasInputs;
  });

  const hasCycle = workflow.nodes.some(node => visit(node.id));

  return { order: order.reverse(), hasCycle };
}

export function validateNodeConnection(
  fromNode: Node,
  toNode: Node,
  fromPort: string,
  toPort: string,
  workflow: Workflow
): { isValid: boolean; error?: string } {
  // Don't allow self-connections
  if (fromNode.id === toNode.id) {
    return { isValid: false, error: 'Cannot connect a node to itself' };
  }

  const fromNodeType = NODE_TYPES.find(nt => nt.id === fromNode.type);
  const toNodeType = NODE_TYPES.find(nt => nt.id === toNode.type);

  if (!fromNodeType || !toNodeType) {
    return { isValid: false, error: 'Unknown node type' };
  }

  // Check if ports exist
  const fromPortExists = fromNodeType.outputs.some(port => port.id === fromPort);
  if (!fromPortExists) {
    return { isValid: false, error: `Port "${fromPort}" does not exist on ${fromNode.name}` };
  }

  const toPortExists = toNodeType.inputs.some(port => port.id === toPort);
  if (!toPortExists) {
    return { isValid: false, error: `Port "${toPort}" does not exist on ${toNode.name}` };
  }

  // Check for circular dependency
  const testConnection = { id: 'test', from: fromNode.id, to: toNode.id, fromPort, toPort };
  const testWorkflow = { ...workflow, connections: [...workflow.connections, testConnection] };
  const validation = validateWorkflow(testWorkflow);

  if (!validation.isValid && validation.errors.some(e => e.type === 'circular-dependency')) {
    return { isValid: false, error: 'Connection would create circular dependency' };
  }

  return { isValid: true };
}