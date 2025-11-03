import { Workflow, Node, Connection } from '@/types/workflow';
import { getTopologicalOrder } from '@/utils/validation';

export interface ExecutionResult {
  success: boolean;
  error?: string;
  output?: any;
  logs: ExecutionLog[];
}

export interface ExecutionLog {
  nodeId: string;
  nodeName: string;
  step: 'start' | 'end' | 'error';
  message: string;
  data?: any;
  timestamp: string;
}

export type ExecutionCallback = (nodeId: string | null) => void;

export async function executeWorkflow(
  workflow: Workflow,
  onNodeExecution: ExecutionCallback
): Promise<ExecutionResult> {
  const logs: ExecutionLog[] = [];
  
  try {
    // Get topological order
    const { order, hasCycle } = getTopologicalOrder(workflow);
    
    if (hasCycle) {
      throw new Error('Workflow contains circular dependencies');
    }

    const nodeMap = new Map(workflow.nodes.map(node => [node.id, node]));
    const connections = workflow.connections;
    
    const executionContext: { [key: string]: any } = {};
    
    for (const nodeId of order) {
      const node = nodeMap.get(nodeId);
      if (!node) {
        logs.push({
          nodeId,
          nodeName: 'Unknown',
          step: 'error',
          message: 'Node not found',
          timestamp: new Date().toISOString(),
        });
        continue;
      }

      try {
        onNodeExecution(nodeId);
        
        logs.push({
          nodeId,
          nodeName: node.name,
          step: 'start',
          message: `Executing ${node.name}`,
          timestamp: new Date().toISOString(),
        });

        // Collect inputs from connected nodes
        const nodeInputs: { [key: string]: any } = {};
        const nodeConnections = connections.filter(conn => conn.to === nodeId);
        
        for (const conn of nodeConnections) {
          const inputValue = executionContext[conn.from];
          nodeInputs[conn.toPort] = inputValue;
        }

        // Execute the node
        const result = await executeNode(node, nodeInputs);
        executionContext[nodeId] = result;

        logs.push({
          nodeId,
          nodeName: node.name,
          step: 'end',
          message: `Completed ${node.name}`,
          data: result,
          timestamp: new Date().toISOString(),
        });

        onNodeExecution(null);

      } catch (error) {
        logs.push({
          nodeId,
          nodeName: node.name,
          step: 'error',
          message: `Error in ${node.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          timestamp: new Date().toISOString(),
        });
        
        onNodeExecution(null);
        throw error;
      }
    }

    return {
      success: true,
      output: executionContext,
      logs,
    };

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      logs,
    };
  }
}

async function executeNode(node: Node, inputs: { [key: string]: any }): Promise<any> {
  // Simulate execution with delay
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

  switch (node.type) {
    case 'trigger-webhook':
      return handleWebhookTrigger(node, inputs);
    
    case 'input-text':
      return handleTextInput(node, inputs);
    
    case 'input-number':
      return handleNumberInput(node, inputs);
    
    case 'ai-openai-chat':
      return handleOpenAIChat(node, inputs);
    
    case 'action-http-request':
      return handleHTTPRequest(node, inputs);
    
    case 'action-send-email':
      return handleSendEmail(node, inputs);
    
    case 'control-if-condition':
      return handleIfCondition(node, inputs);
    
    case 'control-loop':
      return handleLoop(node, inputs);
    
    default:
      throw new Error(`Unknown node type: ${node.type}`);
  }
}

function handleWebhookTrigger(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  return {
    method: config.method || 'POST',
    path: config.path || '/webhook',
    timestamp: new Date().toISOString(),
    headers: {
      'Content-Type': 'application/json',
    },
    body: config.response === 'json' ? { message: 'Triggered', data: inputs } : 'Triggered',
  };
}

function handleTextInput(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  return {
    text: config.placeholder || 'Sample text',
    multiline: config.multiline || false,
    required: config.required || false,
  };
}

function handleNumberInput(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  return {
    number: parseFloat(config.placeholder) || 42,
    min: config.min || 0,
    max: config.max || 100,
    step: config.step || 1,
  };
}

function handleOpenAIChat(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  const prompt = inputs.prompt || 'What is the meaning of life?';
  
  // Simulate OpenAI API call
  const responses = [
    "The meaning of life is to seek happiness and fulfillment.",
    "42 - according to Douglas Adams, that's the answer to everything.",
    "Life's meaning varies for each individual and evolves over time.",
    "The meaning of life lies in the connections we make with others.",
    "Understanding and experience give life its meaning."
  ];
  
  return {
    model: config.model || 'gpt-3.5-turbo',
    prompt,
    response: responses[Math.floor(Math.random() * responses.length)],
    temperature: config.temperature || 0.7,
    usage: {
      prompt_tokens: Math.floor(prompt.length / 4),
      completion_tokens: 50,
      total_tokens: Math.floor(prompt.length / 4) + 50,
    },
    timestamp: new Date().toISOString(),
  };
}

function handleHTTPRequest(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  
  return {
    method: config.method || 'GET',
    url: config.url || 'https://api.example.com/data',
    headers: config.headers || {},
    timeout: config.timeout || 10000,
    data: inputs.data || null,
    response: {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'application/json',
        'Date': new Date().toUTCString(),
      },
      body: {
        success: true,
        data: { message: 'Request completed', timestamp: new Date().toISOString() },
      },
    },
    timestamp: new Date().toISOString(),
  };
}

function handleSendEmail(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  
  return {
    to: config.to || inputs.to || 'user@example.com',
    subject: config.subject || inputs.subject || 'Test Email',
    body: config.body || inputs.body || 'This is a test email from the workflow.',
    template: config.template || 'basic',
    status: 'sent',
    messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };
}

function handleIfCondition(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  const inputValue = inputs.input || '';
  const conditionValue = config.value || '';
  const operator = config.operator || '==';
  
  let result = false;
  
  switch (operator) {
    case '==':
      result = inputValue == conditionValue;
      break;
    case '===':
      result = inputValue === conditionValue;
      break;
    case '!=':
      result = inputValue != conditionValue;
      break;
    case '!==':
      result = inputValue !== conditionValue;
      break;
    case '>':
      result = Number(inputValue) > Number(conditionValue);
      break;
    case '<':
      result = Number(inputValue) < Number(conditionValue);
      break;
    case '>=':
      result = Number(inputValue) >= Number(conditionValue);
      break;
    case '<=':
      result = Number(inputValue) <= Number(conditionValue);
      break;
    case 'contains':
      result = String(inputValue).includes(String(conditionValue));
      break;
    case 'startsWith':
      result = String(inputValue).startsWith(String(conditionValue));
      break;
    case 'endsWith':
      result = String(inputValue).endsWith(String(conditionValue));
      break;
    default:
      result = false;
  }
  
  return {
    condition: `${inputValue} ${operator} ${conditionValue}`,
    result,
    branch: result ? 'true' : 'false',
    timestamp: new Date().toISOString(),
  };
}

function handleLoop(node: Node, inputs: { [key: string]: any }): any {
  const config = node.config;
  const items = inputs.items || [1, 2, 3, 4, 5];
  const maxIterations = config.maxIterations || 100;
  
  if (!Array.isArray(items)) {
    throw new Error('Loop items must be an array');
  }
  
  const iterations = items.slice(0, maxIterations);
  
  return {
    items: iterations,
    count: iterations.length,
    type: config.type || 'for',
    iterator: config.iterator || 'item',
    completed: true,
    timestamp: new Date().toISOString(),
  };
}