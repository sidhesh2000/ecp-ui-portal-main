# ECP Portal - Shell Microfrontend

> The shell/host microfrontend application that serves as the main entry point for the ECP Portal. This application orchestrates the entire microfrontend ecosystem by loading and managing child microfrontends including Compute, Network, Storage, and Store modules. Features comprehensive authentication, navigation, and shared UI components via ecp-design-system.

## Microfrontend Architecture Overview

ECP Portal functions as the **Shell Application** in a Module Federation-based microfrontend architecture:

- **Shell App (ecp-portal)**: Main application host that loads and manages all other microfrontends
- **Store MFE (ecp-store)**: Global Redux state management shared across all microfrontends  
- **Child MFEs**: 
  - **ecp-compute**: Cloud compute resources management
  - **ecp-network**: Network infrastructure management
  - **ecp-storage**: Storage resources management
- **Shared Libraries**:
  - **ecp-design-system**: Shared UI components and design tokens
  - **ecp-utils-lib**: Utilities and internationalization services

### Environment Configuration

The portal supports multiple environments through dedicated Vite configurations:
- `vite.config.ts` - Local development
- `vite.config.dev.ts` - Development environment
- `vite.config.uat.ts` - User Acceptance Testing
- `vite.config.pt.ts` - Performance Testing
- `vite.config.prod.ts` - Production environment

Each environment configuration manages:
- Microfrontend remote URLs
- Port configurations
- API endpoints
- Analytics settings
- Build optimizations

### Development Workflow

1. **Portal acts as the Shell**: All child microfrontends are loaded into the portal
2. **Local Development**: Use `npm link` to connect shared libraries during development
3. **Production Deployment**: Shared libraries are pulled from Nexus registry
4. **Environment Variables**: Managed through `.env.local` files in the `config/` directory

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

### Shell Application Setup

As the shell application, ecp-portal requires all shared dependencies and child microfrontend configurations to be properly set up.

To run and build this application locally, follow these steps:

1. **Configure environment variables** (local config first)
   ```bash
   # Navigate to config folder and create local environment file
   cd config
   cp .env.local.example .env.local
   # Edit .env.local with your specific port configurations and microfrontend remote URLs
   # Configure URLs for child microfrontends (compute, network, storage, store)
   ```

2. **Checkout the git code**
   ```bash
   git clone https://github.tcsecp.com/ECP-UI/ecp-portal.git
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
   
   As the shell application, the portal requires shared libraries to be built and linked first:
   
   ```bash
   # Build ecp-utils-lib (foundation library)
   cd ../ecp-utils-lib
   npm install
   npm run build
   npm link

   # Build ecp-design-system (depends on ecp-utils-lib)
   cd ../ecp-design-system
   npm install
   npm link ecp-utils-lib
   npm run build
   npm link
   ```
   
   Link both dependencies in the portal project:
   ```bash
   cd ../ecp-portal
   npm link ecp-design-system ecp-utils-lib
   ```

6. **Set up child microfrontends** (optional for development)
   
   For full microfrontend testing, build and run child applications:
   ```bash
   # Build ecp-store (state management)
   cd ../ecp-store
   npm install && npm run build && npm run preview
   
   # Build ecp-compute (compute management)
   cd ../ecp-compute
   npm install && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview
   
   # Build ecp-network (network management) 
   cd ../ecp-network
   npm install && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview
   
   # Build ecp-storage (storage management)
   cd ../ecp-storage
   npm install && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview
   ```

7. **Build the portal application**
   ```bash
   npm run build
   ```

8. **Run the portal application** 
   ```bash
   # Development mode with hot reload
   npm run dev
   
   # Preview built application
   npm run preview
   
   # Quick setup and run (includes linking and concurrent watch mode)
   npm run init-app
   ```

9. **Accept SSL Certificates (Important for HTTPS APIs)**
   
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
├── pages/                               # Core portal pages and components
│   ├── dashboard/                       # Main dashboard page
│   │   ├── dashboard.tsx                # Dashboard component with i18n
│   │   └── dashboard.scss               # Dashboard styles
│   │
│   ├── header/                          # Global navigation header
│   │   ├── header.tsx                   # Header component (uses ecp-design-system)
│   │   └── header.scss                  # Header customizations
│   │
│   ├── login/                           # Authentication pages
│   │   ├── login.tsx                    # Login form with i18n
│   │   └── login.scss                   # Login page styles
│   │
│   ├── not-found-page/                  # 404 error page
│   │   ├── not-found-page.tsx           # Error page with i18n
│   │   └── not-found-page.scss          # Error page styles
│   │
│   ├── page-template/                   # Common page layout template
│   │   ├── page-template.tsx            # Reusable page structure
│   │   └── page-template.scss           # Layout styles
│   │
│   └── tab-section/                     # Tab navigation component
│       ├── tab-section.tsx              # Tab management with i18n
│       └── tab-section.scss             # Tab styles
│
├── routes/                              # Application routing configuration
│   └── router.tsx                       # Main router with microfrontend routing
│
├── slices/                              # Redux Toolkit state management
│   └── *.slice.ts                       # State slices for portal functionality
│
├── root-reducer.ts                      # Root Redux reducer configuration
├── App.css                              # Main application styles
├── App.tsx                              # Main application component with routing
├── index.css                            # Global CSS styles
├── main.tsx                             # Application entry point
└── vite-env.d.ts                        # Vite environment type definitions
```

## Internationalization

This portal uses a centralized internationalization system powered by **ecp-utils-lib**:

### Key Features
- **Portal-Specific Labels**: All portal UI text managed through `portal.*` namespace
- **Shared Components**: ecp-design-system components with built-in i18n support
- **Multi-language Support**: English, French, Spanish, Chinese, Hindi, and more
- **Authentication Flow**: Internationalized login forms and validation messages

### Usage in Portal Components
```typescript
import { Utils } from 'ecp-utils-lib';

// Portal-specific labels
const loginTitle = Utils.translate('portal.login.title');
const dashboardTitle = Utils.translate('portal.pageTitle.dashboard');

// Common labels shared across all microfrontends
const saveButton = Utils.translate('common.save');
const backButton = Utils.translate('common.back');

// Shared header component labels (from design system)
const logoutLabel = Utils.translate('designSystem.header.logout');
```

### Portal Language Structure
```typescript
"portal": {
  "login": {
    "title": "Login",
    "domain": "Domain",
    "username": "User Name",
    "password": "Password",
    "loginButton": "Login",
    "loginError": "Invalid credentials. Please try again."
  },
  "dashboard": {
    "title": "Coming Soon!!",
    "subtitle": "Work In Progress",
    "message": "Something exciting is being built!"
  },
  "header": {
    "dashboard": "Dashboard",
    "logout": "Logout"
  }
}
```

### Portal Authentication & Routing
- **Login Flow**: Fully internationalized authentication with validation messages
- **Dashboard**: Central hub with i18n navigation to other microfrontends
- **Header Integration**: Uses ecp-design-system header with centralized labels

## Best Practices

### Portal-Specific Guidelines
1. **Main Entry Point**: Portal serves as the main entry point - ensure robust error handling
2. **Authentication First**: Always use internationalized login components and error messages  
3. **Microfrontend Integration**: Use ecp-design-system header for consistent navigation
4. **Performance**: Lazy-load routes and microfrontend modules for optimal loading
5. **Shared State**: Use Redux for portal-wide state, local state for component-specific data

### Development Guidelines  
1. **Internationalization First**: Always use `Utils.translate()` for UI text in portal components
2. **Colocated Testing**: Create test files alongside components for maintainability
3. **URL Conventions**: Use kebab-case for routes (e.g., `/dashboard`, `/login`)
4. **Type Safety**: Define TypeScript interfaces for portal models and API responses
5. **Shared Dependencies**: Leverage ecp-design-system for header, navigation, and common UI

### Code Organization
1. **Page Structure**: Keep pages focused - dashboard, login, error handling
2. **Template Pattern**: Use page-template for consistent layout across portal pages
3. **State Management**: Use Redux slices for authentication state and navigation state
4. **Styling**: Use SCSS modules, inherit from ecp-design-system when possible

### Git Workflow
1. **Pre-commit**: Always `git pull` before committing to avoid merge conflicts
2. **Feature Branches**: Create feature branches from develop/release branch  
3. **Pull Requests**: Raise PR from feature branch to release branch upon completion
4. **Code Quality**: Use SonarQube IDE plugin (VS Code) for early issue detection

### Portal Integration Best Practices
1. **Header Consistency**: Use ecp-design-system header component across all pages
2. **Authentication Flow**: Implement proper login/logout with internationalized messages
3. **Navigation State**: Maintain consistent navigation state across microfrontend transitions
4. **Error Boundaries**: Implement error boundaries for graceful failure handling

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
- **State Management**: Redux Toolkit for portal state management
- **Routing**: React Router v6 with lazy loading and microfrontend routing
- **Testing**: Jest + React Testing Library
- **Build Tool**: Vite for fast development and optimized builds
- **Package Manager**: npm

### Shared Dependencies
- **ecp-design-system**: Shared header, navigation, and UI components
- **ecp-utils-lib**: Utilities, internationalization, and common services
- **Material-UI**: Component library (@mui/material, @mui/icons-material)
- **Emotion**: CSS-in-JS styling (@emotion/react, @emotion/styled)

### Portal-Specific Features
- **Authentication**: Login/logout flow with internationalized forms
- **Microfrontend Host**: Serves as host for compute, identity, network modules
- **Dashboard**: Central navigation hub with integrated header component
- **Error Handling**: 404 pages and error boundaries with i18n support

### Development Tools
- **TypeScript**: Full type safety for portal components and routing
- **ESLint**: Code linting and style enforcement
- **Vite**: Development server with HMR (Hot Module Replacement)
- **SCSS**: Advanced styling with shared design system integration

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
   
   # In ecp-portal folder
   npm link ecp-design-system ecp-utils-lib
   ```

#### Authentication Issues
**Issue**: `Login form not displaying properly`
**Solution**: 
1. Verify ecp-utils-lib is properly linked for i18n labels
2. Check that portal.login.* labels exist in language files
3. Ensure proper Redux state setup for authentication

#### Header/Navigation Issues
**Issue**: `Header component not rendering correctly`
**Solution**: 
1. Verify ecp-design-system is properly linked
2. Check that designSystem.header.* labels are available
3. Ensure header component is imported correctly from ecp-design-system

#### Build Issues
**Issue**: `Type errors during build`
**Solution**: 
1. Ensure TypeScript dependencies are up to date
2. Check that shared library types are properly exported
3. Run `npm run lint` to catch linting issues

#### Internationalization Issues
**Issue**: `Translation labels not displaying`
**Solution**: 
1. Verify ecp-utils-lib is properly linked and Utils.translate is imported
2. Check that portal.* namespace exists in language files
3. Ensure language files are built into ecp-utils-lib distribution

#### Routing Issues
**Issue**: `Routes not working or 404 errors`
**Solution**: 
1. Check router configuration in routes/router.tsx
2. Verify that lazy-loaded components are properly imported
3. Ensure not-found-page component is configured correctly

### Getting Help
- Check the main ECP-UI repository documentation
- Review ecp-design-system README for header component integration
- Review ecp-utils-lib README for authentication utilities and i18n
