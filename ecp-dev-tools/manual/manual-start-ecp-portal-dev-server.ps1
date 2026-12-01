# ECP Development Environment Automation Script
# Interactive version with all features and options

[CmdletBinding()]
param(
    [switch]$InstallDeps,
    [switch]$BuildSharedLibs = $true,
    [switch]$PreviewMode = $false,
    [switch]$VerboseOutput = $false,
    [switch]$WhatIf = $false,
    [switch]$Interactive = $true
)

$ErrorActionPreference = "Stop"
$StartLocation = Get-Location

# Set the project root (manual script is in ecp-dev-tools/manual/, need to go up 2 levels)
$ProjectRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)

Write-Host "=== ECP Development Environment Startup ===" -ForegroundColor Green
Write-Host "Project Root: $ProjectRoot" -ForegroundColor Gray
Write-Host "Script Mode: $(if ($PreviewMode) { 'Preview' } else { 'Development' })" -ForegroundColor Gray

if ($WhatIf) {
    Write-Host "WhatIf mode: Would execute startup sequence" -ForegroundColor Yellow
    exit 0
}

# Interactive mode prompts
if ($Interactive -and -not $PSBoundParameters.ContainsKey('InstallDeps')) {
    Write-Host "`n=== Configuration Options ===" -ForegroundColor Cyan
    
    $response = Read-Host "Do you want to install/update dependencies in all projects? (y/n)"
    $InstallDeps = $response -match "^[Yy]"
    
    $response = Read-Host "Do you want to build and link shared libraries? (y/n)"
    $BuildSharedLibs = $response -match "^[Yy]"
    
    # Enable verbose output by default
    $VerboseOutput = $true
    
    Write-Host "`n=== Microfrontend Selection ===" -ForegroundColor Cyan
    $response = Read-Host "Do you want to start all microfrontends? (y/n)"
    $StartAllMFEs = $response -match "^[Yy]"
    
    Write-Host "`n=== Mock Service Selection ===" -ForegroundColor Cyan
    $response = Read-Host "Do you want to start ECP Mock Service? (y/n)"
    $StartMockService = $response -match "^[Yy]"
    
    $SelectedMFEs = @()
    if (-not $StartAllMFEs) {
        Write-Host "`nSelect which microfrontends to start:" -ForegroundColor Yellow
        # We'll populate this after loading config, so store the flag for now
        $SelectMFEsIndividually = $true
    } else {
        $SelectMFEsIndividually = $false
    }
 } else {
    # Non-interactive mode - start all MFEs by default
    $StartAllMFEs = $true
    $StartMockService = $true
    $SelectMFEsIndividually = $false
    
    Write-Host "`nSelected Options:" -ForegroundColor Yellow
    Write-Host "  Install Dependencies: $(if ($InstallDeps) { 'Yes' } else { 'No' })" -ForegroundColor White
    Write-Host "  Build Shared Libraries: $(if ($BuildSharedLibs) { 'Yes' } else { 'No' })" -ForegroundColor White
    Write-Host "  Build Mode: $(if ($PreviewMode) { 'Preview (Production)' } else { 'Development' })" -ForegroundColor White
    Write-Host "  Verbose Output: Yes (default)" -ForegroundColor White
    Write-Host "  Start All MFEs: $(if ($StartAllMFEs) { 'Yes' } else { 'Selected Only' })" -ForegroundColor White
    Write-Host "  Start Mock Service: $(if ($StartMockService) { 'Yes' } else { 'No' })" -ForegroundColor White
}

# Load centralized configuration
$ConfigScript = Join-Path $PSScriptRoot "ecp-manual-start-dev-config.ps1"
if (-not (Test-Path $ConfigScript)) {
    Write-Host "Error: Configuration file not found at $ConfigScript" -ForegroundColor Red
    exit 1
}

Write-Host "Loading centralized configuration..." -ForegroundColor Yellow
. $ConfigScript | Out-Null

try {
    Write-Host "Configuration loaded successfully" -ForegroundColor Green
    
    # Display loaded configuration details
    $SharedLibNames = $SHARED_LIBRARIES | ForEach-Object { $_.DisplayName }
    $MfeNames = $MFE_DEFINITIONS.Keys | ForEach-Object { $MFE_DEFINITIONS[$_].DisplayName }
    
    Write-Host "Shared Libraries: $($SharedLibNames -join ', ')" -ForegroundColor Gray
    Write-Host "Microfrontends: $($MfeNames -join ', ')" -ForegroundColor Gray
    Write-Host "Mock Service: $($MOCK_SERVICE.DisplayName)" -ForegroundColor Gray
    
    # Individual MFE selection (if interactive and not starting all)
    if ($Interactive -and $SelectMFEsIndividually) {
        Write-Host "`n=== Individual MFE Selection ===" -ForegroundColor Cyan
        $SelectedMFEs = @()
        
        foreach ($mfeName in $MFE_DEFINITIONS.Keys | Sort-Object) {
            $mfe = $MFE_DEFINITIONS[$mfeName]
            $response = Read-Host "Start $($mfe.DisplayName) on port $($mfe.Port)? (y/n)"
            if ($response -match "^[Yy]") {
                $SelectedMFEs += $mfeName
            }
        }
        
        if ($SelectedMFEs.Count -eq 0) {
            Write-Host "No microfrontends selected. Exiting." -ForegroundColor Yellow
            exit 0
        }
        
        Write-Host "`nSelected MFEs: $($SelectedMFEs | ForEach-Object { $MFE_DEFINITIONS[$_].DisplayName } | Sort-Object)" -ForegroundColor Green
    } else {
        # Start all MFEs
        $SelectedMFEs = $MFE_DEFINITIONS.Keys
    }
    
    # Create/Update environment files with centralized port configuration
    Write-Host "`n=== Setting up Environment Files ===" -ForegroundColor Magenta
    
    foreach ($mfeName in $SelectedMFEs) {
        $mfe = $MFE_DEFINITIONS[$mfeName]
        $MfePath = Join-Path $ProjectRoot $mfeName
        
        if (Test-Path $MfePath) {
            $ConfigPath = Join-Path $MfePath "config"
            $EnvLocalPath = Join-Path $ConfigPath ".env.local"
            $EnvExamplePath = Join-Path $ConfigPath ".env.local.example"
            
            Write-Host "Configuring environment for $($mfe.DisplayName)..." -ForegroundColor Yellow
            
            # Create config directory if it doesn't exist
            if (-not (Test-Path $ConfigPath)) {
                New-Item -ItemType Directory -Path $ConfigPath -Force | Out-Null
                if ($VerboseOutput) {
                    Write-Host "  Created config directory: $ConfigPath" -ForegroundColor Gray
                }
            }
            
            # Create .env.local from .env.local.example if it doesn't exist
            if (-not (Test-Path $EnvLocalPath) -and (Test-Path $EnvExamplePath)) {
                Copy-Item $EnvExamplePath $EnvLocalPath
                if ($VerboseOutput) {
                    Write-Host "  Created .env.local from template" -ForegroundColor Gray
                }
                Write-Host "  Created environment file from template" -ForegroundColor Green
            } elseif (-not (Test-Path $EnvLocalPath)) {
                # Create basic .env.local if no template exists
                $BasicEnvContent = @"
# ECP $($mfe.DisplayName) Environment Configuration
# Auto-generated by development automation script

"@
                $BasicEnvContent | Out-File -FilePath $EnvLocalPath -Encoding UTF8
                if ($VerboseOutput) {
                    Write-Host "  Created basic .env.local file" -ForegroundColor Gray
                }
                Write-Host "  Created new environment file" -ForegroundColor Green
            }
            
            # Update ports in .env.local file
            if (Test-Path $EnvLocalPath) {
                $envLines = Get-Content $EnvLocalPath
                $updated = $false
                $newLines = @()
                
                # Get the specific ports needed for this MFE from the configuration
                $requiredPorts = $mfe.EnvPorts
                $portsToAdd = @{}
                foreach ($portKey in $requiredPorts) {
                    if ($ECP_PORTS.ContainsKey($portKey)) {
                        $portsToAdd[$portKey] = $ECP_PORTS[$portKey]
                    }
                }
                
                if ($VerboseOutput) {
                    Write-Host "  Required ports for $($mfe.DisplayName): $($requiredPorts -join ', ')" -ForegroundColor Gray
                }
                
                # Track which ports have been processed to avoid duplicates
                $processedPorts = @{}
                
                # Process each line in the environment file
                foreach ($line in $envLines) {
                    $lineUpdated = $false
                    
                    # Check if this line defines a port we want to update
                    foreach ($portKey in $requiredPorts) {
                        if ($ECP_PORTS.ContainsKey($portKey) -and -not $processedPorts.ContainsKey($portKey)) {
                            $portValue = $ECP_PORTS[$portKey]
                            
                            # Match lines like "ECP_COMPUTE_PORT=13001" or "# ECP_NETWORK_PORT=5100"
                            if ($line -match "^#?\s*$portKey\s*=") {
                                $newLines += "$portKey=$portValue"
                                $portsToAdd.Remove($portKey)
                                $processedPorts[$portKey] = $true
                                if ($VerboseOutput) {
                                    Write-Host "  Updated $portKey=$portValue" -ForegroundColor Gray
                                }
                                $updated = $true
                                $lineUpdated = $true
                                break
                            }
                        }
                    }
                    
                    # If line wasn't updated, keep it as is
                    if (-not $lineUpdated) {
                        $newLines += $line
                    }
                }
                
                # Add any required ports that weren't found in the file
                foreach ($portKey in $portsToAdd.Keys) {
                    $portValue = $portsToAdd[$portKey]
                    $newLines += "$portKey=$portValue"
                    if ($VerboseOutput) {
                        Write-Host "  Added $portKey=$portValue" -ForegroundColor Gray
                    }
                    $updated = $true
                }
                
                if ($updated) {
                    $newLines | Out-File -FilePath $EnvLocalPath -Encoding UTF8
                    Write-Host "  Environment file updated with required ports" -ForegroundColor Green
                } else {
                    Write-Host "  Environment file already up to date" -ForegroundColor Gray
                }
            }
        } else {
            Write-Host "  Warning: Project path not found: $MfePath" -ForegroundColor Yellow
        }
    }
    
    # Optional: Install dependencies
    if ($InstallDeps) {
        Write-Host "`n=== Installing Dependencies ===" -ForegroundColor Magenta
        
        # Install in shared libraries
        foreach ($lib in $SHARED_LIBRARIES) {
            $LibPath = Join-Path $ProjectRoot $lib.Name
            if (Test-Path $LibPath) {
                Write-Host "Installing dependencies in $($lib.DisplayName)..." -ForegroundColor Yellow
                Push-Location $LibPath
                if ($VerboseOutput) {
                    Write-Host "  Executing: npm install" -ForegroundColor Gray
                }
                npm install
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "  Warning: npm install failed in $($lib.DisplayName)" -ForegroundColor Yellow
                } else {
                    Write-Host "  Done: $($lib.DisplayName)" -ForegroundColor Green
                }
                Pop-Location
            } else {
                Write-Host "  Warning: Library path not found: $LibPath" -ForegroundColor Yellow
            }
        }
        
        # Install in microfrontends
        foreach ($mfeName in $SelectedMFEs) {
            $mfe = $MFE_DEFINITIONS[$mfeName]
            $MfePath = Join-Path $ProjectRoot $mfeName
            if (Test-Path $MfePath) {
                Write-Host "Installing dependencies in $($mfe.DisplayName)..." -ForegroundColor Yellow
                Push-Location $MfePath
                if ($VerboseOutput) {
                    Write-Host "  Executing: npm install" -ForegroundColor Gray
                }
                npm install
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "  Warning: npm install failed in $($mfe.DisplayName)" -ForegroundColor Yellow
                } else {
                    Write-Host "  Done: $($mfe.DisplayName)" -ForegroundColor Green
                }
                Pop-Location
            } else {
                Write-Host "  Warning: Microfrontend path not found: $MfePath" -ForegroundColor Yellow
            }
        }
        
        # Install in mock service
        if ($StartMockService) {
            $MockPath = Join-Path $ProjectRoot $MOCK_SERVICE.Name
            if (Test-Path $MockPath) {
                Write-Host "Installing dependencies in $($MOCK_SERVICE.DisplayName)..." -ForegroundColor Yellow
                Push-Location $MockPath
                if ($VerboseOutput) {
                    Write-Host "  Executing: npm install" -ForegroundColor Gray
                }
                npm install
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "  Warning: npm install failed in $($MOCK_SERVICE.DisplayName)" -ForegroundColor Yellow
                } else {
                    Write-Host "  Done: $($MOCK_SERVICE.DisplayName)" -ForegroundColor Green
                }
                Pop-Location
            } else {
                Write-Host "  Warning: Mock service path not found: $MockPath" -ForegroundColor Yellow
            }
        }
    }
    
    # Build shared libraries (optional)
    if ($BuildSharedLibs) {
        Write-Host "`n=== Building Shared Libraries ===" -ForegroundColor Magenta
        
        foreach ($lib in $SHARED_LIBRARIES) {
        $LibPath = Join-Path $ProjectRoot $lib.Name
        
        if (Test-Path $LibPath) {
            Write-Host "Building $($lib.DisplayName)..." -ForegroundColor Yellow
            Push-Location $LibPath
            
            # Link dependencies if any exist
            if ($lib.Dependencies -and $lib.Dependencies.Count -gt 0) {
                Write-Host "  Linking dependencies: $($lib.Dependencies -join ', ')" -ForegroundColor Gray
                $LinkCommand = "npm link " + ($lib.Dependencies -join " ")
                if ($VerboseOutput) {
                    Write-Host "  Executing: $LinkCommand" -ForegroundColor Gray
                }
                Invoke-Expression $LinkCommand
                if ($LASTEXITCODE -ne 0) {
                    Write-Host "  Warning: Failed to link dependencies for $($lib.DisplayName)" -ForegroundColor Yellow
                }
            }
            
            if ($VerboseOutput) {
                Write-Host "  Executing: npm run build" -ForegroundColor Gray
            }
            npm run build
            if ($LASTEXITCODE -ne 0) {
                Write-Host "  Warning: Build failed for $($lib.DisplayName)" -ForegroundColor Yellow
            } else {
                if ($VerboseOutput) {
                    Write-Host "  Executing: npm link" -ForegroundColor Gray
                }
                npm link
                Write-Host "  Built and linked: $($lib.DisplayName)" -ForegroundColor Green
            }
            Pop-Location
        } else {
            Write-Host "  Warning: Library path not found: $LibPath" -ForegroundColor Yellow
        }
    }
    } else {
        Write-Host "`n=== Skipping Shared Library Build ===" -ForegroundColor Magenta
        Write-Host "Shared libraries assumed to be already built and linked" -ForegroundColor Gray
    }
    
    # Start microfrontends
    Write-Host "`n=== Starting Microfrontends ===" -ForegroundColor Magenta
    
    $StartedServices = @()
    
    foreach ($mfeName in $SelectedMFEs) {
        $mfe = $MFE_DEFINITIONS[$mfeName]
        $MfePath = Join-Path $ProjectRoot $mfeName
        
        if (Test-Path $MfePath) {
            Write-Host "Starting $($mfe.DisplayName)..." -ForegroundColor Yellow
            
            # Get the main port for this microfrontend
            $MainPort = switch ($mfeName.ToLower()) {
                "ecp-compute" { $ECP_PORTS["ECP_COMPUTE_PORT"] }
                "ecp-network" { $ECP_PORTS["ECP_NETWORK_PORT"] }
                "ecp-store" { $ECP_PORTS["ECP_STORE_PORT"] }
                "ecp-storage" { $ECP_PORTS["ECP_STORAGE_PORT"] }
                "ecp-database" { $ECP_PORTS["ECP_DATABASE_PORT"] }
                "ecp-awx" { $ECP_PORTS["ECP_AWX_PORT"] }
                "ecp-portal" { $ECP_PORTS["ECP_PORTAL_PORT"] }
                default { 3000 }
            }
            
            # Determine the npm command to use based on MFE config and global PreviewMode
            $UseDevForThisMfe = $mfe.UseDevCommand
            if ($PreviewMode) {
                # Global preview mode overrides individual settings
                $NpmCommand = "npm run preview"
                $ServerType = "preview server"
            } elseif ($UseDevForThisMfe) {
                # MFE configured to use dev command
                $NpmCommand = "npm run dev"
                $ServerType = "dev server"
            } else {
                # MFE configured to use preview command (default)
                $NpmCommand = "npm run preview"
                $ServerType = "preview server"
            }
            
            # Generate npm link command from dependencies in config
            $Dependencies = $mfe.Dependencies
            if ($BuildSharedLibs -and $Dependencies -and $Dependencies.Count -gt 0) {
                $LinkCommand = "npm link " + ($Dependencies -join " ")
            } elseif (-not $BuildSharedLibs -and $Dependencies -and $Dependencies.Count -gt 0) {
                $LinkCommand = "npm link $($Dependencies -join ' '); if (`$LASTEXITCODE -ne 0) { Write-Host 'Warning: Some shared libraries may not be available. Run with -BuildSharedLibs if needed.' -ForegroundColor Red }"
            } else {
                $LinkCommand = "Write-Host `"No dependencies to link`" -ForegroundColor Gray"
            }
            
            # Create terminal script with optional verbose output
            $VerboseCommands = if ($VerboseOutput) {
                @"
Write-Host "Verbose mode enabled" -ForegroundColor Gray
Write-Host "Project Path: $MfePath" -ForegroundColor Gray
Write-Host "Port: $MainPort" -ForegroundColor Gray
Write-Host "Command Type: $ServerType" -ForegroundColor Gray
Write-Host "Dependencies: $($Dependencies -join ', ')" -ForegroundColor Gray
Write-Host ""
"@
            } else { "" }
            
            $LinkVerbose = if ($VerboseOutput) {
                if ($BuildSharedLibs -and $Dependencies -and $Dependencies.Count -gt 0) {
                    "Write-Host `"Executing: npm link $($Dependencies -join ' ')`" -ForegroundColor Gray"
                } elseif (-not $BuildSharedLibs -and $Dependencies -and $Dependencies.Count -gt 0) {
                    "Write-Host `"Attempting to link shared libraries (may fail if not built)`" -ForegroundColor Gray; Write-Host `"Executing: npm link $($Dependencies -join ' ')`" -ForegroundColor Gray"
                } else {
                    "Write-Host `"No dependencies to link`" -ForegroundColor Gray"
                }
            } else { "" }
            
            $BuildVerbose = if ($VerboseOutput) {
                "Write-Host `"Executing: npm run build`" -ForegroundColor Gray"
            } else { "" }
            
            $StartVerbose = if ($VerboseOutput) {
                "Write-Host `"Executing: $NpmCommand`" -ForegroundColor Gray"
            } else { "" }
            
            $TerminalScript = @"
Write-Host "=== $($mfe.DisplayName) Development Server ===" -ForegroundColor Green
Set-Location `"$MfePath`"
$VerboseCommands

Write-Host "Linking shared libraries..." -ForegroundColor Yellow
$LinkVerbose
$LinkCommand
Write-Host "Building project..." -ForegroundColor Yellow
$BuildVerbose
npm run build
Write-Host "Starting $($mfe.DisplayName) $ServerType on port $MainPort..." -ForegroundColor Green
Write-Host "Server will be available at: http://localhost:$MainPort" -ForegroundColor Magenta
Write-Host "Press Ctrl+C to stop the server. Close window when done." -ForegroundColor Cyan
$StartVerbose
$NpmCommand

Write-Host "`n$($mfe.DisplayName) server stopped. You can close this window." -ForegroundColor Yellow
Read-Host "Press Enter to close"
"@
            
            # Save to temp file and start terminal
            $TempScript = [System.IO.Path]::GetTempFileName() + ".ps1"
            $TerminalScript | Out-File -FilePath $TempScript -Encoding UTF8
            Start-Process "powershell.exe" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $TempScript -WindowStyle Maximized
            
            $StartedServices += @{
                Name = $mfe.DisplayName
                Port = $MainPort
            }
            
            Start-Sleep -Seconds 2
        }
    }
    
    # Start mock service if selected
    if ($StartMockService) {
        Write-Host "`n=== Starting Mock Service ===" -ForegroundColor Magenta
        
        $MockPath = Join-Path $ProjectRoot $MOCK_SERVICE.Name
        
        if (Test-Path $MockPath) {
            Write-Host "Starting $($MOCK_SERVICE.DisplayName)..." -ForegroundColor Yellow
            
            # Create terminal script for mock service
            $VerboseCommands = if ($VerboseOutput) {
                @"
Write-Host "Verbose mode enabled" -ForegroundColor Gray
Write-Host "Mock Service Path: $MockPath" -ForegroundColor Gray
Write-Host "Port: $($MOCK_SERVICE.Port)" -ForegroundColor Gray
Write-Host "Command: $($MOCK_SERVICE.Command)" -ForegroundColor Gray
Write-Host ""
"@
            } else { "" }
            
            $StartVerbose = if ($VerboseOutput) {
                "Write-Host `"Executing: $($MOCK_SERVICE.Command)`" -ForegroundColor Gray"
            } else { "" }
            
            $TerminalScript = @"
`$Host.UI.RawUI.WindowTitle = "$($MOCK_SERVICE.DisplayName) - ECP Development"
Set-Location `"$MockPath`"
$VerboseCommands
Write-Host "Starting $($MOCK_SERVICE.DisplayName) on port $($MOCK_SERVICE.Port)..." -ForegroundColor Green
Write-Host "Server will be available at: http://localhost:$($MOCK_SERVICE.Port)" -ForegroundColor Magenta
Write-Host "Press Ctrl+C to stop the server. Close window when done." -ForegroundColor Cyan
$StartVerbose
$($MOCK_SERVICE.Command)

Write-Host "`n$($MOCK_SERVICE.DisplayName) server stopped. You can close this window." -ForegroundColor Yellow
Read-Host "Press Enter to close"
"@
            
            # Save to temp file and start terminal
            $TempScript = [System.IO.Path]::GetTempFileName() + ".ps1"
            $TerminalScript | Out-File -FilePath $TempScript -Encoding UTF8
            Start-Process "powershell.exe" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $TempScript -WindowStyle Maximized
            
            $StartedServices += @{
                Name = $MOCK_SERVICE.DisplayName
                Port = $MOCK_SERVICE.Port
            }
            
            Start-Sleep -Seconds 2
        } else {
            Write-Host "  Warning: Mock service path not found: $MockPath" -ForegroundColor Yellow
        }
    }
    
    # Display summary
    Write-Host "`n=== Startup Complete ===" -ForegroundColor Green
    Write-Host "ECP Development Environment is ready!" -ForegroundColor Green
    
    if ($StartedServices.Count -gt 0) {
        Write-Host "`nStarted Services:" -ForegroundColor Cyan
        foreach ($service in $StartedServices) {
            Write-Host "  - $($service.Name): http://localhost:$($service.Port)" -ForegroundColor White
        }
        
        Write-Host "`nAll microfrontends are starting in separate terminals." -ForegroundColor Yellow
        Write-Host "Wait for all builds to complete before testing the applications." -ForegroundColor Yellow
        
        if (-not $PreviewMode) {
            Write-Host "`nDevelopment Mode Features:" -ForegroundColor Cyan
            Write-Host "  - Hot reload enabled" -ForegroundColor White
            Write-Host "  - Source maps available" -ForegroundColor White
            Write-Host "  - Faster builds for development" -ForegroundColor White
        } else {
            Write-Host "`nPreview Mode Features:" -ForegroundColor Cyan
            Write-Host "  - Production-like builds" -ForegroundColor White
            Write-Host "  - Optimized and minified code" -ForegroundColor White
            Write-Host "  - Suitable for testing final builds" -ForegroundColor White
        }
        
        Write-Host "`n=== Troubleshooting Tips ===" -ForegroundColor Yellow
        Write-Host "1. Ensure npm install has been run in all project folders" -ForegroundColor White
        Write-Host "2. Check that Node.js version is 20.19+ or 22.12+" -ForegroundColor White
        Write-Host "3. Verify no other processes are using the required ports" -ForegroundColor White
        Write-Host "4. Run script again with -VerboseOutput flag for detailed output" -ForegroundColor White
        
        # Launch ECP Portal in browser if it's being started
        if ($SelectedMFEs -contains "ecp-portal") {
            $PortalPort = $MFE_DEFINITIONS["ecp-portal"].Port
            $PortalUrl = "http://localhost:$PortalPort"
            
            Write-Host "`n=== Launching Application ===" -ForegroundColor Magenta
            Write-Host "Opening ECP Portal in your default browser..." -ForegroundColor Yellow
            Write-Host "URL: $PortalUrl" -ForegroundColor White
            
            # Wait a few seconds for the portal to start
            Write-Host "Waiting 20 seconds for services to initialize..." -ForegroundColor Gray
            Start-Sleep -Seconds 20
            
            try {
                Start-Process $PortalUrl
                Write-Host "Browser launched successfully!" -ForegroundColor Green
                Write-Host "If the page doesn't load immediately, wait for the build process to complete." -ForegroundColor Yellow
            } catch {
                Write-Host "Failed to launch browser automatically. Please open manually:" -ForegroundColor Yellow
                Write-Host "  URL: $PortalUrl" -ForegroundColor White
            }
        } else {
            Write-Host "`nNote: ECP Portal is not selected, so no browser will be launched." -ForegroundColor Gray
            Write-Host "To access the portal manually, start ecp-portal and visit: http://localhost:7001" -ForegroundColor Gray
        }
    }
    
} catch {
    Write-Host "`n=== Error Occurred ===" -ForegroundColor Red
    Write-Host "Error: $_" -ForegroundColor Red
    Write-Host "Build process stopped. Please check the error and try again." -ForegroundColor Yellow
} finally {
    Set-Location $StartLocation
}