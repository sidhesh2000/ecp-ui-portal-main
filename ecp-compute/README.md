# ECP Compute - Child Microfrontend

> A specialized child microfrontend for managing cloud compute resources including virtual machines, instances, server groups, and related compute infrastructure. Integrates with the ECP Portal (shell application) and utilizes global state management from ECP Store. Features shared UI components via ecp-design-system.

## Microfrontend Architecture Role

ECP Compute functions as a **Child Microfrontend** in the Module Federation architecture:

- **Child Application**: Loaded and managed by ecp-portal (shell application)
- **State Integration**: Connects to ecp-store for global state management
- **Shared Dependencies**: Uses ecp-design-system for UI components and ecp-utils-lib for utilities
- **Domain Focus**: Specialized for compute resource management and operations

### Integration Points

- **Portal Integration**: Exposed routes and components consumed by ecp-portal
- **Store Connection**: Redux state synchronization with ecp-store
- **Design System**: Consistent UI through ecp-design-system components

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

### Child Microfrontend Setup

As a child microfrontend, ecp-compute is designed to be consumed by the ecp-portal shell application. It requires shared dependencies and can be developed independently.

**Prerequisites**: Ensure ecp-store is running for global state management.

To run and build this application locally, follow these steps:

1. **Configure environment variables** (local config first)
   ```bash
   # Navigate to config folder and create local environment file
   cd config
   cp .env.local.example .env.local
   # Edit .env.local with your specific port configurations and API endpoints
   ```

2. **Checkout the git code**
   ```bash
   git clone https://github.tcsecp.com/ECP-UI/ecp-compute.git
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

5. **Build and link shared dependencies** (local development only - production uses Nexus registry)
   - First, prepare the shared libraries by checking out and building:
     ```bash
     # Build ecp-utils-lib
     cd ../ecp-utils-lib
     npm install
     npm run build
     npm link

     # Build ecp-design-system
     cd ../ecp-design-system
     npm install
     npm link ecp-utils-lib
     npm run build
     npm link
     ```
   - Link both dependencies in the `ecp-compute` project:
     ```bash
     cd ../ecp-compute
     npm link ecp-design-system ecp-utils-lib
     ```

6. **Build the compute microfrontend**
   ```bash
   npm run build
   ```

7. **Run the compute microfrontend**
   ```bash
   # Development mode with hot reload
   npm run dev
   
   # Preview built application (required for portal integration testing)
   npm run preview
   
   # Quick setup with dependencies and watch mode
   npm run init-app
   ```

   **Integration Testing**: Run `npm run preview` to make the compute microfrontend available for consumption by ecp-portal at the configured remote URL.

8. **Accept SSL Certificates (Important for HTTPS APIs)**
   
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

8. **Run the application (preview)**
   ```bash
   npm run preview
   ```

### Quick command list
Run the core sequence of commands (line-by-line):

```bash
npm install
npm link ecp-design-system ecp-utils-lib
npm run build
npm run preview
```

## Project Structure

```
src/
├── assets/                              # Static assets (images, icons, etc.)
│
├── common/                              # Shared components specific to compute module
│   ├── breadcrumbs/                     # Breadcrumb navigation component
│   │   ├── breadcrumb.tsx               # Breadcrumb implementation with i18n
│   │   └── breadcrumb.scss              # Breadcrumb styles
│   │
│   ├── buttons/                         # Module-specific button components
│   │   ├── common-button.tsx            # Reusable button component
│   │   └── common-button.scss           # Button styles
│   │
│   └── scss/                            # Global SCSS files
│       └── common.scss                  # Common styles and variables
│
├── constants/                           # Application constants
│   └── api-constant.ts                  # API endpoints and configuration
│
├── models/                              # TypeScript models and interfaces
│   └── *.model.ts                       # Domain-specific model definitions
│
├── pages/                               # Feature pages organized by compute resources
│   ├── instances/                       # Instance management pages
│   │   ├── action-log/                  # Instance action logging
│   │   │   ├── action-log.tsx           # Action log component with i18n
│   │   │   └── action-log.scss          # Action log styles
│   │   │
│   │   ├── console/                     # Instance console access
│   │   │   ├── console.tsx              # Console component with i18n
│   │   │   └── console.scss             # Console styles
│   │   │
│   │   ├── create/                      # Instance creation workflow
│   │   │   ├── create-instance.tsx      # Instance creation form with i18n
│   │   │   └── create-instance.scss     # Creation form styles
│   │   │
│   │   ├── details/                     # Instance detail views
│   │   │   ├── instance-details.tsx     # Instance details with i18n
│   │   │   └── instance-details.scss    # Details styles
│   │   │
│   │   ├── interface-detail/            # Network interface details
│   │   │   ├── interface-detail.tsx     # Interface details with i18n
│   │   │   └── interface-detail.scss    # Interface styles
│   │   │
│   │   ├── list/                        # Instance listing
│   │   │   ├── instance-list.tsx        # Instance list with i18n
│   │   │   └── instance-list.scss       # List styles
│   │   │
│   │   ├── log/                         # Instance logs
│   │   │   ├── log.tsx                  # Log viewer with i18n
│   │   │   └── log.scss                 # Log viewer styles
│   │   │
│   │   └── overview-detail/             # Instance overview
│   │       ├── overview-detail.tsx      # Overview component with i18n
│   │       └── overview-detail.scss     # Overview styles
│   │
│   └── servergroups/                    # Server group management
│       ├── list/                        # Server group listing
│       │   ├── server-groups-list.tsx   # Server groups list with i18n
│       │   └── server-groups-list.scss  # List styles
│       │
│       └── create/                      # Server group creation
│           ├── create-server-group.tsx  # Creation form with i18n
│           └── create-server-group.scss # Creation styles
│
├── routes/                              # Application routing
│   └── router.tsx                       # Main router configuration with lazy loading
│
├── slices/                              # Redux Toolkit slices for state management
│   ├── app-tab-controller-slice.ts      # Tab management slice
│   └── counter-slice.ts                 # Example counter slice (can be replaced)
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
- **Centralized Labels**: All UI text is managed through `ecp-utils-lib` language files
- **Hierarchical Structure**: Labels organized by namespaces (common, compute, designSystem)
- **Multi-language Support**: English, French, Spanish, Chinese, Hindi, and more
- **Dot Notation Access**: Use `Utils.translate('compute.instanceList.instanceName')` for nested labels

### Usage in Components
```typescript
import { Utils } from 'ecp-utils-lib';

// Simple label access
const title = Utils.translate('compute.pageTitle.instanceListTitle');

// Common labels shared across modules
const saveButton = Utils.translate('common.save');

// Design system labels (for header, navigation, etc.)
const dashboardLabel = Utils.translate('designSystem.header.dashboard');
```

### Language Structure
```typescript
"compute": {
  "breadcrumb": {
    "compute": "Compute",
    "instance": "Instance"
  },
  "pageTitle": {
    "instanceListTitle": "Instance",
    "instanceDetailsTitle": "Instance Details"
  },
  "instanceList": {
    "instanceName": "Instance Name",
    "launchInstance": "LAUNCH INSTANCE"
  }
}
```

### Adding New Labels
1. Add labels to appropriate namespace in `ecp-utils-lib/src/constants/language/` files
2. Use dot notation to access: `Utils.translate('compute.newSection.newLabel')`
3. Rebuild and relink ecp-utils-lib if developing locally

## Best Practices

### Development Guidelines
1. **Internationalization First**: Always use `Utils.translate()` for UI text, never hardcode strings
2. **Colocated Testing**: Create test files for components, services, and slices within the same folder
3. **Performance Optimization**: Always lazy-load routes for better app performance
4. **URL Conventions**: Use kebab-case for URLs/routes (e.g., `/instances`, `/instance-details`)
5. **Type Safety**: Define feature-specific TypeScript interfaces within their respective feature folders
6. **Shared Dependencies**: Use ecp-design-system for common UI components, ecp-utils-lib for utilities

### Code Organization
1. **Component Structure**: Follow the established folder hierarchy (list/detail/create patterns)
2. **Styling**: Use SCSS modules, leverage common.scss for shared styles
3. **State Management**: Use Redux Toolkit slices for complex state, local state for simple UI state
4. **Constants**: Put API endpoints and configuration in constants folder

### Git Workflow
1. **Pre-commit**: Always `git pull` before committing to avoid merge conflicts
2. **Feature Branches**: Create feature branches from develop/release branch
3. **Pull Requests**: Raise PR from feature branch to release branch upon completion
4. **Code Quality**: Use SonarQube IDE plugin (VS Code) to identify issues early

### Internationalization Best Practices
1. **Namespace Organization**: Use appropriate namespace (compute.* for compute-specific labels)
2. **Descriptive Keys**: Use clear, descriptive key names (e.g., `instanceList.launchInstance`)
3. **Consistent Patterns**: Follow established naming patterns for similar UI elements
4. **Label Updates**: Update language files in ecp-utils-lib when adding new features

## Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| **Folders** | kebab-case | `instances-list`, `server-groups` |
| **Components (.tsx files)** | kebab-case | `instances-list.tsx`, `breadcrumb.tsx` |
| **TypeScript files** | kebab-case | `instances-service.ts`, `api-client.ts` |
| **Routes/URLs** | kebab-case | `/instances`, `/server-groups` |
| **Variables/Functions** | camelCase | `fetchInstances`, `serverGroupList` |
| **Classes/Interfaces** | PascalCase | `InstancesService`, `ServerGroupModel` |
| **Constants/Enums** | UPPER_SNAKE_CASE | `API_ENDPOINTS`, `HTTP_STATUS` |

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
   
   # In ecp-compute folder
   npm link ecp-design-system ecp-utils-lib
   ```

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

**Issue**: `Missing translation for key`
**Solution**: 
1. Add the missing key to appropriate language files in ecp-utils-lib
2. Rebuild ecp-utils-lib: `npm run build`
3. If using npm link, the changes should be reflected immediately

#### Development Server Issues
**Issue**: `Vite dev server fails to start`
**Solution**: 
1. Clear node_modules and reinstall: `rm -rf node_modules && npm install`
2. Check port availability (default 5173)
3. Verify all peer dependencies are satisfied

### Getting Help
- Check the main ECP-UI repository documentation
- Review ecp-design-system README for component usage
- Review ecp-utils-lib README for utility functions and internationalization
