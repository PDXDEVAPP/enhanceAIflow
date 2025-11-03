import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { 
  AppState, 
  Workflow, 
  Node, 
  Connection, 
  Position, 
  ValidationResult,
  ExecutionState,
  HistoryState,
  CanvasState,
  NODE_TYPES,
  EXAMPLE_WORKFLOWS
} from '@/types/workflow';
import { validateWorkflow } from '@/utils/validation';
import { executeWorkflow } from '@/utils/execution';
import { generateId } from '@/utils/helpers';

interface WorkflowStore extends AppState {
  // Node management
  addNode: (type: string, position: Position) => Node | null;
  removeNode: (nodeId: string) => void;
  updateNode: (nodeId: string, updates: Partial<Node>) => void;
  selectNode: (nodeId: string | null) => void;
  duplicateNode: (nodeId: string) => Node | null;
  
  // Connection management
  addConnection: (from: string, to: string, fromPort: string, toPort: string) => boolean;
  removeConnection: (connectionId: string) => void;
  updateConnection: (connectionId: string, updates: Partial<Connection>) => void;
  
  // Canvas management
  updateZoom: (zoom: number) => void;
  updatePan: (pan: Position) => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  
  // Execution
  executeWorkflow: () => Promise<ValidationResult>;
  stopExecution: () => void;
  
  // History management
  undo: () => void;
  redo: () => void;
  pushToHistory: () => void;
  
  // Workflow management
  saveWorkflow: (name: string) => void;
  loadWorkflow: (workflow: Workflow) => void;
  newWorkflow: () => void;
  loadExampleWorkflow: (workflowId: string) => void;
  
  // Validation
  validateCurrentWorkflow: () => ValidationResult;
  
  // Persistence
  loadFromLocalStorage: () => void;
  saveToLocalStorage: () => void;
  
  // Toast notifications
  showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;
  hideToast: () => void;
  
  // State
  toast: { message: string; type: 'success' | 'error' | 'warning' | 'info'; visible: boolean } | null;
}

const createEmptyWorkflow = (): Workflow => ({
  id: generateId(),
  name: 'Untitled Workflow',
  nodes: [],
  connections: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const initialState: AppState = {
  workflow: createEmptyWorkflow(),
  selectedNodeId: null,
  executingNodeId: null,
  executionState: {
    isExecuting: false,
    currentNodeId: null,
    executionOrder: [],
    completedNodes: [],
    error: null,
  },
  canvasState: {
    zoom: 100,
    pan: { x: 0, y: 0 },
    snapToGrid: true,
    gridSize: 20,
  },
  history: {
    past: [],
    future: [],
  },
  showGrid: true,
  isModified: false,
};

export const useWorkflowStore = create<WorkflowStore>()(
  subscribeWithSelector((set, get) => ({
    ...initialState,
    toast: null,

    // Node management
    addNode: (type: string, position: Position) => {
      const nodeType = NODE_TYPES.find(nt => nt.id === type);
      if (!nodeType) return null;

      const newNode: Node = {
        id: generateId(),
        type,
        position: {
          x: Math.round(position.x / 20) * 20,
          y: Math.round(position.y / 20) * 20,
        },
        config: { ...nodeType.defaultConfig },
        name: nodeType.name,
      };

      set((state) => ({
        workflow: {
          ...state.workflow,
          nodes: [...state.workflow.nodes, newNode],
          updatedAt: new Date().toISOString(),
        },
        isModified: true,
      }));

      get().pushToHistory();
      return newNode;
    },

    removeNode: (nodeId: string) => {
      set((state) => ({
        workflow: {
          ...state.workflow,
          nodes: state.workflow.nodes.filter(n => n.id !== nodeId),
          connections: state.workflow.connections.filter(c => c.from !== nodeId && c.to !== nodeId),
          updatedAt: new Date().toISOString(),
        },
        selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
        isModified: true,
      }));
      
      get().pushToHistory();
    },

    updateNode: (nodeId: string, updates: Partial<Node>) => {
      set((state) => ({
        workflow: {
          ...state.workflow,
          nodes: state.workflow.nodes.map(node =>
            node.id === nodeId ? { ...node, ...updates } : node
          ),
          updatedAt: new Date().toISOString(),
        },
        isModified: true,
      }));
      
      get().pushToHistory();
    },

    selectNode: (nodeId: string | null) => {
      set({ selectedNodeId: nodeId });
    },

    duplicateNode: (nodeId: string) => {
      const node = get().workflow.nodes.find(n => n.id === nodeId);
      if (!node) return null;

      const duplicatedNode: Node = {
        ...node,
        id: generateId(),
        position: {
          x: node.position.x + 50,
          y: node.position.y + 50,
        },
        name: `${node.name} Copy`,
      };

      set((state) => ({
        workflow: {
          ...state.workflow,
          nodes: [...state.workflow.nodes, duplicatedNode],
          updatedAt: new Date().toISOString(),
        },
        selectedNodeId: duplicatedNode.id,
        isModified: true,
      }));

      get().pushToHistory();
      return duplicatedNode;
    },

    // Connection management
    addConnection: (from: string, to: string, fromPort: string, toPort: string) => {
      const { workflow } = get();
      
      // Check if connection already exists
      const exists = workflow.connections.some(
        c => c.from === from && c.to === to && c.fromPort === fromPort && c.toPort === toPort
      );
      if (exists) return false;

      // Check for circular dependency
      const newConnection = { 
        id: generateId(), 
        from, 
        to, 
        fromPort, 
        toPort 
      };
      
      const testWorkflow = {
        ...workflow,
        connections: [...workflow.connections, newConnection]
      };
      
      const validation = validateWorkflow(testWorkflow);
      if (!validation.isValid && validation.errors.some(e => e.type === 'circular-dependency')) {
        get().showToast('Connection would create circular dependency', 'warning');
        return false;
      }

      set((state) => ({
        workflow: {
          ...state.workflow,
          connections: [...state.workflow.connections, newConnection],
          updatedAt: new Date().toISOString(),
        },
        isModified: true,
      }));

      get().pushToHistory();
      return true;
    },

    removeConnection: (connectionId: string) => {
      set((state) => ({
        workflow: {
          ...state.workflow,
          connections: state.workflow.connections.filter(c => c.id !== connectionId),
          updatedAt: new Date().toISOString(),
        },
        isModified: true,
      }));
      
      get().pushToHistory();
    },

    updateConnection: (connectionId: string, updates: Partial<Connection>) => {
      set((state) => ({
        workflow: {
          ...state.workflow,
          connections: state.workflow.connections.map(conn =>
            conn.id === connectionId ? { ...conn, ...updates } : conn
          ),
          updatedAt: new Date().toISOString(),
        },
        isModified: true,
      }));
    },

    // Canvas management
    updateZoom: (zoom: number) => {
      set((state) => ({
        canvasState: {
          ...state.canvasState,
          zoom: Math.max(25, Math.min(200, zoom)),
        },
      }));
    },

    updatePan: (pan: Position) => {
      set((state) => ({
        canvasState: {
          ...state.canvasState,
          pan,
        },
      }));
    },

    toggleGrid: () => {
      set((state) => ({
        showGrid: !state.showGrid,
      }));
    },

    toggleSnapToGrid: () => {
      set((state) => ({
        canvasState: {
          ...state.canvasState,
          snapToGrid: !state.canvasState.snapToGrid,
        },
      }));
    },

    // Execution
    executeWorkflow: async () => {
      const validation = get().validateCurrentWorkflow();
      if (!validation.isValid) {
        get().showToast('Workflow has validation errors', 'error');
        return validation;
      }

      set((state) => ({
        executionState: {
          ...state.executionState,
          isExecuting: true,
          currentNodeId: null,
          error: null,
        },
        executingNodeId: null,
      }));

      try {
        const result = await executeWorkflow(get().workflow, get().setExecutingNodeId);
        set((state) => ({
          executionState: {
            ...state.executionState,
            isExecuting: false,
            currentNodeId: null,
            error: result.error || null,
          },
          executingNodeId: null,
        }));

        if (result.error) {
          get().showToast(`Execution failed: ${result.error}`, 'error');
        } else {
          get().showToast('Workflow executed successfully', 'success');
        }
      } catch (error) {
        set((state) => ({
          executionState: {
            ...state.executionState,
            isExecuting: false,
            error: error instanceof Error ? error.message : 'Unknown error',
          },
          executingNodeId: null,
        }));
        get().showToast(`Execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
      }

      return get().validateCurrentWorkflow();
    },

    stopExecution: () => {
      set((state) => ({
        executionState: {
          ...state.executionState,
          isExecuting: false,
          currentNodeId: null,
          error: null,
        },
        executingNodeId: null,
      }));
      get().showToast('Execution stopped', 'info');
    },

    // History management
    pushToHistory: () => {
      const currentWorkflow = get().workflow;
      set((state) => ({
        history: {
          past: [...state.history.past, currentWorkflow].slice(-50), // Keep last 50 states
          future: [],
        },
      }));
    },

    undo: () => {
      const { history, workflow } = get();
      if (history.past.length === 0) return;

      const previousState = history.past[history.past.length - 1];
      set({
        workflow: previousState,
        history: {
          past: history.past.slice(0, -1),
          future: [workflow, ...history.future],
        },
        selectedNodeId: null,
        executingNodeId: null,
        isModified: true,
      });
    },

    redo: () => {
      const { history, workflow } = get();
      if (history.future.length === 0) return;

      const nextState = history.future[0];
      set({
        workflow: nextState,
        history: {
          past: [...history.past, workflow],
          future: history.future.slice(1),
        },
        selectedNodeId: null,
        executingNodeId: null,
        isModified: true,
      });
    },

    // Workflow management
    saveWorkflow: (name: string) => {
      set((state) => ({
        workflow: {
          ...state.workflow,
          name,
          updatedAt: new Date().toISOString(),
        },
        isModified: false,
      }));
      get().saveToLocalStorage();
      get().showToast('Workflow saved', 'success');
    },

    loadWorkflow: (workflow: Workflow) => {
      set({
        workflow,
        selectedNodeId: null,
        executingNodeId: null,
        history: { past: [], future: [] },
        isModified: false,
      });
    },

    newWorkflow: () => {
      set({
        ...initialState,
        workflow: createEmptyWorkflow(),
        history: { past: [], future: [] },
        isModified: false,
      });
    },

    loadExampleWorkflow: (workflowId: string) => {
      const example = EXAMPLE_WORKFLOWS.find(w => w.id === workflowId);
      if (example) {
        get().loadWorkflow(example as Workflow);
        get().showToast(`Loaded example: ${example.name}`, 'success');
      }
    },

    // Validation
    validateCurrentWorkflow: () => {
      return validateWorkflow(get().workflow);
    },

    // Persistence
    loadFromLocalStorage: () => {
      try {
        const saved = localStorage.getItem('ai-workflow-builder');
        if (saved) {
          const workflow = JSON.parse(saved);
          get().loadWorkflow(workflow);
        }
      } catch (error) {
        console.error('Failed to load from localStorage:', error);
      }
    },

    saveToLocalStorage: () => {
      try {
        localStorage.setItem('ai-workflow-builder', JSON.stringify(get().workflow));
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      }
    },

    // Toast notifications
    showToast: (message: string, type: 'success' | 'error' | 'warning' | 'info') => {
      set({ toast: { message, type, visible: true } });
      setTimeout(() => {
        set({ toast: null });
      }, 3000);
    },

    hideToast: () => {
      set({ toast: null });
    },

    // Custom setter for execution callback
    setExecutingNodeId: (nodeId: string | null) => {
      set({ executingNodeId: nodeId });
    },
  }))
);

// Auto-save functionality
let autoSaveTimeout: NodeJS.Timeout | null = null;

useWorkflowStore.subscribe(
  (state) => state.workflow,
  (workflow) => {
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }
    autoSaveTimeout = setTimeout(() => {
      useWorkflowStore.getState().saveToLocalStorage();
    }, 2000);
  }
);