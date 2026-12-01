# ECP Development Tools - Manual Server Start

**Production-Ready Build Process for ECP Microfrontends**

This script provides a traditional build-and-serve approach for the ECP microfrontend development environment. Unlike the auto-start script with Hot Module Replacement (HMR), this manual approach builds static assets that require manual rebuilds after code changes - ideal for production-like testing and debugging.

## 🔍 When to Use Manual Start

### Use Manual Start For:
- **🏭 Production Testing**: Test with production-like static builds
- **🐛 Debugging Build Issues**: Isolate build problems without HMR interference  
- **📊 Performance Testing**: Measure actual build output performance
- **🔒 Stable Environment**: When you need consistent, non-changing assets
- **🎯 Integration Testing**: Test final build artifacts before deployment

### Use Auto Start (HMR) For:
- **💻 Daily Development**: Active coding with instant feedback
- **🎨 UI Development**: Rapid prototyping and styling
- **🔄 Feature Development**: Iterative development workflow

## 📁 File Overview

| File | Purpose |
|------|---------|
| `manual-start-ecp-portal-dev-server.ps1` | **⚒️ Manual build script** - Production-like builds |
| `auto-start-ecp-portal-dev-server.ps1` | **🚀 Auto script with HMR** - Development with hot reload |
| `ecp-manual-start-dev-config.ps1` | **🎛️ Shared configuration** - Used by this script for config |
| `README - Manual Server Start.md` | This comprehensive guide |

---

## 🚀 Quick Start

### Basic Usage
```powershell
# Navigate to the manual tools folder  
cd ecp-dev-tools/manual

# Run the manual build script
.\manual-start-ecp-portal-dev-server.ps1
```

**Note**: The script automatically detects it's in a subfolder and correctly navigates to the project root (`auto-build-31.10.2025/`) to find all MFE and shared library folders.

### Build Process
The manual script follows this workflow:
1. **📦 Dependencies**: Install/update npm packages (optional)
2. **🏗️ Shared Libraries**: Build static assets for ecp-utils-lib and ecp-design-system
3. **🔨 Microfrontends**: Build static assets for each MFE
4. **🌐 Serve**: Start static file servers for testing

### Usage Scenarios
```powershell
# Navigate to manual folder first
cd ecp-dev-tools/manual

# Fresh setup (new machine/after git pull)
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -InstallDeps -BuildSharedLibs

# Production testing (build and serve static assets)
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs

# Quick restart (reuse existing builds)
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs:$false

# Preview mode (optimized production builds)
.\manual-start-ecp-portal-dev-server.ps1 -PreviewMode
```

### After Code Changes
**Important**: Unlike the auto-start script, you must manually rebuild after making changes:

```powershell
# Stop the current servers (Ctrl+C in terminal windows)
# Run the script again to rebuild
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs:$false
```

---

## ⚙️ Manual vs Auto Start Differences

### Configuration System
The manual script uses the same `ecp-dev-config.ps1` configuration but with different build behavior:

```powershell
# Same configuration file used by both scripts
$MFE_DEFINITIONS = @{
    "ecp-compute" = @{
        DisplayName = "ECP-Compute"
        UseDevCommand = $false      # Manual: Uses npm run preview
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
    }
    "ecp-portal" = @{
        DisplayName = "ECP-Portal" 
        UseDevCommand = $true       # Manual: Uses npm run dev  
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
    }
}
```

### Build Process Differences

| Aspect | Manual Start | Auto Start (HMR) |
|--------|-------------|------------------|
| **Command** | `npm run build` → `npm run preview/dev` | `npm run init-app` (includes build + serve) |
| **Build Assets** | Static files in `dist/` folder | In-memory development assets |
| **Code Changes** | ❌ Manual rebuild required | ✅ Automatic refresh (HMR) |
| **Performance** | 🏭 Production-like performance | 💻 Development-optimized |
| **Use Case** | Testing final builds | Active development |

### Port Configuration
Uses the same centralized port system as auto-start script.

---

## 🏗️ Manual Build Process

### Phase 1: Environment Setup
- **📁 Environment Files**: Creates/updates `.env.local` from templates
- **🔧 Port Configuration**: Assigns required ports to each MFE automatically  
- **📊 Dependencies**: Optionally runs `npm install` in all projects

### Phase 2: Shared Libraries Build
- **🔨 Build Process**: 
  1. `ecp-utils-lib`: Builds static library assets
  2. `ecp-design-system`: Builds UI component assets
- **🔗 Global Linking**: Makes libraries available to all MFEs
- **📦 Static Assets**: Creates reusable build artifacts

### Phase 3: Microfrontend Build & Serve
- **🏭 Static Build**: Runs `npm run build` for each selected MFE
- **📁 Output Generation**: Creates `dist/` folders with production assets
- **🌐 Static Serve**: Starts file servers for each MFE:
  - **ECP-Portal**: `npm run dev` (supports hot reload)
  - **Other MFEs**: `npm run preview` (serves static build)
- **🖥️ Terminal Management**: Each MFE runs in separate terminal window

### Phase 4: Manual Rebuild Workflow
When you make code changes:
1. **🛑 Stop**: Stop the affected MFE server (Ctrl+C)
2. **🔨 Rebuild**: Run `npm run build` in the MFE directory  
3. **🚀 Restart**: Run `npm run preview` (or `npm run dev` for portal)
4. **🔄 Repeat**: For each code change

---

## 📍 Expected Results

### Terminal Windows
After running the script, you'll have **separate terminal windows for each MFE** (up to 7 including shared libraries):

| Service | Default URL | Purpose | Build Process |
|---------|------------|---------|---------------|
| **ECP-Portal** | http://localhost:3000 | **Main entry point** | `npm run build` → `npm run dev` |
| ECP-Compute | http://localhost:13101 | Compute microfrontend | `npm run build` → `npm run preview` |
| ECP-Store | http://localhost:16101 | Store microfrontend | `npm run build` → `npm run preview` |
| ECP-Network | http://localhost:15101 | Network microfrontend | `npm run build` → `npm run preview` |
| ECP-Identity | http://localhost:14101 | Identity microfrontend | `npm run build` → `npm run preview` |
| ECP-Utils-Lib | N/A | Shared utilities | `npm run build` → linked globally |
| ECP-Design-System | N/A | UI components | `npm run build` → linked globally |

### Build Characteristics
**Static Build Benefits:**
- ✅ **Production Testing**: Test actual build output performance  
- ✅ **Debugging**: Isolate build issues without HMR interference
- ✅ **Consistency**: Same assets that will be deployed to production
- ✅ **Integration Testing**: Test module federation with static assets

**Manual Workflow Requirements:**
- ❌ **Code Changes**: Must manually rebuild and restart after changes
- ❌ **Slower Iteration**: Build → Serve → Test cycle for each change  
- ❌ **More Terminal Management**: Must manually stop/start servers

### When Manual Build is Preferred
- **🔍 Pre-Deployment Testing**: Final validation before production
- **🐛 Build Problem Diagnosis**: When HMR masks build issues
- **📊 Performance Analysis**: Measuring real build output performance  
- **🔐 Stable Testing Environment**: When you need unchanging assets

---

## 🔧 Manual Development Workflow

### Daily Development Cycle
```powershell
# 1. Start the environment
.\manual-start-ecp-portal-dev-server.ps1

# 2. Make code changes in your editor

# 3. For each change, rebuild affected MFE:
cd ecp-compute        # Navigate to changed MFE
npm run build         # Rebuild static assets  
npm run preview       # Restart server (in existing terminal)

# 4. Test changes in browser
# 5. Repeat steps 2-4 for each change
```

### Troubleshooting Build Issues
```powershell
# Clean build (removes cached artifacts)
cd ecp-compute
npm run clean         # If available
rm -rf dist/          # Manual clean
npm run build         # Fresh build

# Rebuild shared libraries if needed
cd ecp-utils-lib
npm run build
npm link

cd ecp-design-system  
npm run build
npm link
```

### Performance Testing Workflow
```powershell
# 1. Run with preview mode for production-like builds
.\manual-start-ecp-portal-dev-server.ps1 -PreviewMode

# 2. Measure build performance
Measure-Command { npm run build }

# 3. Test bundle sizes
npm run analyze      # If available in package.json

# 4. Test loading performance in browser dev tools
```

### Adding New Microfrontends
The manual script uses the same configuration as auto-start:

```powershell
# Edit ecp-dev-config.ps1 - same as auto-start script
"ecp-monitoring" = @{
    DisplayName = "ECP-Monitoring"
    UseDevCommand = $false  # Will use npm run preview
    Dependencies = @("ecp-design-system", "ecp-utils-lib")  
    EnvPorts = @("ECP_MONITORING_PORT", "ECP_STORE_PORT")
    Port = "18101"
}
```
    "ECP_COMPUTE_PORT" = "8001"    # Changed from 13001
    # ... other ports
}
```
All `.env.local` files update automatically on next run.

### Verbose Output (Enabled by Default)
The script now includes verbose output by default to provide:
- ✅ Detailed command execution
- ✅ Dependency linking status
- ✅ Build process steps
- ✅ Port assignments per MFE
- ✅ Environment file creation/updates
- ✅ Error diagnostics

### Selective MFE Management
Choose which microfrontends to start:
```powershell
# Interactive mode will prompt:
# "Do you want to start all microfrontends? (y/n)"
# If no, you'll be asked about each MFE individually:
# "Start ECP-Compute on port 13001? (y/n)"
# "Start ECP-Portal on port 7001? (y/n)"
# etc.
```

---

## 🛠️ Prerequisites & Setup

### System Requirements
- **Node.js**: 20.19+ or 22.12+
- **PowerShell**: 5.1+ (Windows)
- **Available Ports**: 7003, 13001, 14001, 15001, 16060 (or custom)

### First-Time Setup
```powershell
# Set PowerShell execution policy (if needed)
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope CurrentUser

# Clone and navigate to project
cd ecp-dev-tools

# Run with full setup
.\manual-start-ecp-portal-dev-server.ps1 -InstallDeps -BuildSharedLibs -VerboseOutput
```

### SSL Certificate Setup (Required)
Accept SSL certificates for API access:
1. Visit https://ecpgateway.tcsecp.com
2. Visit https://172.10.10.224  
3. Click "Advanced" → "Proceed to site (unsafe)" for each

---

## 🔍 Troubleshooting

### Common Issues & Solutions

**Permission Errors**
```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope CurrentUser
```

**Port Conflicts**
```powershell
# Find processes using ports
netstat -ano | findstr "7003|13001|14001|15001|16060"

# Kill specific process (replace <PID> with actual process ID)
taskkill /PID <PID> /F

# OR customize ports in ecp-dev-config.ps1 (recommended)
```

**Library Linking Issues**
```powershell
# Run with build libraries enabled
.\manual-start-ecp-portal-dev-server.ps1 -BuildSharedLibs -VerboseOutput

# Manual fallback
cd ecp-utils-lib && npm run build && npm link
cd ../ecp-design-system && npm link ecp-utils-lib && npm run build && npm link
```

**Build Failures**
```powershell
# Fresh dependency install
.\manual-start-ecp-portal-dev-server.ps1 -InstallDeps -VerboseOutput

# Check Node.js version
node --version  # Should be 20.19+ or 22.12+

# Clear npm cache
npm cache clean --force
```

**Microfrontend Not Loading**
1. ✅ Verify all terminals are running without errors
2. ✅ Check shared libraries built successfully  
3. ✅ Confirm ports are not blocked by firewall
4. ✅ Run with verbose output for detailed diagnostics

### Manual Fallback Process
If automation fails completely:

```powershell
# 1. Build shared libraries
cd ecp-utils-lib && npm run build && npm link
cd ../ecp-design-system && npm link ecp-utils-lib && npm run build && npm link

# 2. Start each MFE (separate terminals)
cd ecp-compute && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview
cd ecp-store && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview  
cd ecp-network && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview
cd ecp-identity && npm link ecp-design-system ecp-utils-lib && npm run build && npm run preview
cd ecp-portal && npm link ecp-design-system ecp-utils-lib && npm run build && npm run dev
```

---

## 🎯 Daily Workflow

### Typical Development Day
1. **Navigate**: `cd ecp-dev-tools`
2. **Run script**: `.\manual-start-ecp-portal-dev-server.ps1`
3. **Choose options** from interactive prompts
4. **Open portal**: http://localhost:7003 (or your configured port)
5. **Start coding**: All MFEs hot-reload automatically

### When to Use Each Option
| Scenario | Command | When to Use |
|----------|---------|------------|
| **Fresh setup** | `.\manual-start-ecp-portal-dev-server.ps1 -InstallDeps -BuildSharedLibs` | New machine, after `git pull`, dependency updates |
| **Regular development** | `.\manual-start-ecp-portal-dev-server.ps1 -BuildSharedLibs` | Daily development, library changes |
| **Quick restart** | `.\manual-start-ecp-portal-dev-server.ps1 -BuildSharedLibs:$false` | MFE-only changes, libraries unchanged |
| **Selective development** | `.\manual-start-ecp-portal-dev-server.ps1` (interactive) | Working on specific MFEs only |
| **Production testing** | `.\manual-start-ecp-portal-dev-server.ps1 -PreviewMode` | Test production-like builds |

### Architecture Notes
```
ecp-utils-lib (i18n, utilities)
    ↓ npm link
ecp-design-system (UI components)  
    ↓ npm link
MFEs (compute, store, network, identity)
    ↓ module federation
ecp-portal (root application)
```

---

## 📋 Quick Reference

### Command Patterns
```powershell
# Interactive with MFE selection (recommended)
.\manual-start-ecp-portal-dev-server.ps1

# Fresh setup (all MFEs)
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -InstallDeps -BuildSharedLibs

# Daily development (all MFEs)
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs

# Quick restart (all MFEs, skip library builds)
.\manual-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs:$false

# Production testing
.\manual-start-ecp-portal-dev-server.ps1 -PreviewMode
```

### Key Files
| File | Purpose | When to Edit |
|------|---------|--------------|
| `manual-start-ecp-portal-dev-server.ps1` | Main automation script | Never (unless contributing) |
| `ecp-dev-config.ps1` | **Configuration** | Add MFEs, change ports, modify dependencies |
| `README.md` | This documentation | N/A |

This automation system scales automatically as you add new microfrontends and eliminates the complexity of managing multiple development servers manually.