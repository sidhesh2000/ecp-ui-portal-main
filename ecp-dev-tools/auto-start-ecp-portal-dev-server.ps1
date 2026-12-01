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

# Set the project root
$ProjectRoot = Split-Path -Parent $PSScriptRoot

if ($WhatIf) {
    Write-Host "WhatIf mode: Would execute startup sequence" -ForegroundColor Yellow
    exit 0
}

# Interactive mode prompts
if ($Interactive -and -not $PSBoundParameters.ContainsKey('InstallDeps')) {
    Write-Host "`n=== ECP Portal Development Environment Setup ===" -ForegroundColor Green
    Write-Host "This script will build shared libraries and start all microfrontends automatically.`n" -ForegroundColor Cyan
    
    Write-Host "`nDependencies Installation" -ForegroundColor Yellow
    Write-Host "This will run 'npm install' in all shared libraries and microfrontends."
    $response = Read-Host "Do you want to install/update dependencies first? (y/n)"
    $InstallDeps = $response -match "^[Yy]"
    
    Write-Host "`nMock Service Selection" -ForegroundColor Yellow
    $response = Read-Host "Do you want to start ECP Mock Service? (y/n)"
    $StartMockService = $response -match "^[Yy]"
    
    # Set verbose output to always be enabled and other defaults
    $VerboseOutput = $true
    $BuildSharedLibs = $true
    $StartAllMFEs = $true
    $SelectMFEsIndividually = $false
    
    Write-Host "`nVerbose output enabled (shows detailed command execution)" -ForegroundColor Green
 } else {
    # Non-interactive mode - use defaults
    $BuildSharedLibs = $true
    $VerboseOutput = $true
    $StartAllMFEs = $true
    $StartMockService = $false  # Default to false in non-interactive mode
    $SelectMFEsIndividually = $false
    
    Write-Host "`nSelected Options:" -ForegroundColor Yellow
    Write-Host "  Install Dependencies: $(if ($InstallDeps) { 'Yes' } else { 'No' })" -ForegroundColor White
    Write-Host "  Build Shared Libraries: Yes (automatic)" -ForegroundColor White
    Write-Host "  Verbose Output: Yes (always enabled)" -ForegroundColor White
    Write-Host "  Start All MFEs: Yes (automatic)" -ForegroundColor White
    Write-Host "  Start Mock Service: $(if ($StartMockService) { 'Yes' } else { 'No' })" -ForegroundColor White
}

# Load centralized configuration
$ConfigScript = Join-Path $PSScriptRoot "ecp-auto-start-dev-config.ps1"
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
    
    # Always start all MFEs - no individual selection needed
    $SelectedMFEs = $MFE_DEFINITIONS.Keys
    
    Write-Host "`nAll MFEs will be started: $($SelectedMFEs | ForEach-Object { $MFE_DEFINITIONS[$_].DisplayName } | Sort-Object)" -ForegroundColor Green
    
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
    
    # Build shared libraries (always executed)
    Write-Host "`n=== Building Shared Libraries ===" -ForegroundColor Magenta
    
    foreach ($lib in $SHARED_LIBRARIES) {
        $LibPath = Join-Path $ProjectRoot $lib.Name
        
        if (Test-Path $LibPath) {
            # Ask for confirmation before starting each library build
            Write-Host "`nReady to build $($lib.DisplayName)" -ForegroundColor Yellow
            if ($lib.Name.ToLower() -eq "ecp-utils-lib") {
                Write-Host "[TIME] Build time: ~30 seconds" -ForegroundColor Cyan
            } elseif ($lib.Name.ToLower() -eq "ecp-design-system") {
                Write-Host "[TIME] Build time: 1-2 minutes" -ForegroundColor Cyan
            }
            $response = Read-Host "Start $($lib.DisplayName) build? (opens terminal, runs npm init-app) (y/n)"
            if ($response -notmatch "^[Yy]") {
                Write-Host "Skipping $($lib.DisplayName) build" -ForegroundColor Yellow
                continue
            }
            
            Write-Host "Building $($lib.DisplayName)..." -ForegroundColor Yellow
            
            # Create terminal script for this library
            $VerboseCommands = if ($VerboseOutput) {
                @"
Write-Host "Verbose mode enabled" -ForegroundColor Gray
Write-Host "Library Path: $LibPath" -ForegroundColor Gray
Write-Host "Command: npm run init-app" -ForegroundColor Gray
Write-Host ""
"@
            } else { "" }

            $StartVerbose = if ($VerboseOutput) {
                "Write-Host `"Executing: npm run init-app`" -ForegroundColor Gray"
            } else { "" }
            
            $TerminalScript = @"
Write-Host "=== $($lib.DisplayName) Build Process ===" -ForegroundColor Green
Set-Location `"$LibPath`"
$VerboseCommands

Write-Host "Starting $($lib.DisplayName) build..." -ForegroundColor Yellow
$StartVerbose
npm run init-app

Write-Host "`n$($lib.DisplayName) build completed!" -ForegroundColor Green
Write-Host "You can close this window or keep it open to monitor." -ForegroundColor Cyan
Read-Host "Press Enter to close"
"@
            
            # Save to temp file and start terminal
            $TempScript = [System.IO.Path]::GetTempFileName() + ".ps1"
            $TerminalScript | Out-File -FilePath $TempScript -Encoding UTF8
            Start-Process "powershell.exe" -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", $TempScript -WindowStyle Maximized
            
            Write-Host "  Started $($lib.DisplayName) build in new terminal window" -ForegroundColor Green
            
            # Wait for user confirmation before proceeding to next library
            if ($SHARED_LIBRARIES.IndexOf($lib) -lt ($SHARED_LIBRARIES.Count - 1)) {
                Write-Host "`nWaiting for user confirmation..." -ForegroundColor Yellow
                Read-Host "Press Enter when $($lib.DisplayName) build is completed to continue with next library"
            } else {
                Write-Host "`nLast library started. Wait for it to complete before proceeding..." -ForegroundColor Yellow
                Read-Host "Press Enter when $($lib.DisplayName) build is completed to continue with MFE startup"
            }
            
        } else {
            Write-Host "  Warning: Library path not found: $LibPath" -ForegroundColor Yellow
        }
    }
    
    # Start microfrontends
    Write-Host "`n=== Starting Microfrontends ===" -ForegroundColor Magenta
    Write-Host "[DONE] Shared libraries completed. [START] Next: 5 MFEs parallely in separate terminal (~30-60s)" -ForegroundColor Cyan
    $response = Read-Host "Start all MFEs in separate terminals? (y/n)"
    if ($response -notmatch "^[Yy]") {
        Write-Host "`nSelect which MFEs to start:" -ForegroundColor Yellow
        Write-Host "Available MFEs:" -ForegroundColor Cyan
        
        # Display available MFEs with numbers
        $MfeOptions = @()
        $index = 1
        foreach ($mfeName in $SelectedMFEs) {
            $mfe = $MFE_DEFINITIONS[$mfeName]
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
            Write-Host "  $index. $($mfe.DisplayName) (port $MainPort)" -ForegroundColor White
            $MfeOptions += @{
                Index = $index
                Name = $mfeName
                DisplayName = $mfe.DisplayName
                Port = $MainPort
            }
            $index++
        }
        
        Write-Host "`nEnter the numbers of MFEs to start (comma-separated, e.g., '1,3,5' or 'all' for all, 'none' to cancel):" -ForegroundColor Yellow
        $selectionResponse = Read-Host "Selection"
        
        if ($selectionResponse.ToLower() -eq "none" -or $selectionResponse.Trim() -eq "") {
            Write-Host "Cancelled. No MFEs will be started." -ForegroundColor Yellow
            exit 0
        } elseif ($selectionResponse.ToLower() -eq "all") {
            Write-Host "Starting all MFEs..." -ForegroundColor Green
            # Keep original $SelectedMFEs
        } else {
            # Parse user selection
            $selectedNumbers = $selectionResponse.Split(',') | ForEach-Object { $_.Trim() } | Where-Object { $_ -match '^\d+$' } | ForEach-Object { [int]$_ }
            $NewSelectedMFEs = @()
            
            foreach ($num in $selectedNumbers) {
                $selectedMfe = $MfeOptions | Where-Object { $_.Index -eq $num }
                if ($selectedMfe) {
                    $NewSelectedMFEs += $selectedMfe.Name
                    Write-Host "  Selected: $($selectedMfe.DisplayName)" -ForegroundColor Green
                } else {
                    Write-Host "  Warning: Invalid selection '$num' ignored" -ForegroundColor Yellow
                }
            }
            
            if ($NewSelectedMFEs.Count -eq 0) {
                Write-Host "No valid MFEs selected. Cancelled." -ForegroundColor Yellow
                exit 0
            }
            
            $SelectedMFEs = $NewSelectedMFEs
            Write-Host "`nStarting selected MFEs: $($SelectedMFEs | ForEach-Object { $MFE_DEFINITIONS[$_].DisplayName } | Sort-Object)" -ForegroundColor Green
        }
    }
    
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
            
            # All MFEs now use npm run init-app command
            $NpmCommand = "npm run init-app"
            $ServerType = "development server"
            
            # Create terminal script with optional verbose output
            $VerboseCommands = if ($VerboseOutput) {
                @"
Write-Host "Verbose mode enabled" -ForegroundColor Gray
Write-Host "Project Path: $MfePath" -ForegroundColor Gray
Write-Host "Port: $MainPort" -ForegroundColor Gray
Write-Host "Command: $NpmCommand" -ForegroundColor Gray
Write-Host ""
"@
            } else { "" }
            
            $StartVerbose = if ($VerboseOutput) {
                "Write-Host `"Executing: $NpmCommand`" -ForegroundColor Gray"
            } else { "" }
            
            $TerminalScript = @"
Write-Host "=== $($mfe.DisplayName) Development Server ===" -ForegroundColor Green
Set-Location `"$MfePath`"
$VerboseCommands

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
        
        Write-Host "`nSimplified Workflow Features:" -ForegroundColor Cyan
        Write-Host "  - Single command 'npm run init-app' for all projects" -ForegroundColor White
        Write-Host "  - Sequential shared library building with user confirmation" -ForegroundColor White
        Write-Host "  - Automated dependency management and linking" -ForegroundColor White
        Write-Host "  - Hot reload and development features included" -ForegroundColor White
        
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