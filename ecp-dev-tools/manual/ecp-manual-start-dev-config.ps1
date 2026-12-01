# ECP Development Environment Configuration
# This file defines the complete microfrontend ecosystem
# To add a new MFE: Just add it to the MFE_DEFINITIONS below!

# Shared Libraries (always built first, in order)
$SHARED_LIBRARIES = @(
    @{ 
        Name = "ecp-utils-lib"
        DisplayName = "ECP-Utils-Lib"
        Dependencies = @()  # No dependencies
    },
    @{ 
        Name = "ecp-design-system"
        DisplayName = "ECP-Design-System"
        Dependencies = @("ecp-utils-lib")  # Depends on utils
    }
)

# Microfrontend Definitions (automatically handled by dev tools)
$MFE_DEFINITIONS = @{
    "ecp-compute" = @{
        DisplayName = "ECP-Compute"
        Port = "14000"
        UseDevCommand = $false  # npm run preview
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
        EnvPorts = @("ECP_COMPUTE_PORT", "ECP_STORE_PORT")  # Ports needed in .env.local
    }
    "ecp-store" = @{
        DisplayName = "ECP-Store"
        Port = "11000"
        UseDevCommand = $false  # npm run preview
        Dependencies = @()
        EnvPorts = @("ECP_STORE_PORT")  # Only needs its own port
    }
    "ecp-network" = @{
        DisplayName = "ECP-Network"
        Port = "12000" 
        UseDevCommand = $false  # npm run preview
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
        EnvPorts = @("ECP_NETWORK_PORT", "ECP_STORE_PORT")
    }
    "ecp-storage" = @{
        DisplayName = "ECP-Storage"
        Port = "18000"
        UseDevCommand = $false  # npm run preview  
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
        EnvPorts = @("ECP_STORAGE_PORT", "ECP_STORE_PORT")
    }
    "ecp-database" = @{
        DisplayName = "ECP-Database"
        Port = "15000"
        UseDevCommand = $false  # npm run preview
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
        EnvPorts = @("ECP_DATABASE_PORT", "ECP_STORE_PORT")
    }
    "ecp-awx" = @{
        DisplayName = "ECP-AWX"
        Port = "16000"
        UseDevCommand = $false  # npm run preview
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
        EnvPorts = @("ECP_AWX_PORT", "ECP_STORE_PORT")
    }
    "ecp-portal" = @{
        DisplayName = "ECP-Portal"
        Port = "7001"
        UseDevCommand = $true   # npm run dev (root application)
        Dependencies = @("ecp-design-system", "ecp-utils-lib")
        EnvPorts = @("ECP_PORTAL_PORT", "ECP_COMPUTE_PORT", "ECP_NETWORK_PORT", "ECP_STORE_PORT", "ECP_STORAGE_PORT", "ECP_DATABASE_PORT", "ECP_AWX_PORT")  # Needs all ports
    }
}

# Generate port configuration from MFE definitions
$ECP_PORTS = @{}
foreach ($mfe in $MFE_DEFINITIONS.Keys) {
    $portVar = ($mfe.ToUpper() -replace "-", "_") + "_PORT"
    $ECP_PORTS[$portVar] = $MFE_DEFINITIONS[$mfe].Port
}

# Generate project mapping from MFE definitions  
$PROJECT_PORT_MAPPING = @{}
foreach ($mfe in $MFE_DEFINITIONS.Keys) {
    $PROJECT_PORT_MAPPING[$mfe] = $MFE_DEFINITIONS[$mfe].EnvPorts
}

# Mock Service Configuration (independent of MFEs and shared libraries)
$MOCK_SERVICE = @{
    Name = "ecp-mock"
    DisplayName = "ECP-Mock"
    Port = "8080"  # Always runs on port 8080
    Command = "node index.js"
    Dependencies = @()  # No dependencies on shared libraries or MFEs
    Description = "Mock services and test doubles for local development"
}

# Export the configuration
return @{
    SharedLibraries = $SHARED_LIBRARIES
    MfeDefinitions = $MFE_DEFINITIONS
    MockService = $MOCK_SERVICE
    Ports = $ECP_PORTS
    ProjectMapping = $PROJECT_PORT_MAPPING
}