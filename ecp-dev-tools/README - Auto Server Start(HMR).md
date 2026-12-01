# ECP Development Tools - Auto Start with HMR

**Interactive Development Environment Setup with Hot Module Replacement**

This automated script provides a streamlined, user-friendly way to start the complete ECP microfrontend development environment. It features an improved interactive mode with clear step-by-step guidance, reduced verbose output, and user confirmations before major operations.

## 🌟 Key Features

- **🎯 Interactive Mode**: Clear step-by-step prompts with user confirmations
- **🚀 Hot Module Replacement (HMR)**: Automatic UI refresh on code changes
- **📊 Clean Output**: Reduced verbosity with optional detailed logging
- **⏸️ User Control**: Confirmation prompts before shared library and MFE builds
- **🔧 Smart Configuration**: Automatic port management and environment setup

## 📁 File Overview

### Auto-Start Files (Main Directory)
| File | Purpose |
|------|---------|
| `auto-start-ecp-portal-dev-server.ps1` | **🚀 Main automation script** - Interactive with improved UX |
| `ecp-auto-start-dev-config.ps1` | **🎛️ Centralized configuration** - All MFEs, ports, and dependencies |
| `ecp-dev-config.ps1` | **🎛️ Legacy configuration** - Backward compatibility |
| `README - Auto Server Start(HMR).md` | **📖 This comprehensive guide** - Auto-start documentation |
| `README.md` | **📋 Main repository README** - Overview and quick start |

### Manual Build Files (in `/manual/` folder)  
| File | Purpose |
|------|---------|
| `manual/manual-start-ecp-portal-dev-server.ps1` | **⚒️ Manual script** - Production-like builds (no HMR) |
| `manual/ecp-manual-start-dev-config.ps1` | **🎛️ Manual configuration** - Manual script settings |
| `manual/README - Manual Server Start.md` | **📖 Manual guide** - Manual process documentation |

---

## 💡 Interactive Workflow Improvements

### Enhanced User Experience
- **🎯 Step-by-Step Guidance**: Clear numbered steps with explanatory text
- **⏸️ Smart Confirmations**: Informative prompts with build time estimates
- **⏱️ Build Time Estimates**: ECP-Utils-Lib (~30s), ECP-Design-System (1-2min)
- **📝 Clean Output**: Reduced verbose logging with optional detailed mode
- **✅ Progress Indicators**: Clear checkmarks and status updates
- **📋 Action Preview**: Shows what each confirmation will do before asking

### Simplified Workflow
All projects use `npm run init-app` for streamlined initialization:
- ✅ **Single Command**: Each MFE handles its own build, linking, and server startup
- ✅ **Reduced Complexity**: No more manual dependency management 
- ✅ **Consistent Behavior**: All projects follow the same initialization pattern
- ✅ **Self-Contained**: Each project manages its own requirements internally

---

## 🚀 Quick Start

### Interactive Mode (Recommended)
```powershell
# Navigate to the dev tools folder
cd ecp-dev-tools

# Run the interactive script
.\auto-start-ecp-portal-dev-server.ps1
```

The script will guide you through 2 upfront questions, then ask during execution:

**Initial Setup:**
1. **📦 Dependencies**: Install/update npm packages in all projects
2. **📋 Output Level**: Choose between clean or verbose logging

**During Execution (with build estimates):**
- **🏗️ Each Shared Library**: Confirmation with time estimates before each build
- **🚀 All Microfrontends**: Single confirmation to start all MFEs with HMR

### Non-Interactive Usage
```powershell
# Fresh setup (new machine/after git pull)
.\auto-start-ecp-portal-dev-server.ps1 -Interactive:$false -InstallDeps -BuildSharedLibs

# Daily development (skip dependency installation)
.\auto-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs

# Quick restart (skip shared library builds)
.\auto-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs:$false

# With verbose output for debugging
.\auto-start-ecp-portal-dev-server.ps1 -VerboseOutput

```

---

## 🎯 Interactive Mode Experience

### Step-by-Step Process
When you run the script interactively, you'll see:

```
=== ECP Development Environment Setup ===
This script will guide you through setting up the ECP development environment.

STEP 1: Dependencies
This will run 'npm install' in all shared libraries and microfrontends.
Do you want to install/update dependencies? (y/n)

STEP 2: Shared Libraries
This will build ecp-utils-lib and ecp-design-system (required for MFEs).
Do you want to build shared libraries? (y/n)

STEP 3: Microfrontends  
This will start all ECP microfrontends in separate terminal windows.
Do you want to start all microfrontends? (y/n)

STEP 4: Output Level
Verbose output shows detailed command execution (recommended for troubleshooting).
Enable verbose output? (y/n)
```

### Enhanced Confirmation Experience
- **⏱️ ECP-Utils-Lib**: "Build time: ~30 seconds" + confirmation
- **⏱️ ECP-Design-System**: "Build time: 1-2 minutes" + confirmation  
- **📋 Action Preview**: Shows "Opens terminal → npm run init-app" before asking
- **� MFE Startup**: "5 MFEs (~30-60s each)" + single confirmation for all
- **📋 Between Builds**: "Press Enter when [Library] build completed to continue..."

---

## ⚙️ Configuration System

### Centralized Configuration
All settings are managed in `ecp-auto-start-dev-config.ps1` for consistency:

```powershell
# Shared Libraries (built in order)
$SHARED_LIBRARIES = @(
    @{ Name = "ecp-utils-lib"; DisplayName = "ECP-Utils-Lib" }
    @{ Name = "ecp-design-system"; DisplayName = "ECP-Design-System" }
)

# Microfrontend Definitions  
$MFE_DEFINITIONS = @{
    "ecp-compute" = @{
        DisplayName = "ECP-Compute"
        Port = "13101"
        EnvPorts = @("ECP_COMPUTE_PORT", "ECP_STORE_PORT")
    }
    "ecp-portal" = @{
        DisplayName = "ECP-Portal" 
        Port = "3000"
        EnvPorts = @("ECP_PORTAL_PORT", "ECP_COMPUTE_PORT", "ECP_IDENTITY_PORT", "ECP_NETWORK_PORT", "ECP_STORE_PORT")
    }
    # ... all MFEs configured here
}
```

### Smart Port Management
- ✅ **Automatic port generation** from MFE definitions
- ✅ **Environment file updates** with only required ports per MFE
- ✅ **No manual configuration** needed
- ✅ **Team consistency** guaranteed

---

## 🏗️ What the Script Does

### Phase 1: Environment Setup (Automatic)
- **📁 Environment Files**: Creates/updates `.env.local` from templates  
- **🔧 Port Configuration**: Assigns required ports to each MFE automatically
- **📊 Clean Output**: Progress indicators without verbose npm output (unless enabled)

### Phase 2: Dependencies (Optional)
- **📦 Shared Libraries**: Runs `npm install` in ecp-utils-lib and ecp-design-system
- **🚀 Microfrontends**: Runs `npm install` in all selected MFEs
- **✅ Progress Tracking**: Clear status indicators for each installation

### Phase 3: Shared Libraries (User Controlled)  
- **🔨 ecp-utils-lib**: Builds utilities and internationalization components
- **🎨 ecp-design-system**: Builds UI components and design tokens
- **⏸️ User Confirmation**: Waits for build completion between libraries

### Phase 4: Microfrontend Startup (User Controlled)
- **🚀 HMR Development**: Starts all MFEs with Hot Module Replacement
- **🖥️ Separate Terminals**: Each MFE runs in its own terminal window
- **🔄 Auto-Reload**: Code changes trigger automatic UI updates

---

## 📍 Expected Results

### Terminal Windows
After running the script, you'll have **separate terminal windows for each MFE** (up to 7 including shared libraries):

| Service | Default URL | Purpose | Command Used |
|---------|------------|---------|--------------|
| **ECP-Portal** | http://localhost:3000 | **Main entry point** | `npm run init-app` |
| ECP-Compute | http://localhost:13101 | Compute microfrontend | `npm run init-app` |
| ECP-Store | http://localhost:16101 | Store microfrontend | `npm run init-app` |
| ECP-Network | http://localhost:15101 | Network microfrontend | `npm run init-app` |
| ECP-Identity | http://localhost:14101 | Identity microfrontend | `npm run init-app` |
| ECP-Utils-Lib | N/A | Shared utilities library | `npm run init-app` |
| ECP-Design-System | N/A | UI components library | `npm run init-app` |

### Development Features
**Enhanced User Experience:**
- ✅ **Interactive Mode**: Step-by-step guided setup with clear prompts
- ✅ **User Confirmations**: Control over shared library and MFE build timing  
- ✅ **Clean Output**: Reduced verbosity with optional detailed logging
- ✅ **Hot Module Replacement**: Automatic UI refresh on code changes
- ✅ **Progress Indicators**: Clear status updates throughout the process

---

## 🔧 Advanced Usage

### Adding New Microfrontends
To add a new MFE called "ecp-monitoring":

```powershell
# Edit ecp-dev-config.ps1 - add this to $MFE_DEFINITIONS:
"ecp-monitoring" = @{
    DisplayName = "ECP-Monitoring"
    Port = "18001"
    EnvPorts = @("ECP_MONITORING_PORT", "ECP_STORE_PORT")
}
```

**That's it!** The script automatically handles:
- ✅ Dependency installation
- ✅ Shared library initialization and linking  
- ✅ Environment file creation/updates
- ✅ MFE initialization with `npm run init-app`
- ✅ Terminal startup
- ✅ URL display in summary

### Custom Port Configuration
```powershell
# Edit ecp-auto-start-dev-config.ps1 to change ports:
$MFE_DEFINITIONS = @{
    "ecp-portal" = @{
        DisplayName = "ECP-Portal" 
        Port = "8080"    # Changed from 3000
        EnvPorts = @("ECP_PORTAL_PORT", "ECP_COMPUTE_PORT", ...)
    }
    # ... other MFEs
}
```
All `.env.local` files update automatically on next run.

### Output Modes
**Clean Mode (Default)**:
- ✅ Clean progress indicators with checkmarks
- ✅ Clear step-by-step guidance  
- ✅ Minimal npm output noise

**Verbose Mode** (`-VerboseOutput` or interactive choice):
- ✅ Detailed command execution
- ✅ Full npm install/build output
- ✅ Configuration loading details
- ✅ Enhanced error diagnostics

### User Control Features
**Confirmation Points**:
- ⏸️ Before shared library builds start
- ⏸️ Before microfrontend startup begins  
- ⏸️ Between each shared library build completion
- 🚫 Option to skip any phase with 'q'

---

## 🛠️ Prerequisites & Setup

### System Requirements
- **Node.js**: 20.19+ or 22.12+
- **PowerShell**: 5.1+ (Windows)
- **Available Ports**: 7001, 13001, 14001, 15001, 16060 (or custom)
- **Project Setup**: Each project must have `npm run init-app` script defined in package.json

### First-Time Setup
```powershell
# Set PowerShell execution policy (if needed)
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope CurrentUser

# Clone and navigate to project
cd ecp-dev-tools

# Run with full setup
.\auto-start-ecp-portal-dev-server.ps1 -InstallDeps -BuildSharedLibs -VerboseOutput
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

**Library Initialization Issues**
```powershell
# Run with build libraries enabled
.\auto-start-ecp-portal-dev-server.ps1 -BuildSharedLibs -VerboseOutput

# Manual fallback
cd ecp-utils-lib && npm run init-app && npm link
cd ../ecp-design-system && npm run init-app && npm link
```

**Build Failures**
```powershell
# Fresh dependency install
.\auto-start-ecp-portal-dev-server.ps1 -InstallDeps -VerboseOutput

# Check Node.js version
node --version  # Should be 20.19+ or 22.12+

# Clear npm cache
npm cache clean --force
```

**Microfrontend Not Loading**
1. ✅ Verify all terminals are running without errors
2. ✅ Check shared libraries initialized successfully  
3. ✅ Confirm ports are not blocked by firewall
4. ✅ Ensure each project has `npm run init-app` script defined
5. ✅ Run with verbose output for detailed diagnostics

### Manual Fallback Process
If automation fails completely:

```powershell
# 1. Initialize shared libraries
cd ecp-utils-lib && npm run init-app && npm link
cd ../ecp-design-system && npm run init-app && npm link

# 2. Start each MFE (separate terminals)
cd ecp-compute && npm run init-app
cd ecp-store && npm run init-app  
cd ecp-network && npm run init-app
cd ecp-identity && npm run init-app
cd ecp-portal && npm run init-app
```

---

## 🎯 Daily Workflow

### Typical Development Day
1. **Navigate**: `cd ecp-dev-tools`
2. **Run script**: `.\auto-start-ecp-portal-dev-server.ps1`
3. **Choose options** from interactive prompts
4. **Open portal**: http://localhost:7001 (or your configured port)
5. **Start coding**: All MFEs hot-reload automatically

### When to Use Each Option
| Scenario | Command | When to Use |
|----------|---------|------------|
| **Fresh setup** | `.\auto-start-ecp-portal-dev-server.ps1 -InstallDeps -BuildSharedLibs` | New machine, after `git pull`, dependency updates |
| **Regular development** | `.\auto-start-ecp-portal-dev-server.ps1 -BuildSharedLibs` | Daily development, library changes |
| **Quick restart** | `.\auto-start-ecp-portal-dev-server.ps1 -BuildSharedLibs:$false` | MFE-only changes, libraries unchanged |
| **Selective development** | `.\auto-start-ecp-portal-dev-server.ps1` (interactive) | Working on specific MFEs only |
| **Production testing** | `.\auto-start-ecp-portal-dev-server.ps1 -PreviewMode` | Test production-like builds |

### Architecture Notes
```
ecp-utils-lib (i18n, utilities) → npm run init-app → npm link
ecp-design-system (UI components) → npm run init-app → npm link
MFEs (compute, store, network, identity, portal) → npm run init-app
    ↓ module federation/direct integration
ECP Application Ecosystem
```

---

## 📋 Quick Reference

### Command Patterns
```powershell
# Interactive with MFE selection (recommended)
.\auto-start-ecp-portal-dev-server.ps1

# Fresh setup (all MFEs)
.\auto-start-ecp-portal-dev-server.ps1 -Interactive:$false -InstallDeps -BuildSharedLibs

# Daily development (all MFEs)
.\auto-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs

# Quick restart (all MFEs, skip library builds)
.\auto-start-ecp-portal-dev-server.ps1 -Interactive:$false -BuildSharedLibs:$false

# Production testing
.\auto-start-ecp-portal-dev-server.ps1 -PreviewMode
```

### Key Files
| File | Purpose | When to Edit |
|------|---------|--------------|
| `auto-start-ecp-portal-dev-server.ps1` | Main automation script | Never (unless contributing) |
| `ecp-dev-config.ps1` | **Configuration** | Add MFEs, change ports, modify dependencies |
| `README.md` | This documentation | N/A |

This automation system scales automatically as you add new microfrontends and eliminates the complexity of managing multiple development servers manually.