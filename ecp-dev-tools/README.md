# ECP Development Tools

> Development automation tools for the ECP Portal microfrontend ecosystem. Provides both automated and manual methods to start the development environment with support for hot module replacement (HMR) and production-like builds.

## Quick Start

Use the `launch-ecp-dev.bat` file to start the complete ECP development environment:

```bash
# Simply double-click or run from command line
launch-ecp-dev.bat
```

## Development Approaches

### 🚀 Auto Start (Recommended for Development)

**When to Use**: Active development with frequent code changes

**Features**:
- **Hot Module Replacement (HMR)**: Changes are dynamically updated without restarting servers
- **Automatic Build & Link**: Shared libraries (ecp-utils-lib, ecp-design-system) are automatically built and linked
- **Watch Mode**: Continuous monitoring for file changes with instant UI refresh
- **Development Server**: Uses `npm run init-app` for each microfrontend

**How It Works**:
1. Builds shared libraries once at startup
2. Links dependencies automatically
3. Starts all microfrontends in watch mode
4. Any code changes trigger automatic rebuilds and UI refresh
5. No need to manually restart servers

**Command**:
```bash
.\launch-ecp-dev.bat
# or
.\auto-start-ecp-portal-dev-server.ps1
```

### ⚒️ Manual Start (For Testing/Production-like Builds)

**When to Use**: Testing in local environment without active development

**Features**:
- **Static Builds**: Creates production-like optimized builds
- **Manual Control**: Explicit build and restart required after each change  
- **Preview Mode**: Uses `npm run preview` for serving built applications
- **No HMR**: No automatic refresh, requires manual rebuild for changes

**How It Works**:
1. Build shared libraries manually
2. Build each microfrontend manually with `npm run build`
3. Start each microfrontend with `npm run preview`
4. After any code changes: rebuild and restart manually

**Command**:
```bash
cd manual
.\manual-start-ecp-portal-dev-server.ps1
```

## Comparison: Auto vs Manual

| Feature | Auto Start | Manual Start |
|---------|------------|--------------|
| **Use Case** | Active development with frequent changes | Testing/validation without development |
| **Code Changes** | Automatic refresh with HMR | Manual rebuild + restart required |
| **Build Type** | Development builds with source maps | Production-like optimized builds |
| **Performance** | Faster development iteration | Better performance testing |
| **Effort** | One-time setup, then automatic | Manual intervention for each change |
| **Best For** | Daily development workflow | Final testing before deployment |

## File Structure

### Main Files
| File | Purpose |
|------|---------|
| `launch-ecp-dev.bat` | **Main entry point** - Starts the complete development environment |
| `auto-start-ecp-portal-dev-server.ps1` | **Auto start script** - Development with HMR |
| `ecp-auto-start-dev-config.ps1` | **Configuration** - All MFE ports and settings |

### Manual Build Files
| File | Purpose |
|------|---------|
| `manual/manual-start-ecp-portal-dev-server.ps1` | **Manual script** - Production-like builds without HMR |
| `manual/ecp-manual-start-dev-config.ps1` | **Manual configuration** - Manual script settings |

## Quick Setup Guide

### For Development (Auto Start)
```bash
# 1. Navigate to dev tools
cd ecp-dev-tools

# 2. Run the launcher
.\launch-ecp-dev.bat

# 3. Follow interactive prompts:
#    - Install dependencies (first time)
#    - Build shared libraries 
#    - Start all microfrontends

# Result: All MFEs running with HMR enabled
# Portal: http://localhost:3000
# Store: http://localhost:13102  
# Compute: http://localhost:13101
# Network: http://localhost:13103
# Storage: http://localhost:13104
```

### For Testing (Manual Start)
```bash
# 1. Navigate to manual tools
cd ecp-dev-tools/manual

# 2. Run manual script
.\manual-start-ecp-portal-dev-server.ps1

# 3. Manual build process will:
#    - Build shared libraries
#    - Build each microfrontend
#    - Start preview servers

# Result: All MFEs running in preview mode
```

## Microfrontend Components

The tools manage the following applications:

| Component | Port | Type | Purpose |
|-----------|------|------|---------|
| **ecp-portal** | 3000 | Shell App | Main application host |
| **ecp-store** | 13102 | State MFE | Global Redux store |
| **ecp-compute** | 13101 | Child MFE | Compute resource management |
| **ecp-network** | 13103 | Child MFE | Network infrastructure |
| **ecp-storage** | 13104 | Child MFE | Storage management |

## Troubleshooting

### Common Issues

**Ports Already in Use**:
```bash
# Kill processes on specific ports
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

**Shared Library Build Errors**:
```bash
# Rebuild dependencies manually
cd ecp-utils-lib && npm install && npm run build && npm link
cd ecp-design-system && npm install && npm link ecp-utils-lib && npm run build && npm link
```

**Microfrontend Won't Start**:
```bash
# Check if dependencies are linked
cd ecp-compute
npm link ecp-utils-lib ecp-design-system
npm run init-app
```

### Best Practices

1. **Use Auto Start** for daily development
2. **Use Manual Start** for testing/validation  
3. **Close terminals** properly when done (Ctrl+C in each terminal)
4. **Update dependencies** regularly with the interactive option
5. **Check port availability** before starting