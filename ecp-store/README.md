# ECP Store - Global State Management Microfrontend

> A specialized microfrontend that provides centralized Redux state management for the entire ECP Portal ecosystem. This application exposes a global store that is shared across all microfrontends (Portal, Compute, Network, Storage) enabling seamless cross-application state synchronization and communication.

## State Management Architecture Overview

ECP Store functions as the **Global State Provider** in the microfrontend architecture:

- **Global Redux Store**: Centralized state management shared across all microfrontends
- **Cross-MFE Communication**: Enables state synchronization between Portal, Compute, Network, and Storage
- **State Isolation**: Maintains separate namespaces for each microfrontend while allowing shared state
- **Module Federation**: Exposes Redux store and actions as federated modules

### Key Responsibilities

- **Authentication State**: User sessions, permissions, and role management
- **Application State**: Global UI state, notifications, and user preferences  
- **Cross-MFE Data**: Shared data between Compute, Network, and Storage modules
- **Cache Management**: Centralized API response caching and synchronization

### Environment Configuration

The store supports multiple environments through dedicated Vite configurations:
- `vite.config.ts` - Local development with Redux DevTools
- `vite.config.dev.ts` - Development environment
- `vite.config.uat.ts` - User Acceptance Testing
- `vite.config.pt.ts` - Performance Testing  
- `vite.config.prod.ts` - Production environment

Each environment configuration manages:
- Redux DevTools enablement
- API endpoint configurations
- State persistence settings
- Performance optimizations

## Table of Contents

- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Internationalization](#internationalization)
- [Best Practices](#best-practices)
- [Naming Conventions](#naming-conventions)
- [Technology Stack](#technology-stack)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before running the application, ensure you have:
- Node.js (version 22.2 or higher)
- npm package manager
- Visual Studio Code
- Git

## Getting Started

### State Management Service Setup

As the global state management service, ecp-store must be running before other microfrontends can access shared state.

To run and build this application locally, follow these steps:

1. **Configure environment variables** (local config first)
   ```bash
   # Navigate to config folder and create local environment file
   cd config
   cp .env.local.example .env.local
   # Edit .env.local with your specific port configurations and API endpoints
   # Configure BASE_URL for API connections
   ```

2. **Checkout the git code**
   ```bash
   git clone https://github.tcsecp.com/ECP-UI/ecp-store.git
   git checkout {yourbranch}
   # Example: git checkout feature/new-design
   ```

3. **Setup proxy for installation** (if required in your network)
   ```bash
   npm config --global set proxy http://{proxy-ip}:{proxy-port}
   npm config --global set https-proxy http://{proxy-ip}:{proxy-port}
   ```

4. **Install dependencies**
   ```bash
   npm install --verbose
   ```

5. **Configure API Base URL** (edit `vite.config.ts`)
   
   The store manages API connections for all microfrontends. Update the `BASE_URL` in the `define` section based on your development environment:
   
   **Primary Option - Gateway (VM Environment):**
   ```typescript
   BASE_URL: 'https://ecpportal.tcsecp.com/ecp-gateway'  // Main gateway - recommended for development
   ```
   
   **Fallback Option 1 - Gateway Mock (when real APIs unavailable):**
   ```typescript
   BASE_URL: 'https://ecpportal.tcsecp.com/ecp-gateway/mock'  // Mock responses when real APIs are down
   ```
   
   **Fallback Option 2 - Direct Python APIs (when gateway is down):**
   ```typescript
   BASE_URL: 'https://172.10.10.224'  // Direct Python APIs - use when gateway unavailable
   ```
   
   **Fallback Option 3 - Local Mock Server (local development):**
   ```typescript
   BASE_URL: 'http://localhost:8080'  // Node.js mock server for local development
   ```
   
   **To setup Local Mock Server:**
   ```bash
   # Clone and run the ECP mock server repository
   git clone https://github.tcsecp.com/ECP/ecp-mock.git
   cd ecp-mock
   npm install
   node index.js  # Starts on localhost:8080
   ```
   
   **Usage Priority:**
   1. **Gateway** - Primary choice for development with real APIs
   2. **Gateway Mock** - When APIs unavailable but gateway accessible  
   3. **Direct Python APIs** - When gateway down but backend accessible
   4. **Local Mock Server** - For completely local development

6. **Build the store application**
   ```bash
   npm run build
   ```

7. **Run the store service**
   ```bash
   # Development mode with Redux DevTools enabled
   npm run dev
   
   # Preview built application  
   npm run preview
   
   # Watch mode for continuous development
   npm run build:watch
   
   # Quick setup and run with watch mode
   npm run init-app
   ```

   **Important**: The store service must be running and accessible before starting other microfrontends that depend on shared state (ecp-portal, ecp-compute, ecp-network, ecp-storage).

7. **Accept SSL Certificates (Important for HTTPS APIs)**
   
   Before running the application, you must accept the SSL certificates to avoid CORS errors:
   
   **For Gateway API:**
   ```bash
   # Open in browser and accept security risk
   https://ecpgateway.tcsecp.com
   ```
   
   **For Direct Python APIs:**
   ```bash
   # Open in browser and accept security risk  
   https://172.10.10.224
   ```
   
   **⚠️ Important:** The SSL certificates in development environment are not trusted. You must:
   1. Open each HTTPS URL in your browser
   2. Click "Advanced" when you see the security warning
   3. Click "Proceed to [URL] (unsafe)" or "Accept Risk and Continue"
   4. This allows your application to make API calls without CORS errors
   
   **Note:** You only need to do this once per browser session for each URL you're using.

8. **Run the application**
   ```bash
   npm run preview
   ```

### Quick command list
Run the core sequence of commands (line-by-line):

```bash
npm install
npm run build
npm run preview
```

### SSL Certificate Configuration for Development

When using HTTPS API endpoints (`https://ecpgateway.tcsecp.com` or `https://172.10.10.224`), you must accept the SSL certificates in your browser to prevent CORS errors:

1. **Open the API URL in your browser** (same URL as configured in `BASE_URL`)
2. **Accept the security warning** by clicking "Advanced" → "Proceed to [URL] (unsafe)"
3. **Verify acceptance** by ensuring the page loads (even if it shows an error, the certificate is now trusted)

This step is required because development SSL certificates are self-signed and not trusted by browsers by default. Without accepting these certificates, your application will encounter CORS errors when making API calls.

## Project Structure

```
src/
├── stores/                              # Application store
│   └── AppProvider.tsx                  # App provider for store
│
├── slices/                              # Redux Toolkit slices for state management
│   ├── global-store-slice.ts            # Global state for cross-microfrontend communication
│   └── *.slice.ts                       # State slices for storage functionality
│
├── App.css                              # Main application styles
├── App.tsx                              # Main application component with i18n setup
├── index.css                            # Global CSS styles
├── main.tsx                             # Application entry point
└── vite-env.d.ts                        # Vite environment type definitions
```

## Internationalization

This project uses a centralized internationalization system powered by **ecp-utils-lib**:

### Key Features
- **Storage-Specific Labels**: All UI text managed through appropriate namespaces
- **Global Store Integration**: Supports internationalization for cross-microfrontend features
- **Multi-language Support**: English, French, Spanish, Chinese, Hindi, and more
- **Dot Notation Access**: Use `Utils.translate('designSystem.header.storage')` for storage labels

### Usage in Store Components
```typescript
import { Utils } from 'ecp-utils-lib';

// Design system labels (storage is part of main navigation)
const storageLabel = Utils.translate('designSystem.header.storage');
const containersLabel = Utils.translate('designSystem.header.containers');

// Common labels shared across modules
const saveButton = Utils.translate('common.save');
const createButton = Utils.translate('common.create');
const deleteButton = Utils.translate('common.delete');

// Status and action labels
const runningStatus = Utils.translate('common.running');
const actionsLabel = Utils.translate('common.actions');
```

### Store Language Structure
```typescript
// Storage-related labels are primarily in designSystem namespace
"designSystem": {
  "header": {
    "storage": "Storage",
    "containers": "Containers",
    "containersDescription": "Manage and allocate storage.",
    "shares": "Shares",
    "shareSnapshots": "Share Snapshots",
    "shareServices": "Share Services"
  }
}
```

### Global Store Features
- **Cross-Microfrontend State**: Manages shared state between compute, network, identity modules
- **Internationalization Coordination**: Ensures consistent language settings across all microfrontends
- **Theme Management**: Centralized theme and UI preferences
- **Authentication State**: Shared authentication state across modules

## Best Practices

### Development Guidelines
1. **Internationalization First**: Always use `Utils.translate()` for UI text, never hardcode strings
2. **Global State Management**: Use store slices appropriately for cross-microfrontend communication
3. **Performance Optimization**: Always lazy-load routes for better app performance
4. **URL Conventions**: Use kebab-case for URLs/routes (e.g., `/volumes`, `/volume-details`)
5. **Type Safety**: Define feature-specific TypeScript interfaces for storage models
6. **Shared Dependencies**: Use ecp-design-system for common UI components, ecp-utils-lib for utilities

### Code Organization
1. **Component Structure**: Follow the established folder hierarchy (list/detail/create patterns)
2. **Global Store**: Keep global state minimal and focused on cross-microfrontend needs
3. **State Management**: Use Redux Toolkit slices for complex state, local state for simple UI state
4. **Constants**: Put API endpoints and configuration in constants folder

### Git Workflow
1. **Pre-commit**: Always `git pull` before committing to avoid merge conflicts
2. **Feature Branches**: Create feature branches from develop/release branch
3. **Pull Requests**: Raise PR from feature branch to release branch upon completion
4. **Code Quality**: Use SonarQube IDE plugin (VS Code) to identify issues early

### Global Store Best Practices
1. **Minimal Global State**: Only store state that needs to be shared across microfrontends
2. **Immutable Updates**: Use Redux Toolkit for proper immutable state updates
3. **Type Safety**: Define TypeScript interfaces for all global state shapes
4. **Documentation**: Document global state structure and usage patterns

## Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| **Folders** | kebab-case | `volume-list`, `snapshot-details` |
| **Components (.tsx files)** | kebab-case | `volume-list.tsx`, `backup-details.tsx` |
| **TypeScript files** | kebab-case | `storage-service.ts`, `api-client.ts` |
| **Routes/URLs** | kebab-case | `/volumes`, `/snapshots` |
| **Variables/Functions** | camelCase | `fetchVolumes`, `snapshotList` |
| **Classes/Interfaces** | PascalCase | `StorageService`, `VolumeModel` |
| **Constants/Enums** | UPPER_SNAKE_CASE | `API_ENDPOINTS`, `STORAGE_TYPES` |

## Technology Stack

### Core Technologies
- **Frontend Framework**: React 19+ with TypeScript
- **Styling**: SCSS modules with Material-UI integration
- **State Management**: Redux Toolkit with RTK Query for API state
- **Routing**: React Router v6 with lazy loading
- **Testing**: Jest + React Testing Library
- **Build Tool**: Vite for fast development and optimized builds
- **Package Manager**: npm

### Shared Dependencies
- **ecp-design-system**: Shared UI components (header, navigation, buttons, etc.)
- **ecp-utils-lib**: Utilities and internationalization service
- **Material-UI**: Component library (@mui/material, @mui/icons-material)
- **Emotion**: CSS-in-JS styling (@emotion/react, @emotion/styled)

### Store-Specific Features
- **Global State Management**: Cross-microfrontend state coordination
- **Storage APIs**: Volume, snapshot, backup management interfaces
- **Policy Engine**: Storage policy management and enforcement
- **Inter-Module Communication**: State synchronization across microfrontends

### Development Tools
- **TypeScript**: Full type safety across the application
- **ESLint**: Code linting and style enforcement
- **Vite**: Development server with HMR (Hot Module Replacement)
- **SCSS**: Advanced styling with variables and mixins

## Troubleshooting

### Common Issues and Solutions

#### Dependency Resolution Issues
**Issue**: `Module not found: Can't resolve 'ecp-design-system'` or `'ecp-utils-lib'`
**Solution**: 
1. Ensure both shared libraries are built and linked:
   ```bash
   # In each shared library folder
   npm run build
   npm link
   
   # In ecp-store folder
   npm link ecp-design-system ecp-utils-lib
   ```

#### Global State Issues
**Issue**: `State not synchronized across microfrontends`
**Solution**: 
1. Verify global store slices are properly configured
2. Check that state updates are using proper Redux Toolkit patterns
3. Ensure cross-microfrontend communication channels are established

#### Build Issues
**Issue**: `Type errors during build`
**Solution**: 
1. Ensure TypeScript dependencies are up to date
2. Check that ecp-utils-lib types are properly exported
3. Run `npm run lint` to catch linting issues

#### Internationalization Issues
**Issue**: `Utils.translate is not a function`
**Solution**: 
1. Verify ecp-utils-lib is properly linked and imported
2. Check that the Utils service is exported correctly from ecp-utils-lib
3. Ensure language files are built into the ecp-utils-lib distribution

#### Development Server Issues
**Issue**: `Vite dev server fails to start`
**Solution**: 
1. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
2. Check port availability (default 5173)
3. Verify all peer dependencies are satisfied

#### Environment Configuration Issues
**Issue**: `Port conflicts or microfrontend communication issues`
**Solution**: 
1. Verify .env.local file is properly configured with correct ports
2. Check that all microfrontend URLs are correctly set
3. Ensure no port conflicts with other running services

### Getting Help
- Check the main ECP-UI repository documentation
- Review ecp-design-system README for component usage
- Review ecp-utils-lib README for utility functions and internationalization