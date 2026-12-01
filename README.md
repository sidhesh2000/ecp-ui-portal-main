# ECP UI Portal

> **Enterprise Cloud Portal (ECP)** - A comprehensive microfrontend ecosystem for managing cloud infrastructure resources including compute, network, and storage. Built with React, TypeScript, Module Federation, and Redux.

## 📋 Table of Contents

- [🏗️ Project Overview](#️-project-overview)
- [🏛️ Architecture](#️-architecture)
- [🚀 Quick Start](#-quick-start)
- [🛠️ Development Setup](#️-development-setup)
- [⚙️ Configuration](#️-configuration)
- [📁 Project Structure](#-project-structure)
- [🔧 Manual Setup](#-manual-setup)
- [📖 Component Documentation](#-component-documentation)
- [🚨 Troubleshooting](#-troubleshooting)

---

## 🏗️ Project Overview

ECP UI Portal is a **microfrontend** containing multiple interconnected applications that together form a complete cloud management portal. The architecture leverages **Module Federation** for runtime composition and **shared libraries** for consistent UI and functionality.

### 🎯 Key Capabilities

- **Cloud Resource Management**: Compute instances, networks, storage volumes
- **Microfrontend Architecture**: Independent deployable applications that work together
- **Shared Component System**: Consistent UI/UX across all applications
- **Real-time State Management**: Redux-based cross-application state synchronization
- **Development Tools**: Automated development environment setup
- **Mock API Support**: Complete offline development capabilities

---

## 🏛️ Architecture

### Microfrontend Ecosystem

```mermaid
graph TB
    subgraph "Shared Libraries"
        UTILS[ecp-utils-lib<br/>Utilities & i18n]
        DESIGN[ecp-design-system<br/>UI Components]
        UTILS --> DESIGN
    end
    
    subgraph "Core Applications"
        direction TB
        SHELL[ecp-portal<br/>Shell Application<br/>Port: 7001]
        STORE[ecp-store<br/>Global State Management<br/>Port: 11000]
        
        subgraph "Child Microfrontends"
            COMPUTE[ecp-compute<br/>Compute Management<br/>Port: 14000]
            NETWORK[ecp-network<br/>Network Management<br/>Port: 12000]
            STORAGE[ecp-storage<br/>Storage Management<br/>Port: 18000]
        end
    end
    
    subgraph "Development Tools"
        MOCK[ecp-mock<br/>API Server<br/>Port: 8080]
    end
    
    %% Library Dependencies
    DESIGN --> SHELL
    DESIGN --> COMPUTE
    DESIGN --> NETWORK
    DESIGN --> STORAGE
    UTILS --> SHELL
    UTILS --> COMPUTE
    UTILS --> NETWORK
    UTILS --> STORAGE
    
    %% Application Relationships
    SHELL --> STORE
    SHELL --> COMPUTE
    SHELL --> NETWORK
    SHELL --> STORAGE
    
    %% State Management
    STORE --> COMPUTE
    STORE --> NETWORK
    STORE --> STORAGE
    
    %% Mock APIs
    MOCK -.-> STORE
    
    %% Styling
    classDef library fill:#e1f5fe,stroke:#01579b
    classDef shell fill:#f3e5f5,stroke:#4a148c
    classDef store fill:#fff3e0,stroke:#e65100
    classDef child fill:#e8f5e8,stroke:#1b5e20
    classDef mock fill:#fce4ec,stroke:#880e4f
    
    class UTILS,DESIGN library
    class SHELL shell
    class STORE store
    class COMPUTE,NETWORK,STORAGE child
    class MOCK mock
```

### Component Roles

| Component | Type | Purpose | Port | Documentation |
|-----------|------|---------|------|---------------|
| **ecp-portal** | Shell MFE | Main application host, orchestrates all child MFEs | 7001 | [README](ecp-portal/README.md) |
| **ecp-store** | State MFE | Global Redux store shared across all applications | 11000 | [README](ecp-store/README.md) |
| **ecp-compute** | Child MFE | Virtual machines and compute resource management | 14000 | [README](ecp-compute/README.md) |
| **ecp-network** | Child MFE | Network infrastructure and security management | 12000 | [README](ecp-network/README.md) |
| **ecp-storage** | Child MFE | Storage volumes and backup management | 18000 | [README](ecp-storage/README.md) |
| **ecp-design-system** | Library | Shared React UI components and design tokens | - | [README](ecp-design-system/README.md) |
| **ecp-utils-lib** | Library | Utilities, internationalization, and common functions | - | [README](ecp-utils-lib/README.md) |
| **ecp-mock** | API Server | Mock backend APIs for local development | 8080 | [README](ecp-mock/README.md) |

### Data Flow

1. **ecp-portal** acts as the shell application loading all child microfrontends
2. **ecp-store** provides centralized state management via Redux
3. Child MFEs (**compute**, **network**, **storage**) render within portal and share state
4. **ecp-design-system** ensures UI consistency across all applications
5. **ecp-utils-lib** provides shared utilities and internationalization
6. **ecp-mock** serves API endpoints when real backend is unavailable

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: Version 22.2 or higher
- **npm**: Package manager
- **Git**: Version control
- **Windows PowerShell**: For automated scripts

### Automated Setup (Recommended)

The fastest way to get the entire ECP ecosystem running locally:

```bash
# Navigate to the project root
cd ecp-ui-portal

# Run the automated launcher
./ecp-dev-tools/launch-ecp-dev.bat
```

**Available Options:**

**Option 1 - Manual Start**: Interactive prompts for each step
- Dependency installation prompts
- Mock service selection
- Individual microfrontend selection
- Step-by-step control

**Option 2 - Auto Start (HMR Mode)**: Fully automated development environment
- **Hot Module Replacement (HMR)**: Live code changes instantly reflected in browser
- **Watch Mode**: Automatic rebuilds when files change
- **Development Server**: All apps run with `npm run init-app` for live reload
- **Shared Library Linking**: Automatic build and linking of libraries
- **No Restarts Needed**: Code changes trigger automatic updates

📚 **For detailed configuration options**: See [Dev Tools README](ecp-dev-tools/README.md)

### Accessing the Application

Once started successfully:

- **ECP Portal (Main App)**: http://localhost:7001
- **Store (Global State)**: http://localhost:11000
- **Compute Management**: http://localhost:14000
- **Network Management**: http://localhost:12000
- **Storage Management**: http://localhost:18000
- **Mock API Server**: http://localhost:8080

---

## 🛠️ Development Setup

### Development Workflow

The development environment supports **Hot Module Replacement (HMR)** for rapid development:

1. **Code Changes**: Modify any source file in any microfrontend
2. **Automatic Rebuild**: Shared libraries rebuild automatically when changed
3. **Live Reload**: Microfrontends refresh automatically to reflect changes
4. **State Persistence**: Redux state maintained across reloads

### Mock API Configuration

For local development without backend access:

1. **Start Mock Server** (if not started automatically):
   ```bash
   cd ecp-mock
   npm install
   npm start
   ```

2. **Configure API Endpoints** in `ecp-store/vite.config.ts`:
   ```typescript
   define: {
     'process.env': {
       // Use mock server
       BASE_URL: 'http://localhost:8080',
       
       // Or use gateway (requires VM access)
       // BASE_URL: 'https://ecpportal.tcsecp.com/ecp-gateway',
     }
   }
   ```

### Shared Library Development

When modifying shared libraries (`ecp-design-system` or `ecp-utils-lib`):

```bash
# Build and link design system
cd ecp-design-system
npm run init-app  # Builds in watch mode and links

# Build and link utils library  
cd ecp-utils-lib
npm run init-app  # Builds in watch mode and links
```

---

## ⚙️ Configuration

### API Endpoint Configuration

The primary API configuration is managed in `ecp-store/vite.config.ts`. Update the `BASE_URL` based on your development needs:

#### Local Development Options

```typescript
// Option 1: Use Mock Server (No VM required)
BASE_URL: 'http://localhost:8080',

// Option 2: Use Gateway Mock (Requires internet)
BASE_URL: 'https://ecpportal.tcsecp.com/ecp-gateway/mock',

// Option 3: Use Real Gateway (Requires VM access)  
BASE_URL: 'https://ecpportal.tcsecp.com/ecp-gateway',

// Option 4: Direct Python APIs (Requires direct access)
BASE_URL: 'https://172.10.10.224',
```

> **Note**: For local development, properties are defined in `vite.config.ts` files. For deployment environments, configuration comes from `helm/values-{env}.yaml`

### Port Configuration

Default port assignments (configurable in dev-tools):

```powershell
# ecp-dev-tools/ecp-auto-start-dev-config.ps1
$MFE_DEFINITIONS = @{
    'ecp-portal' = @{ Port = 7001; DisplayName = 'ECP Portal (Shell)' }
    'ecp-store' = @{ Port = 11000; DisplayName = 'ECP Store (State)' }
    'ecp-compute' = @{ Port = 14000; DisplayName = 'ECP Compute' }
    'ecp-network' = @{ Port = 12000; DisplayName = 'ECP Network' }
    'ecp-storage' = @{ Port = 18000; DisplayName = 'ECP Storage' }
}
```

### Environment Configuration

Each microfrontend uses a **config folder** with environment-specific Vite configurations that generate the final build configuration at runtime:

**Configuration Structure:**
```
ecp-portal/config/
├── vite-utils.ts              # Shared configuration utilities
├── scripts/                   # Build-time configuration scripts  
└── .env.local.example         # Environment template (ports only)
```

**Environment-Specific Builds:**
```bash
# Local Development
npm run dev                    # Uses vite.config.ts

# Environment-Specific Deployments  
npm run deploy -- --config vite.config.dev.ts     # Development
npm run deploy -- --config vite.config.uat.ts     # UAT
npm run deploy -- --config vite.config.pt.ts      # Performance Testing
npm run deploy -- --config vite.config.prod.ts    # Production
```

**How It Works:**
- Each environment file (e.g., `vite.config.dev.ts`) defines environment-specific properties
- Build-time utilities in `config/scripts/` load and merge configurations
- Final Vite config is generated dynamically based on the target environment
- Pipeline deployments use `--config` parameter to specify target environment
- Runtime properties are injected from `helm/values-{env}.yaml` during deployment

---

## 📁 Project Structure

```
ecp-ui-portal/
├── 📄 README.md                    # This file
├── 📁 ecp-dev-tools/               # Development automation scripts
│   ├── 🚀 launch-ecp-dev.bat      # Main launcher script
│   ├── ⚡ auto-start-ecp-portal-dev-server.ps1
│   └── 📋 manual/                   # Manual setup scripts
│
├── 🏠 ecp-portal/                  # Shell application (Port: 7001)
│   ├── 📦 package.json
│   ├── ⚙️ vite.config.ts
│   └── 📁 src/                     # Portal shell source code
│
├── 🏪 ecp-store/                   # Global state management (Port: 11000)  
│   ├── 📦 package.json
│   ├── ⚙️ vite.config.ts           # API configuration here
│   └── 📁 src/                     # Redux store and slices
│
├── 💻 ecp-compute/                 # Compute MFE (Port: 14000)
│   ├── 📦 package.json
│   ├── ⚙️ vite.config.ts
│   └── 📁 src/                     # Compute management UI
│
├── 🌐 ecp-network/                 # Network MFE (Port: 12000)
│   ├── 📦 package.json  
│   ├── ⚙️ vite.config.ts
│   └── 📁 src/                     # Network management UI
│
├── 💾 ecp-storage/                 # Storage MFE (Port: 18000)
│   ├── 📦 package.json
│   ├── ⚙️ vite.config.ts  
│   └── 📁 src/                     # Storage management UI
│
├── 🎨 ecp-design-system/           # Shared component library
│   ├── 📦 package.json
│   ├── 🔧 vite.config.ts
│   └── 📁 src/                     # React components and styles
│
├── 🛠️ ecp-utils-lib/              # Shared utilities library
│   ├── 📦 package.json
│   ├── 🔧 vite.config.ts  
│   └── 📁 src/                     # Utilities and i18n
│
└── 🧪 ecp-mock/                    # Mock API server (Port: 8080)
    ├── 📦 package.json
    ├── 🗄️ index.js                # Express server
    ├── 📁 routes/                  # API route definitions
    └── 📁 data/                    # Mock data files
```

---

## 🔧 Manual Setup

If you prefer manual control or the automated scripts don't work:

### 1. Install Dependencies

```bash
# Install dependencies for all applications
cd ecp-portal && npm install && cd ..
cd ecp-store && npm install && cd ..  
cd ecp-compute && npm install && cd ..
cd ecp-network && npm install && cd ..
cd ecp-storage && npm install && cd ..
cd ecp-design-system && npm install && cd ..
cd ecp-utils-lib && npm install && cd ..
cd ecp-mock && npm install && cd ..
```

### 2. Build and Link Shared Libraries

```bash
# Build and link utilities library
cd ecp-utils-lib
npm run deploy
cd ..

# Build and link design system (depends on utils)
cd ecp-design-system  
npm run deploy
cd ..
```

### 3. Start Mock Server (Optional)

```bash
cd ecp-mock
npm start &
cd ..
```

### 4. Start Microfrontends

Choose one of the two approaches:

**Option A: Development Mode with HMR (Recommended for active development)**
```bash
# Terminal 1: Store (must start first)
cd ecp-store && npm run init-app

# Terminal 2: Portal (shell application)  
cd ecp-portal && npm run init-app

# Terminal 3: Compute
cd ecp-compute && npm run init-app

# Terminal 4: Network
cd ecp-network && npm run init-app

# Terminal 5: Storage
cd ecp-storage && npm run init-app
```

**Option B: Production-like Mode (For testing without active development)**
```bash
# Terminal 1: Store (must start first)
cd ecp-store && npm run deploy

# Terminal 2: Portal (shell application)  
cd ecp-portal && npm run deploy

# Terminal 3: Compute
cd ecp-compute && npm run deploy

# Terminal 4: Network
cd ecp-network && npm run deploy

# Terminal 5: Storage
cd ecp-storage && npm run deploy
```

**Key Differences:**
- `npm run init-app`: Enables Hot Module Replacement (HMR), live reload, watch mode
- `npm run deploy`: Production-like builds, no HMR, requires manual restart after changes

### 5. Configure API Endpoints

Edit `ecp-store/vite.config.ts` and set the appropriate `BASE_URL` as described in the [Configuration](#️-configuration) section.

---

## 📖 Component Documentation

### [ecp-portal](ecp-portal/README.md) (Shell Application)
- **Purpose**: Main application host that orchestrates all child microfrontends
- **Features**: Authentication, routing, navigation, layout management
- **Key Files**: Module federation configuration, routing setup
- **Dependencies**: ecp-design-system, ecp-utils-lib

### [ecp-store](ecp-store/README.md) (Global State)
- **Purpose**: Centralized Redux state management shared across all MFEs
- **Features**: Cross-MFE state synchronization, API configuration, caching
- **Key Files**: Redux store configuration, API slice definitions  
- **Dependencies**: Redux Toolkit, React Redux

### [ecp-compute](ecp-compute/README.md) (Compute Management)
- **Purpose**: Virtual machine and compute resource management
- **Features**: Instance creation, monitoring, scaling, lifecycle management
- **Integration**: Consumes portal shell and global state
- **Dependencies**: ecp-design-system, ecp-utils-lib

### [ecp-network](ecp-network/README.md) (Network Management)  
- **Purpose**: Network infrastructure and security management
- **Features**: Network creation, subnet management, security groups, load balancers
- **Integration**: Consumes portal shell and global state
- **Dependencies**: ecp-design-system, ecp-utils-lib

### [ecp-storage](ecp-storage/README.md) (Storage Management)
- **Purpose**: Storage volume and backup management  
- **Features**: Volume creation, snapshot management, backup scheduling
- **Integration**: Consumes portal shell and global state
- **Dependencies**: ecp-design-system, ecp-utils-lib

### [ecp-design-system](ecp-design-system/README.md) (UI Library)
- **Purpose**: Shared React component library and design tokens
- **Features**: Buttons, forms, layouts, icons, theming support
- **Distribution**: NPM package linked locally for development
- **Dependencies**: React, Emotion, Material-UI

### [ecp-utils-lib](ecp-utils-lib/README.md) (Utilities Library)
- **Purpose**: Shared utilities and internationalization
- **Features**: Common functions, i18n support, API helpers
- **Distribution**: NPM package linked locally for development  
- **Dependencies**: React, i18next

### [ecp-mock](ecp-mock/README.md) (API Server)
- **Purpose**: Mock backend APIs for local development
- **Features**: Complete API coverage, Swagger documentation, CORS support
- **Usage**: Alternative when real backend APIs are unavailable
- **Port**: 8080

---

## 🚨 Troubleshooting

### Common Issues

#### Port Conflicts
```bash
# Check what's running on a specific port
netstat -ano | findstr :7001

# Kill process if needed
taskkill /PID <process_id> /F
```

#### Shared Library Link Issues
```bash
# Re-link shared libraries
npm unlink ecp-design-system ecp-utils-lib
cd ecp-utils-lib && npm link && cd ..
cd ecp-design-system && npm link ecp-utils-lib && npm link && cd ..
cd ecp-portal && npm link ecp-design-system ecp-utils-lib
```

#### Module Federation Errors
1. Ensure **ecp-store** is running first (provides global state)
2. Check network connectivity between microfrontends
3. Verify port configurations in vite.config.ts files

#### Build Failures
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear build cache
npm run build --force
```

#### Mock Server Issues
- Ensure port 8080 is available
- Check CORS configuration in `ecp-mock/index.js`
- Verify API routes are properly defined in `routes/` directory

### Getting Help

- **Repository**: http://gitea-horizon.tcsecp.com/ECP-UI/ecp-ui-portal
- **Issues**: Check component-specific README files for detailed troubleshooting
- **Development**: Use browser DevTools to inspect Module Federation loading

---

## 💡 Development Tips

### Hot Reload Workflow
1. Start all applications using automated scripts
2. Make changes to any source file  
3. Changes automatically reflect in browser
4. Shared library changes trigger rebuilds across dependent applications

### Debugging Module Federation
- Use browser DevTools Network tab to monitor remote module loading
- Check console for federation-specific errors
- Verify exposed/consumed modules in vite.config.ts files

### Performance Optimization  
- Use `npm run preview` instead of `npm run dev` for production-like testing
- Monitor network requests to identify unnecessary API calls
- Leverage Redux DevTools for state debugging

---

**🎉 Happy Coding!** The ECP Portal ecosystem is designed for scalable, maintainable microfrontend development. Each component can be developed independently while maintaining seamless integration.
