export interface Position {
  x: number;
  y: number;
}

export interface NodeConfig {
  [key: string]: any;
}

export interface NodeType {
  id: string;
  name: string;
  category: 'trigger' | 'input' | 'ai' | 'action' | 'control';
  icon: string;
  description: string;
  defaultConfig: NodeConfig;
  inputs: ConnectionPoint[];
  outputs: ConnectionPoint[];
}

export interface ConnectionPoint {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'object' | 'any';
  required?: boolean;
}

export interface Node {
  id: string;
  type: string;
  position: Position;
  config: NodeConfig;
  name: string;
}

export interface Connection {
  id: string;
  from: string;
  to: string;
  fromPort: string;
  toPort: string;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: Node[];
  connections: Connection[];
  createdAt: string;
  updatedAt: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  type: 'circular-dependency' | 'orphaned-node' | 'invalid-connection' | 'missing-required-input';
  message: string;
  nodeId?: string;
  connectionId?: string;
}

export interface ValidationWarning {
  type: 'unconnected-output' | 'unused-node';
  message: string;
  nodeId?: string;
}

export interface ExecutionState {
  isExecuting: boolean;
  currentNodeId: string | null;
  executionOrder: string[];
  completedNodes: string[];
  error: string | null;
}

export interface HistoryState {
  past: Workflow[];
  future: Workflow[];
}

export interface CanvasState {
  zoom: number;
  pan: Position;
  snapToGrid: boolean;
  gridSize: number;
}

export interface AppState {
  workflow: Workflow;
  selectedNodeId: string | null;
  executingNodeId: string | null;
  executionState: ExecutionState;
  canvasState: CanvasState;
  history: HistoryState;
  showGrid: boolean;
  isModified: boolean;
}

// Node type definitions
export const NODE_TYPES: NodeType[] = [
  {
    id: 'trigger-webhook',
    name: 'Webhook Trigger',
    category: 'trigger',
    icon: '🔗',
    description: 'Trigger workflow via webhook',
    defaultConfig: {
      method: 'POST',
      path: '/webhook',
      response: 'json'
    },
    inputs: [],
    outputs: [
      { id: 'trigger', name: 'Trigger', type: 'object', required: true }
    ]
  },
  {
    id: 'input-text',
    name: 'Text Input',
    category: 'input',
    icon: '📝',
    description: 'Get text input',
    defaultConfig: {
      label: 'Enter text',
      placeholder: 'Type here...',
      multiline: false,
      required: true
    },
    inputs: [],
    outputs: [
      { id: 'output', name: 'Text', type: 'string', required: true }
    ]
  },
  {
    id: 'input-number',
    name: 'Number Input',
    category: 'input',
    icon: '🔢',
    description: 'Get numeric input',
    defaultConfig: {
      label: 'Enter number',
      placeholder: '0',
      min: 0,
      max: 100,
      step: 1
    },
    inputs: [],
    outputs: [
      { id: 'output', name: 'Number', type: 'number', required: true }
    ]
  },
  {
    id: 'ai-openai-chat',
    name: 'OpenAI Chat',
    category: 'ai',
    icon: '🤖',
    description: 'Generate text using OpenAI',
    defaultConfig: {
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
      maxTokens: 1000,
      systemPrompt: 'You are a helpful assistant.'
    },
    inputs: [
      { id: 'prompt', name: 'Prompt', type: 'string', required: true }
    ],
    outputs: [
      { id: 'response', name: 'Response', type: 'string', required: true }
    ]
  },
  {
    id: 'action-http-request',
    name: 'HTTP Request',
    category: 'action',
    icon: '🌐',
    description: 'Make HTTP request',
    defaultConfig: {
      method: 'GET',
      url: '',
      headers: {},
      timeout: 10000
    },
    inputs: [
      { id: 'data', name: 'Data', type: 'object', required: false }
    ],
    outputs: [
      { id: 'response', name: 'Response', type: 'object', required: true }
    ]
  },
  {
    id: 'action-send-email',
    name: 'Send Email',
    category: 'action',
    icon: '📧',
    description: 'Send email notification',
    defaultConfig: {
      to: '',
      subject: '',
      body: '',
      template: 'basic'
    },
    inputs: [
      { id: 'to', name: 'To', type: 'string', required: true },
      { id: 'subject', name: 'Subject', type: 'string', required: true },
      { id: 'body', name: 'Body', type: 'string', required: true }
    ],
    outputs: [
      { id: 'sent', name: 'Sent', type: 'boolean', required: true }
    ]
  },
  {
    id: 'control-if-condition',
    name: 'If Condition',
    category: 'control',
    icon: '🔀',
    description: 'Conditional logic',
    defaultConfig: {
      condition: 'equals',
      value: '',
      operator: '=='
    },
    inputs: [
      { id: 'input', name: 'Input', type: 'any', required: true }
    ],
    outputs: [
      { id: 'true', name: 'True', type: 'any', required: false },
      { id: 'false', name: 'False', type: 'any', required: false }
    ]
  },
  {
    id: 'control-loop',
    name: 'Loop',
    category: 'control',
    icon: '🔁',
    description: 'Loop over items',
    defaultConfig: {
      type: 'for',
      iterator: 'item',
      maxIterations: 100
    },
    inputs: [
      { id: 'items', name: 'Items', type: 'array', required: true }
    ],
    outputs: [
      { id: 'item', name: 'Current Item', type: 'any', required: false },
      { id: 'done', name: 'Done', type: 'boolean', required: false }
    ]
  }
];

// Example workflows
export const EXAMPLE_WORKFLOWS = [
  {
    id: 'rag-ingestion',
    name: 'RAG Document Ingestion',
    description: 'Ingest documents into RAG system',
    nodes: [
      {
        id: 'trigger-1',
        type: 'trigger-webhook',
        position: { x: 100, y: 100 },
        config: { method: 'POST', path: '/upload' },
        name: 'Upload Trigger'
      },
      {
        id: 'input-1',
        type: 'input-text',
        position: { x: 100, y: 250 },
        config: { label: 'Document Content', multiline: true },
        name: 'Document Content'
      },
      {
        id: 'ai-1',
        type: 'ai-openai-chat',
        position: { x: 350, y: 175 },
        config: { 
          model: 'text-embedding-ada-002',
          task: 'embedding',
          temperature: 0
        },
        name: 'Generate Embeddings'
      },
      {
        id: 'action-1',
        type: 'action-http-request',
        position: { x: 600, y: 150 },
        config: { 
          method: 'POST',
          url: '/api/vectors',
          service: 'vector-db'
        },
        name: 'Store in Vector DB'
      }
    ],
    connections: [
      { id: 'conn-1', from: 'trigger-1', to: 'ai-1', fromPort: 'trigger', toPort: 'prompt' },
      { id: 'conn-2', from: 'input-1', to: 'ai-1', fromPort: 'output', toPort: 'prompt' },
      { id: 'conn-3', from: 'ai-1', to: 'action-1', fromPort: 'response', toPort: 'data' }
    ]
  },
  {
    id: 'rag-chat',
    name: 'RAG Chat Assistant',
    description: 'Answer questions using RAG',
    nodes: [
      {
        id: 'trigger-1',
        type: 'trigger-webhook',
        position: { x: 100, y: 100 },
        config: { method: 'POST', path: '/chat' },
        name: 'Chat Trigger'
      },
      {
        id: 'input-1',
        type: 'input-text',
        position: { x: 100, y: 250 },
        config: { label: 'User Question', multiline: false },
        name: 'User Question'
      },
      {
        id: 'ai-1',
        type: 'ai-openai-chat',
        position: { x: 350, y: 150 },
        config: { 
          model: 'gpt-4',
          systemPrompt: 'Answer questions using the provided context.',
          temperature: 0.1
        },
        name: 'Generate Embeddings'
      },
      {
        id: 'action-1',
        type: 'action-http-request',
        position: { x: 350, y: 300 },
        config: { 
          method: 'POST',
          url: '/api/search',
          service: 'vector-db'
        },
        name: 'Search Context'
      },
      {
        id: 'ai-2',
        type: 'ai-openai-chat',
        position: { x: 600, y: 225 },
        config: { 
          model: 'gpt-4',
          systemPrompt: 'You are a helpful assistant. Answer the question using the provided context.',
          temperature: 0.1
        },
        name: 'Generate Response'
      }
    ],
    connections: [
      { id: 'conn-1', from: 'trigger-1', to: 'ai-1', fromPort: 'trigger', toPort: 'prompt' },
      { id: 'conn-2', from: 'trigger-1', to: 'action-1', fromPort: 'trigger', toPort: 'data' },
      { id: 'conn-3', from: 'input-1', to: 'ai-1', fromPort: 'output', toPort: 'prompt' },
      { id: 'conn-4', from: 'input-1', to: 'action-1', fromPort: 'output', toPort: 'data' },
      { id: 'conn-5', from: 'ai-1', to: 'ai-2', fromPort: 'response', toPort: 'prompt' },
      { id: 'conn-6', from: 'action-1', to: 'ai-2', fromPort: 'response', toPort: 'prompt' }
    ]
  }
];