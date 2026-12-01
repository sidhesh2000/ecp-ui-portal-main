# ECP Design System - Shared Component Library

> A comprehensive React component library and design system providing shared UI components, styles, and design tokens for the entire ECP Portal microfrontend ecosystem. Serves as the foundation for consistent user interface across all applications including ecp-portal (shell), ecp-store (state management), and child microfrontends (ecp-compute, ecp-network, ecp-storage). Features built-in theming capabilities.

## Table of Contents

- [Overview](#overview)
- [Microfrontend Integration](#microfrontend-integration)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Component Library](#component-library)
- [Project Structure](#project-structure)
- [Usage Examples](#usage-examples)
- [Theming and Customization](#theming-and-customization)
- [Best Practices](#best-practices)
- [API Reference](#api-reference)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)

## Overview

ECP Design System provides:
- **Shared UI Components**: Header, navigation, buttons, forms, and layout components used across all microfrontends
- **Design Consistency**: Unified design language and component behavior across the entire ECP Portal ecosystem
- **Design Tokens**: Colors, typography, spacing, and theme definitions for brand consistency
- **Accessibility**: WCAG-compliant components with proper ARIA support
- **TypeScript Support**: Full type safety for props and component interfaces
- **NPM Package**: Distributable package for easy integration across all microfrontends

## Microfrontend Integration

The design system serves as a **Shared Dependency** across the entire microfrontend architecture:

### Consumer Applications
- **ecp-portal (Shell)**: Uses design system components for main navigation, layout, and shell UI
- **ecp-compute (Child MFE)**: Implements consistent UI for compute resource management
- **ecp-network (Child MFE)**: Maintains design consistency in network infrastructure UI  
- **ecp-storage (Child MFE)**: Provides unified storage management interface
- **ecp-store (State MFE)**: May use design system components for any UI elements

### Architecture Benefits
- **Consistency**: All microfrontends share identical UI components and behavior
- **Maintainability**: Single source of truth for UI components and design updates
- **Developer Experience**: Shared component library reduces development time
- **Brand Compliance**: Consistent design language across the platform

## Prerequisites

Before using this design system, ensure you have:
- Node.js (version 22.2 or higher)
- npm package manager
- React 19+ and TypeScript
- Understanding of Material-UI (components extend MUI base)
- ecp-utils-lib (for shared utilities support)

## Getting Started

### Installation for Development

To run and build this project locally, follow these steps:

1. **Checkout the git code**
  ```bash
  git clone https://github.tcsecp.com/ECP-UI/ecp-design-system.git
  git checkout {yourbranch}
  # Example: git checkout feature/new-design
  ```

2. **Setup proxy for installation** (if required in your network)
  ```bash
  npm config --global set proxy http://{proxy-ip}:{proxy-port}
  npm config --global set https-proxy http://{proxy-ip}:{proxy-port}
  ```

3. **Prepare and link `ecp-utils-lib` dependency (required)**
  This project depends on `ecp-utils-lib` for shared utilities. Build and link it first so the design system can consume it locally.
  ```bash
  # From repository root
  cd ../ecp-utils-lib
  npm install
  npm run build
  npm link
  ```

5. **Install design system dependencies**
  ```bash
  cd ../ecp-design-system
  npm install
  ```

6. **Link `ecp-utils-lib` into design system and build**
  ```bash
  # Link the already-linked ecp-utils-lib into this project
  npm link ecp-utils-lib

  # Build the design system
  npm run build
  ```

7. **Link design system for local development**
  ```bash
  npm link
  ```

### Quick command list
Run the core sequence of commands (line-by-line) to prepare `ecp-utils-lib`, build/link `ecp-design-system`, and link into a consuming project:

```bash
# (optional) set proxy if required
npm config --global set proxy http://{proxy-ip}:{proxy-port}
npm config --global set https-proxy http://{proxy-ip}:{proxy-port}

# Build and link ecp-utils-lib (dependency)
cd ../ecp-utils-lib
npm install
npm run build
npm link

# Build and link ecp-design-system
cd ../ecp-design-system
npm install
npm link ecp-utils-lib
npm run build
npm link

# In consuming microfrontend (example)
cd ../ecp-compute
npm link ecp-design-system
```

### Usage in Microfrontend Projects

1. **Link the design system (local development)**
   ```bash
   cd your-microfrontend-project
   npm link ecp-design-system
   ```

2. **Import and use components**
   ```typescript
   import { ECPHeader, ECPButton } from 'ecp-design-system';
   
   const App = () => {
     return (
       <div>
         <ECPHeader />
         <ECPButton variant="primary">Click me</ECPButton>
       </div>
     );
   };
   ```

## Component Library

### Core Components

#### ECPHeader
The main navigation header used across all microfrontends.

```typescript
import { ECPHeader } from 'ecp-design-system';

<ECPHeader 
  currentUser="john.doe@company.com"
  onLogout={() => handleLogout()}
  currentModule="compute"
/>
```

**Features:**
- Fully internationalized with ecp-utils-lib integration
- Responsive design for desktop and mobile
- Module-aware navigation highlighting
- User menu with account settings and logout
- Project/region selector integration

#### ECPButton
Consistent button component extending Material-UI Button.

```typescript
import { ECPButton } from 'ecp-design-system';

<ECPButton 
  variant="primary" 
  size="large"
  onClick={handleClick}
>
  {Utils.translate('common.save')}
</ECPButton>
```

#### ECPBreadcrumb
Breadcrumb navigation component with i18n support.

```typescript
import { ECPBreadcrumb } from 'ecp-design-system';

<ECPBreadcrumb 
  items={[
    { label: 'compute.breadcrumb.compute', path: '/compute' },
    { label: 'compute.breadcrumb.instance', path: '/compute/instances' }
  ]}
/>
```

### Layout Components

#### ECPPageLayout
Standard page layout wrapper for consistent spacing and structure.

```typescript
import { ECPPageLayout } from 'ecp-design-system';

<ECPPageLayout
  title="compute.pageTitle.instanceListTitle"
  breadcrumbs={breadcrumbItems}
  actions={<ECPButton>Create</ECPButton>}
>
  <YourPageContent />
</ECPPageLayout>
```

#### ECPCard
Consistent card component for content sections.

#### ECPDataTable
Advanced data table with internationalization, sorting, and pagination.

## Internationalization Integration

### Direct ecp-utils-lib Dependency

The design system has a **direct dependency** on ecp-utils-lib, ensuring consistent internationalization across all components.

```json
{
  "dependencies": {
    "ecp-utils-lib": "^1.0.0"
  }
}
```

### Automatic Translation Integration

Components automatically translate labels using the `designSystem` namespace:

```typescript
// Inside ECPHeader component
import { Utils } from 'ecp-utils-lib';

const ECPHeader: React.FC<ECPHeaderProps> = () => {
  return (
    <header>
      <nav>
        <Link to="/dashboard">
          {Utils.translate('designSystem.header.dashboard')}
        </Link>
        <Link to="/compute">
          {Utils.translate('designSystem.header.compute')}
        </Link>
        <button onClick={onLogout}>
          {Utils.translate('designSystem.header.logout')}
        </button>
      </nav>
    </header>
  );
};
```

### Design System Language Structure

Labels for design system components are organized under the `designSystem` namespace in ecp-utils-lib:

```typescript
"designSystem": {
  "header": {
    "dashboard": "Dashboard",
    "compute": "Compute",
    "storage": "Storage",
    "network": "Network",
    "identityAccess": "Identity & Access",
    "logout": "Logout",
    "accountSettings": "Account settings",
    "userSettings": "User Settings",
    "help": "Help"
  }
}
```

## Project Structure

```
src/
├── components/                          # React components
│   ├── header/                          # Header components
│   │   ├── ecp-header.tsx               # Main header component with i18n
│   │   ├── ecp-header.scss              # Header styles
│   │   └── index.ts                     # Export file
│   │
│   ├── buttons/                         # Button components
│   │   ├── ecp-button.tsx               # Button component
│   │   ├── ecp-button.scss              # Button styles
│   │   └── index.ts                     # Export file
│   │
│   ├── layout/                          # Layout components
│   │   ├── ecp-page-layout.tsx          # Page layout wrapper
│   │   ├── ecp-card.tsx                 # Card component
│   │   └── index.ts                     # Export file
│   │
│   ├── navigation/                      # Navigation components
│   │   ├── ecp-breadcrumb.tsx           # Breadcrumb component with i18n
│   │   └── index.ts                     # Export file
│   │
│   └── forms/                           # Form components
│       ├── ecp-input.tsx                # Input component
│       ├── ecp-select.tsx               # Select component
│       └── index.ts                     # Export file
│
├── styles/                              # Global styles and theme
│   ├── theme/                           # Theme definitions
│   │   ├── colors.scss                  # Color palette
│   │   ├── typography.scss              # Font definitions
│   │   └── spacing.scss                 # Spacing system
│   │
│   ├── components/                      # Component-specific styles
│   └── globals.scss                     # Global style definitions
│
├── interfaces/                          # TypeScript interfaces
│   ├── component-props.ts               # Component prop interfaces
│   └── theme.types.ts                   # Theme type definitions
│
├── index.ts                             # Main export file
├── package.json                         # Package configuration
└── README.md                            # This file
```

## Usage Examples

### Header Integration

```typescript
// In your microfrontend App.tsx
import React from 'react';
import { ECPHeader } from 'ecp-design-system';
import { useAuth } from './hooks/useAuth';

const App: React.FC = () => {
  const { user, logout } = useAuth();
  
  return (
    <div className="app">
      <ECPHeader 
        currentUser={user?.email}
        currentModule="compute" // or "portal", "identity", "network"
        onLogout={logout}
        projectName="My Project"
        regionName="USA-North"
      />
      <main>
        {/* Your microfrontend content */}
      </main>
    </div>
  );
};
```

### Page Layout Usage

```typescript
// In your page component
import React from 'react';
import { ECPPageLayout, ECPButton } from 'ecp-design-system';
import { Utils } from 'ecp-utils-lib';

const InstanceListPage: React.FC = () => {
  const breadcrumbs = [
    { label: 'compute.breadcrumb.compute', path: '/compute' },
    { label: 'compute.breadcrumb.instance', path: '/compute/instances' }
  ];

  const pageActions = (
    <ECPButton variant="primary" size="large">
      {Utils.translate('compute.instanceList.launchInstance')}
    </ECPButton>
  );

  return (
    <ECPPageLayout
      title={Utils.translate('compute.pageTitle.instanceListTitle')}
      breadcrumbs={breadcrumbs}
      actions={pageActions}
    >
      {/* Your page content */}
    </ECPPageLayout>
  );
};
```

### Form Components Usage

```typescript
import React, { useState } from 'react';
import { ECPInput, ECPButton, ECPCard } from 'ecp-design-system';
import { Utils } from 'ecp-utils-lib';

const LoginForm: React.FC = () => {
  const [credentials, setCredentials] = useState({ domain: '', username: '', password: '' });

  return (
    <ECPCard>
      <h2>{Utils.translate('portal.login.title')}</h2>
      <form>
        <ECPInput
          label={Utils.translate('portal.login.domain')}
          value={credentials.domain}
          onChange={(value) => setCredentials(prev => ({ ...prev, domain: value }))}
        />
        <ECPInput
          label={Utils.translate('portal.login.username')}
          value={credentials.username}
          onChange={(value) => setCredentials(prev => ({ ...prev, username: value }))}
        />
        <ECPInput
          type="password"
          label={Utils.translate('portal.login.password')}
          value={credentials.password}
          onChange={(value) => setCredentials(prev => ({ ...prev, password: value }))}
        />
        <ECPButton variant="primary" type="submit">
          {Utils.translate('portal.login.loginButton')}
        </ECPButton>
      </form>
    </ECPCard>
  );
};
```

## Theming and Customization

### Color Palette

```scss
// colors.scss
:root {
  --ecp-primary-color: #1976d2;
  --ecp-secondary-color: #dc004e;
  --ecp-success-color: #2e7d32;
  --ecp-warning-color: #ed6c02;
  --ecp-error-color: #d32f2f;
  --ecp-background-color: #fafafa;
  --ecp-surface-color: #ffffff;
  --ecp-text-primary: #212121;
  --ecp-text-secondary: #757575;
}
```

### Typography

```scss
// typography.scss
:root {
  --ecp-font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif;
  --ecp-font-size-h1: 2.125rem;
  --ecp-font-size-h2: 1.5rem;
  --ecp-font-size-body: 1rem;
  --ecp-font-size-caption: 0.875rem;
}
```

### Spacing System

```scss
// spacing.scss
:root {
  --ecp-spacing-xs: 0.25rem;  // 4px
  --ecp-spacing-sm: 0.5rem;   // 8px
  --ecp-spacing-md: 1rem;     // 16px
  --ecp-spacing-lg: 1.5rem;   // 24px
  --ecp-spacing-xl: 2rem;     // 32px
  --ecp-spacing-xxl: 3rem;    // 48px
}
```

### Custom Theme Override

```typescript
// In your microfrontend
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { ecpTheme } from 'ecp-design-system';

const customTheme = createTheme({
  ...ecpTheme,
  palette: {
    ...ecpTheme.palette,
    primary: {
      main: '#your-custom-color',
    },
  },
});

<ThemeProvider theme={customTheme}>
  <App />
</ThemeProvider>
```

## Best Practices

### Component Usage
1. **Use Design System First**: Always check if a component exists before creating custom ones
2. **Follow Internationalization**: Use Utils.translate() for any text content in custom components
3. **Maintain Consistency**: Follow established patterns for similar UI elements
4. **Accessibility**: Ensure custom components maintain WCAG compliance

### Development Guidelines
1. **Component Composition**: Build complex UIs by composing design system components
2. **Theme Integration**: Use design tokens from the theme for consistent spacing and colors
3. **Responsive Design**: Ensure components work across desktop and mobile
4. **Performance**: Lazy load heavy components when possible

### Customization Guidelines
1. **Theme Override**: Use theme override rather than custom CSS when possible
2. **CSS Custom Properties**: Leverage CSS variables for easy customization
3. **SCSS Modules**: Use SCSS modules for component-specific styles
4. **Design Tokens**: Extend design tokens rather than hardcoding values

### Integration Best Practices
1. **Header Integration**: Always use ECPHeader as the main navigation
2. **Layout Consistency**: Use ECPPageLayout for consistent page structure
3. **Button Consistency**: Use ECPButton variants for all interactive elements
4. **Form Consistency**: Use design system form components for consistent UX

## API Reference

### ECPHeader Props

```typescript
interface ECPHeaderProps {
  currentUser?: string;           // Current user email/name
  currentModule?: 'compute' | 'portal' | 'identity' | 'network' | 'store';
  onLogout?: () => void;         // Logout handler
  projectName?: string;          // Current project name
  regionName?: string;           // Current region name
  showProjectSelector?: boolean; // Show/hide project selector
}
```

### ECPButton Props

```typescript
interface ECPButtonProps extends ButtonProps {
  variant?: 'primary' | 'secondary' | 'text' | 'outlined';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;             // Show loading state
  fullWidth?: boolean;          // Full width button
}
```

### ECPPageLayout Props

```typescript
interface ECPPageLayoutProps {
  title?: string;                // Page title (translation key or text)
  breadcrumbs?: BreadcrumbItem[]; // Breadcrumb items
  actions?: React.ReactNode;     // Page action buttons
  children: React.ReactNode;     // Page content
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | false;
}
```

## Contributing

### Adding New Components

1. **Component Structure**: Follow established folder structure
2. **TypeScript**: Use proper TypeScript interfaces for props
3. **Internationalization**: Integrate ecp-utils-lib for any text content
4. **Styling**: Use SCSS modules and design tokens
5. **Documentation**: Add JSDoc comments and usage examples
6. **Testing**: Include unit tests for new components

### Design Token Updates

1. **CSS Variables**: Define new tokens as CSS custom properties
2. **SCSS Variables**: Create corresponding SCSS variables
3. **Theme Integration**: Update Material-UI theme configuration
4. **Documentation**: Update design token documentation

### Internationalization Updates

1. **Add to ecp-utils-lib**: Add new labels to designSystem namespace
2. **Component Integration**: Use Utils.translate() in components
3. **Test All Languages**: Verify translations work across all supported languages

## Troubleshooting

### Common Issues and Solutions

#### Component Import Issues
**Issue**: `Cannot resolve 'ecp-design-system' components`
**Solution**: 
1. Ensure ecp-design-system is properly linked:
   ```bash
   npm link ecp-design-system
   ```
2. Check that components are properly exported in index.ts

#### Internationalization Not Working
**Issue**: `Design system components showing keys instead of translations`
**Solution**: 
1. Verify ecp-utils-lib is properly linked as dependency
2. Check that designSystem namespace exists in language files
3. Ensure Utils service is properly imported in components

#### Styling Issues
**Issue**: `Components not displaying correctly or missing styles`
**Solution**: 
1. Import global styles in your microfrontend:
   ```typescript
   import 'ecp-design-system/dist/styles/globals.css';
   ```
2. Ensure Material-UI theme provider is wrapping your app

#### Build Issues
**Issue**: `TypeScript compilation errors with design system`
**Solution**: 
1. Check TypeScript version compatibility
2. Ensure all interfaces are properly exported
3. Verify peer dependencies are satisfied

#### Link Issues in Development
**Issue**: `npm link not working for design system`
**Solution**: 
```bash
# In ecp-design-system
npm run build
npm link

# Also link ecp-utils-lib dependency
npm link ecp-utils-lib

# In consuming project
npm link ecp-design-system
```

#### Theme Override Issues
**Issue**: `Custom theme not applying correctly`
**Solution**: 
1. Ensure ThemeProvider wraps entire app
2. Check that theme override is properly structured
3. Verify CSS specificity for custom styles

### Getting Help

- Review individual microfrontend READMEs for integration examples
- Check Material-UI documentation for base component APIs
- Consult ecp-utils-lib README for internationalization details
- Contact the ECP design team for component requests or design guidance