# ECP Utils Library - Shared Utility Foundation

> A comprehensive utility library providing common utilities and shared functionality that serves as the foundation for the entire ECP Portal microfrontend ecosystem. This library enables consistent user experience and shared services across all applications including ecp-portal (shell), ecp-store (state management), and child microfrontends (ecp-compute, ecp-network, ecp-storage).

## Table of Contents

- [Overview](#overview)
- [Microfrontend Integration](#microfrontend-integration)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Usage Examples](#usage-examples)
- [Best Practices](#best-practices)
- [API Reference](#api-reference)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)

## Overview

ECP Utils Library provides:
- **Common Utilities**: Shared services, helpers, and business logic used across all applications
- **Utility Functions**: Common services and helpers used across all microfrontends
- **Type Safety**: Full TypeScript support with proper type definitions and interfaces
- **NPM Package**: Distributable package for easy integration across the entire microfrontend ecosystem

## Microfrontend Integration

The utils library serves as the **Foundation Dependency** for the entire microfrontend architecture:

### Consumer Applications
- **ecp-portal (Shell)**: Uses common utilities for main application logic
- **ecp-design-system (Shared Library)**: Depends on utils-lib for shared functionality
- **ecp-compute (Child MFE)**: Utilizes shared utilities for compute management
- **ecp-network (Child MFE)**: Uses common utilities for network infrastructure interfaces
- **ecp-storage (Child MFE)**: Leverages shared utilities for storage management
- **ecp-store (State MFE)**: May use utilities for state management and data processing

### Architecture Benefits  
- **Consistency**: Unified utility services across all applications
- **Maintainability**: Single source of truth for common functionality
- **Scalability**: Easy addition of new shared utilities
- **Developer Experience**: Consistent APIs and utilities across the platform

## Prerequisites

Before using this library, ensure you have:
- Node.js (version 22.2 or higher)
- npm package manager
- TypeScript knowledge for type-safe usage
- Understanding of React and microfrontend architecture

## Getting Started

### Installation for Development

1. **Clone the repository**
   ```bash
   git clone https://github.tcsecp.com/ECP-UI/ecp-utils-lib.git
   cd ecp-utils-lib
   ```

2. **Setup proxy for installation** (if required in your network)
  ```bash
  npm config --global set proxy http://{proxy-ip}:{proxy-port}
  npm config --global set https-proxy http://{proxy-ip}:{proxy-port}
  ```

3. **Install dependencies**
  ```bash
  npm install
  ```

3. **Build the library**
   ```bash
   npm run build
   ```

5. **Link for local development**
  ```bash
  npm link
  ```

### Quick command list
Run the core sequence of commands (line-by-line) to prepare, build, and link `ecp-utils-lib` for local development and consumption:

```bash
# (optional) set proxy if required
npm config --global set proxy http://{proxy-ip}:{proxy-port}
npm config --global set https-proxy http://{proxy-ip}:{proxy-port}

# Clone and prepare the library
git clone https://github.tcsecp.com/ECP-UI/ecp-utils-lib.git
cd ecp-utils-lib

# Install, build, and link for local development
npm install
npm run build
npm link

# In consuming microfrontend
cd ../ecp-compute
npm link ecp-utils-lib
```

### Usage in Microfrontend Projects

1. **Link the library (local development)**
   ```bash
   cd your-microfrontend-project
   npm link ecp-utils-lib
   ```

2. **Production Installation**
   ```bash
   npm install ecp-utils-lib
   ```

3. **Import and use in your microfrontend components**
   ```typescript
   import { Utils } from 'ecp-utils-lib';
   
   // Example usage in ecp-portal (shell application)
   const PortalComponent = () => {
     const utilityFunction = Utils.someUtility();
     return <h1>{utilityFunction}</h1>;
   };
   
   // Example usage in ecp-compute (child microfrontend)
   const ComputeComponent = () => {
     const helper = Utils.computeHelper();
     return <span>{helper}</span>;
   };
   ```

4. **Integration with ecp-design-system**
   ```typescript
   // Design system components automatically inherit utils-lib functionality
   import { Button } from 'ecp-design-system';
   
   // Button component uses utils-lib for shared functionality internally
   <Button onClick={Utils.handleClick} />  // Uses shared utilities
   ```
   
   const MyComponent = () => {
     const title = Utils.translate('compute.pageTitle.instanceListTitle');
     return <h1>{title}</h1>;
   };
   ```

## Internationalization System

### Core Features

- **Hierarchical Namespace Organization**: Labels organized by modules and features
- **Dot Notation Access**: Navigate deep object structures with simple strings
- **Multi-language Support**: Currently supports 6 languages with easy extension
- **Fallback Mechanism**: Graceful fallback to English if translation missing
- **Type Safety**: Full TypeScript support for translation keys

### Namespace Structure

```typescript
{
  "common": {           // Shared labels across all microfrontends
    "actions": "Actions",
    "save": "Save",
    "cancel": "Cancel"
  },
  "designSystem": {     // Shared UI components (ecp-design-system)
    "header": {
      "dashboard": "Dashboard",
      "compute": "Compute",
      "logout": "Logout"
    }
  },
  "compute": {          // Compute microfrontend specific
    "pageTitle": {
      "instanceListTitle": "Instance"
    },
    "instanceList": {
      "launchInstance": "LAUNCH INSTANCE"
    }
  },
  "portal": {           // Portal microfrontend specific
    "login": {
      "title": "Login"
    }
  },
  "identity": {         // Identity microfrontend specific
    "identityList": {
      "title": "Identity List"
    }
  },
  "network": {          // Network microfrontend specific
    "networkList": {
      "title": "Network List"
    }
  }
}
```

## Project Structure

```
src/
├── constants/                           # Configuration and constants
│   └── language/                        # Language files
│       ├── en.ts                        # English (primary language)
│       ├── fr.ts                        # French translations
│       ├── es.ts                        # Spanish translations
│       ├── zh.ts                        # Chinese (Simplified) translations
│       ├── hi.ts                        # Hindi translations
│       └── en_no_comments.ts            # Production-optimized English
│
├── services/                            # Core services
│   └── utils.service.ts                 # Main utility service with translate function
│
├── types/                               # TypeScript type definitions
│   └── *.types.ts                       # Type definitions for utilities
│
├── index.ts                             # Main export file
└── package.json                         # Package configuration
```

## Language Management

### Supported Languages

| Language | Code | File | Status |
|----------|------|------|---------|
| English | en | en.ts | ✅ Complete (Primary) |
| French | fr | fr.ts | ✅ Complete |
| Spanish | es | es.ts | ✅ Complete |
| Chinese (Simplified) | zh | zh.ts | ✅ Complete |
| Hindi | hi | hi.ts | ✅ Complete |

### Language File Structure

Each language file follows this pattern:
```typescript
const LabelKeyConfig = {
  "common": {
    // Shared labels across all modules
  },
  "designSystem": {
    "header": {
      // Header component labels
    }
  },
  "compute": {
    // Compute module labels
  },
  "portal": {
    // Portal module labels
  },
  "identity": {
    // Identity module labels
  },
  "network": {
    // Network module labels
  }
};

export default LabelKeyConfig;
```

### Adding New Languages

1. **Create new language file**
   ```bash
   cp src/constants/language/en.ts src/constants/language/{language-code}.ts
   ```

2. **Translate all labels**
   - Maintain the same key structure
   - Translate only the values, not the keys
   - Consider cultural context, not just literal translation

3. **Update exports** (if building multi-language support)
   ```typescript
   // In index.ts or language service
   import en from './language/en';
   import newLanguage from './language/{language-code}';
   ```

### Production Optimization

Use `en_no_comments.ts` for production builds:
- Smaller file size
- Faster parsing
- Same functionality as commented version

## Usage Examples

### Basic Translation Usage

```typescript
import { Utils } from 'ecp-utils-lib';

// Simple label access
const saveLabel = Utils.translate('common.save');
// Returns: "Save"

// Nested namespace access
const instanceTitle = Utils.translate('compute.pageTitle.instanceListTitle');
// Returns: "Instance"

// Design system labels
const headerDashboard = Utils.translate('designSystem.header.dashboard');
// Returns: "Dashboard"
```

### React Component Integration

```typescript
import React from 'react';
import { Utils } from 'ecp-utils-lib';

const InstanceListComponent: React.FC = () => {
  return (
    <div>
      <h1>{Utils.translate('compute.pageTitle.instanceListTitle')}</h1>
      <button>
        {Utils.translate('compute.instanceList.launchInstance')}
      </button>
      <div>
        <span>{Utils.translate('common.actions')}</span>
        <button>{Utils.translate('common.save')}</button>
        <button>{Utils.translate('common.cancel')}</button>
      </div>
    </div>
  );
};

export default InstanceListComponent;
```

### Dynamic Label Access

```typescript
import { Utils } from 'ecp-utils-lib';

// Dynamic namespace construction
const module = 'compute';
const section = 'instanceList';
const key = 'instanceName';
const label = Utils.translate(`${module}.${section}.${key}`);

// Conditional translations
const getStatusLabel = (status: string) => {
  switch(status) {
    case 'running':
      return Utils.translate('common.running');
    case 'failed':
      return Utils.translate('common.failed');
    default:
      return Utils.translate('common.status');
  }
};
```

## Best Practices

### Translation Key Design
1. **Hierarchical Organization**: Use logical namespace hierarchy (module.section.label)
2. **Descriptive Keys**: Use clear, descriptive key names that indicate purpose
3. **Consistency**: Follow established patterns for similar UI elements
4. **Avoid Duplication**: Use common namespace for shared labels

### Development Workflow
1. **Add Labels First**: Always add new labels to language files before using them
2. **Use Quoted Keys**: Maintain quoted key format for JSON compatibility
3. **Test Translations**: Verify translations work across different languages
4. **Document Changes**: Document new namespaces and significant label additions

### Performance Considerations
1. **Build Optimization**: Use comment-free versions for production
2. **Lazy Loading**: Consider lazy loading of language files for large applications
3. **Caching**: Implement caching strategies for frequently accessed translations

## API Reference

### Utils.translate(key: string): string

Main translation function for accessing internationalized labels.

**Parameters:**
- `key: string` - Dot-notation key for nested object access (e.g., 'compute.pageTitle.instanceListTitle')

**Returns:**
- `string` - Translated label or the key itself if translation not found

**Examples:**
```typescript
Utils.translate('common.save')                    // "Save"
Utils.translate('compute.instanceList.instanceName') // "Instance Name"
Utils.translate('designSystem.header.logout')    // "Logout"
```

### Language File Interface

```typescript
interface LabelKeyConfig {
  common: {
    [key: string]: string;
  };
  designSystem: {
    header: {
      [key: string]: string;
    };
  };
  compute: {
    [section: string]: {
      [key: string]: string;
    };
  };
  portal: {
    [section: string]: {
      [key: string]: string;
    };
  };
  identity: {
    [section: string]: {
      [key: string]: string;
    };
  };
  network: {
    [section: string]: {
      [key: string]: string;
    };
  };
}
```

## Contributing

### Adding New Labels

1. **Identify Namespace**: Determine appropriate namespace (common, module-specific, designSystem)
2. **Add to All Languages**: Add the new key to all existing language files
3. **Use Descriptive Keys**: Choose clear, descriptive key names
4. **Test Integration**: Verify labels work in target microfrontend
5. **Update Documentation**: Document new namespace sections if applicable

### Language Contributions

1. **Follow Structure**: Maintain exact key structure from English version
2. **Cultural Adaptation**: Consider cultural context, not just literal translation
3. **Professional Review**: Have native speakers review translations
4. **Test Completeness**: Ensure all keys are translated

### Code Contributions

1. **Type Safety**: Maintain TypeScript compatibility
2. **Backward Compatibility**: Ensure changes don't break existing implementations
3. **Performance**: Consider performance impact of changes
4. **Documentation**: Update documentation for new features

## Troubleshooting

### Common Issues and Solutions

#### Translation Not Found
**Issue**: `Utils.translate returns the key instead of translation`
**Solution**: 
1. Verify key exists in language file with exact spelling
2. Check namespace structure matches dot notation
3. Ensure language file is properly exported

#### Build Issues
**Issue**: `TypeScript compilation errors`
**Solution**: 
1. Check that all language files export properly
2. Verify type definitions are correct
3. Ensure no circular dependencies exist

#### Link Issues in Development
**Issue**: `npm link not working properly`
**Solution**: 
```bash
# In ecp-utils-lib
npm run build
npm link

# In consuming project
npm link ecp-utils-lib

# If still having issues, try:
npm unlink ecp-utils-lib
npm link ecp-utils-lib
```

#### Performance Issues
**Issue**: `Slow translation lookups`
**Solution**: 
1. Use production-optimized language files (no comments)
2. Implement caching for frequently accessed translations
3. Consider lazy loading for large language files

#### Missing Translations
**Issue**: `Some labels appear in English even when other language selected`
**Solution**: 
1. Check that all language files have the required keys
2. Verify language switching mechanism is working
3. Ensure fallback to English is functioning properly

### Getting Help

- Review the main ECP-UI repository documentation
- Check individual microfrontend READMEs for usage examples
- Consult TypeScript definitions for API details
- Contact the ECP development team for architecture questions