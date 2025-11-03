# AI Workflow Builder - Architecture Plan

## 🚀 **Recommended Project Structure**

### **Tech Stack:**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast development)
- **Styling**: Tailwind CSS (keep current design)
- **State Management**: Zustand (lightweight)
- **Testing**: Vitest + React Testing Library
- **Icons**: Lucide React (replace emojis)

### **Directory Structure:**
```
workflow-builder/
├── src/
│   ├── components/
│   │   ├── ui/                     # Reusable UI components
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Modal.tsx
│   │   ├── nodes/
│   │   │   ├── NodeComponent.tsx
│   │   │   ├── ConnectionPoint.tsx
│   │   │   └── NodeTypes/
│   │   │       ├── LLMNode.tsx
│   │   │       ├── EmailNode.tsx
│   │   │       └── ...
│   │   ├── canvas/
│   │   │   ├── Canvas.tsx
│   │   │   ├── ConnectionLayer.tsx
│   │   │   ├── Grid.tsx
│   │   │   └── ZoomControls.tsx
│   │   ├── sidebar/
│   │   │   ├── NodePalette.tsx
│   │   │   └── WorkflowTemplates.tsx
│   │   ├── config/
│   │   │   ├── ConfigPanel.tsx
│   │   │   └── NodeConfig/
│   │   ├── toolbar/
│   │   │   ├── Toolbar.tsx
│   │   │   ├── UndoRedo.tsx
│   │   │   └── ExecutionControls.tsx
│   │   └── notifications/
│   │       ├── Toast.tsx
│   │       └── ToastContainer.tsx
│   ├── hooks/
│   │   ├── useWorkflow.ts
│   │   ├── useHistory.ts
│   │   ├── useConnections.ts
│   │   ├── useExecution.ts
│   │   ├── useCanvas.ts
│   │   └── useKeyboard.ts
│   ├── stores/
│   │   ├── workflowStore.ts
│   │   ├── uiStore.ts
│   │   └── executionStore.ts
│   ├── services/
│   │   ├── validation.ts
│   │   ├── execution.ts
│   │   ├── storage.ts
│   │   ├── export.ts
│   │   └── templates.ts
│   ├── utils/
│   │   ├── math/
│   │   │   ├── geometry.ts
│   │   │   └── pathCalculation.ts
│   │   ├── types.ts
│   │   ├── constants.ts
│   │   └── helpers.ts
│   ├── styles/
│   │   ├── globals.css
│   │   └── components.css
│   ├── App.tsx
│   └── main.tsx
├── public/
│   └── index.html
├── tests/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── utils/
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## 📋 **Migration Steps:**

### **Step 1: Project Setup**
```bash
# Create React + TypeScript project
npm create vite@latest workflow-builder -- --template react-ts
cd workflow-builder

# Install dependencies
npm install zustand lucide-react @types/uuid
npm install -D tailwindcss postcss autoprefixer
npm install -D vitest @testing-library/react jsdom
```

### **Step 2: Extract Core Logic**
```typescript
// src/services/validation.ts
export interface ValidationResult {
  errors: string[];
  warnings: string[];
}

export class ValidationEngine {
  static validateWorkflow(nodes: Node[], connections: Connection[]): ValidationResult {
    // Move validation logic here
  }
}
```

### **Step 3: Create Components**
```typescript
// src/components/nodes/NodeComponent.tsx
interface NodeComponentProps {
  node: Node;
  isSelected: boolean;
  isExecuting: boolean;
  onSelect: () => void;
  onMove: (position: Position) => void;
  onDelete: () => void;
  onConnect: () => void;
}

export const NodeComponent: React.FC<NodeComponentProps> = ({
  node,
  isSelected,
  isExecuting,
  // ... props
}) => {
  return (
    <div className={`node ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
      {/* Component JSX */}
    </div>
  );
};
```

### **Step 4: Implement State Management**
```typescript
// src/stores/workflowStore.ts
import { create } from 'zustand';

interface WorkflowState {
  nodes: Node[];
  connections: Connection[];
  selectedNodeId: string | null;
  // Actions
  addNode: (node: Node) => void;
  updateNode: (id: string, updates: Partial<Node>) => void;
  deleteNode: (id: string) => void;
  // ... more actions
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  connections: [],
  selectedNodeId: null,
  
  addNode: (node) => set(state => ({
    nodes: [...state.nodes, node]
  })),
  
  updateNode: (id, updates) => set(state => ({
    nodes: state.nodes.map(node => 
      node.id === id ? { ...node, ...updates } : node
    )
  })),
  
  deleteNode: (id) => set(state => ({
    nodes: state.nodes.filter(node => node.id !== id),
    connections: state.connections.filter(conn => 
      conn.from !== id && conn.to !== id
    )
  }))
}));
```

### **Step 5: Add Testing**
```typescript
// tests/services/validation.test.ts
import { describe, it, expect } from 'vitest';
import { ValidationEngine } from '../../src/services/validation';

describe('ValidationEngine', () => {
  it('should detect circular dependencies', () => {
    const nodes = [
      { id: '1', type: 'llm', label: 'LLM 1' },
      { id: '2', type: 'email', label: 'Email 2' }
    ];
    const connections = [
      { from: '1', to: '2' },
      { from: '2', to: '1' }
    ];
    
    const result = ValidationEngine.validateWorkflow(nodes, connections);
    expect(result.errors).toContain('Workflow contains circular dependencies');
  });
});
```

## 🎯 **Benefits of This Approach:**

### **Developer Experience:**
- ✅ **Hot reload** during development
- ✅ **Type safety** prevents runtime errors
- ✅ **Better IDE support** with TypeScript
- ✅ **Component testing** with testing library
- ✅ **Code splitting** for better performance

### **Project Maintenance:**
- ✅ **Modular structure** - easy to find and edit files
- ✅ **Reusable components** - DRY principle
- ✅ **Clear separation of concerns** - UI, logic, services
- ✅ **Version control friendly** - smaller, focused commits

### **Performance & Scale:**
- ✅ **Tree shaking** - only load used code
- ✅ **Code splitting** - load components on demand
- ✅ **Bundle optimization** - minification, compression
- ✅ **PWA support** - offline functionality

## 🚀 **Quick Start Command:**
```bash
# Copy current HTML functionality to React
# This would be the fastest way to modernize:

npm create vite@latest workflow-builder -- --template react-ts
# Then copy the logic from the HTML file to appropriate TypeScript files
# Estimated time: 2-3 days for full migration
```

## 💡 **Recommendation:**

**Start with React + TypeScript** - it's the best balance of:
- Modern development experience
- Type safety for complex logic
- Large ecosystem and community
- Easy to hire developers for
- Can be deployed anywhere

The current single HTML file is great as a **prototype/demonstration**, but for a production application, proper architecture will save you months of maintenance headaches.
