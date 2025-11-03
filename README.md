# AI Workflow Builder

A modern, visual workflow builder for creating AI-powered workflows with drag-and-drop interface, built with React, TypeScript, and Vite.

![AI Workflow Builder](https://via.placeholder.com/800x400/3b82f6/ffffff?text=AI+Workflow+Builder)

## ✨ Features

### 🎨 Visual Workflow Design
- **Drag & Drop Interface**: Intuitive node-based workflow creation
- **Real-time Validation**: Immediate feedback on workflow structure
- **Connection System**: Visual connections between workflow nodes
- **Canvas Controls**: Zoom, pan, and grid snap functionality

### 🤖 Node Types
- **Triggers**: Webhook triggers and event sources
- **Inputs**: Text, number, and data input nodes
- **AI Models**: OpenAI integration for text generation
- **Actions**: HTTP requests, email sending, data processing
- **Control Flow**: Conditional logic, loops, and branching

### ⚡ Advanced Features
- **Undo/Redo System**: 50-step history with keyboard shortcuts
- **Auto-save**: Automatic workflow persistence
- **Execution Engine**: Simulated workflow execution with animations
- **Validation Engine**: Circular dependency detection and validation
- **Export/Import**: JSON workflow sharing and backup
- **Example Workflows**: Pre-built RAG ingestion and chat workflows

### ⌨️ Keyboard Shortcuts
- `Ctrl+Z` / `Ctrl+Y` - Undo/Redo
- `Ctrl+S` - Save workflow
- `Delete` - Remove selected node
- `+/-` - Zoom in/out
- `F5` - Execute workflow
- `Escape` - Clear selection

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm, yarn, or pnpm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ai-workflow-builder
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Canvas.tsx       # Main workflow canvas
│   ├── Header.tsx       # Application header
│   ├── Node.tsx         # Individual node component
│   ├── NodePalette.tsx  # Node type library
│   ├── PropertiesPanel.tsx # Node configuration
│   ├── ExecutionPanel.tsx  # Workflow execution
│   ├── ConnectionLine.tsx  # SVG connection lines
│   └── Toast.tsx        # Notification system
├── hooks/              # Custom React hooks
├── services/           # API and external services
├── store/              # Zustand state management
│   └── workflowStore.ts # Main workflow state
├── types/              # TypeScript definitions
│   └── workflow.ts     # Workflow data types
├── utils/              # Utility functions
│   ├── cn.ts          # Class name utilities
│   ├── validation.ts  # Workflow validation
│   ├── execution.ts   # Workflow execution engine
│   └── helpers.ts     # General utilities
├── styles/             # CSS styles
│   └── globals.css    # Global styles with Tailwind
└── App.tsx            # Main application component
```

## 🏗️ Architecture

### State Management
- **Zustand** for lightweight state management
- Centralized workflow state with persistence
- Auto-save functionality with debouncing
- Undo/redo with 50-step history

### Component Architecture
- **Functional Components**: Modern React with hooks
- **TypeScript**: Full type safety throughout
- **Tailwind CSS**: Utility-first styling
- **Component Composition**: Modular, reusable components

### Node System
- **Type-Safe Nodes**: Strongly typed node definitions
- **Extensible**: Easy to add new node types
- **Configurable**: Dynamic property panels
- **Connection Validation**: Automatic connection checking

## 🎯 Node Types

### Triggers
- **Webhook Trigger**: HTTP endpoint for workflow activation

### Inputs
- **Text Input**: Single/multi-line text input
- **Number Input**: Numeric input with validation

### AI Models
- **OpenAI Chat**: GPT-3.5/GPT-4 integration
- **Embeddings**: Text embedding generation

### Actions
- **HTTP Request**: REST API calls
- **Send Email**: Email notifications

### Control Flow
- **If Condition**: Conditional branching
- **Loop**: For/while loop execution

## 🔧 Development

### Adding New Node Types

1. **Define Node Type** (in `src/types/workflow.ts`):
   ```typescript
   {
     id: 'custom-node',
     name: 'Custom Node',
     category: 'action',
     icon: '🔧',
     description: 'Custom functionality',
     defaultConfig: { /* default settings */ },
     inputs: [/* input ports */],
     outputs: [/* output ports */]
   }
   ```

2. **Add Execution Logic** (in `src/utils/execution.ts`):
   ```typescript
   case 'custom-node':
     return handleCustomNode(node, inputs);
   ```

3. **Update Node Palette** (automatically included)

### Custom Execution Logic

```typescript
async function handleCustomNode(node: Node, inputs: { [key: string]: any }): Promise<any> {
  // Your custom logic here
  return { result: 'success' };
}
```

## 🧪 Testing

```bash
# Run linting
npm run lint

# Type checking
npm run type-check

# Build verification
npm run build
```

## 📊 Features in Detail

### Workflow Validation
- **Circular Dependency Detection**: Prevents infinite loops
- **Missing Required Inputs**: Validates node connections
- **Orphaned Nodes**: Identifies unconnected nodes
- **Type Checking**: Validates data type compatibility

### Execution Engine
- **Topological Sorting**: Ensures proper execution order
- **Node Status Tracking**: Real-time execution progress
- **Error Handling**: Graceful error management
- **Performance Metrics**: Execution timing and logs

### Persistence
- **Local Storage**: Auto-save every 2 seconds
- **Export/Import**: JSON-based workflow sharing
- **Version History**: Undo/redo with state snapshots
- **Cross-tab Sync**: Real-time state synchronization

## 🎨 UI Components

### Canvas
- **Infinite Canvas**: Unlimited workflow space
- **Grid System**: Snap-to-grid positioning
- **Zoom Controls**: 25% to 200% zoom levels
- **Pan Navigation**: Drag to navigate large workflows

### Node Components
- **Visual Status**: Executing, completed, error states
- **Port System**: Input/output connection points
- **Context Menu**: Quick actions (delete, duplicate, config)
- **Drag & Drop**: Smooth node repositioning

### Panels
- **Node Palette**: Categorized node library
- **Properties Panel**: Dynamic configuration forms
- **Execution Panel**: Real-time execution status
- **Header Toolbar**: Quick access to common actions

## 🚀 Performance

- **Optimized Rendering**: Efficient React rendering
- **Virtualized Lists**: Large workflow support
- **Debounced Updates**: Smooth UI interactions
- **Memory Management**: Efficient state handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the inline code comments
- **Examples**: Load example workflows from the header
- **Issues**: Report bugs via GitHub issues
- **Discussions**: Use GitHub discussions for questions

## 🗺️ Roadmap

- [ ] **Backend Integration**: Real API connections
- [ ] **Team Collaboration**: Multi-user workflows
- [ ] **Version Control**: Advanced workflow versioning
- [ ] **Templates Marketplace**: Shared workflow templates
- [ ] **Advanced Analytics**: Execution metrics and insights
- [ ] **Plugin System**: Extensible node architecture

## 🏆 Acknowledgments

- **React Team** - Amazing framework
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Beautiful styling system
- **Lucide Icons** - Comprehensive icon library
- **Zustand** - Simple state management
- **TypeScript** - Type safety and developer experience

---

Built with ❤️ by the AI Workflow Builder team