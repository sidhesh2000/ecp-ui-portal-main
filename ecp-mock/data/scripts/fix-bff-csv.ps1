#!/usr/bin/env pwsh

param(
    [Parameter(Mandatory=$true)]
    [string]$InputFile,
    
    [Parameter(Mandatory=$false)]
    [string]$OutputFile
)

# Validate input file exists
if (-not (Test-Path $InputFile)) {
    Write-Error "Input file not found: $InputFile"
    exit 1
}

# Default output file name if not provided
if (-not $OutputFile) {
    $OutputFile = $InputFile -replace '\.orig\.csv$', '.csv'
    if ($OutputFile -eq $InputFile) {
        $OutputFile = $InputFile -replace '\.csv$', '.fixed.csv'
    }
}

Write-Host "Processing CSV file: $InputFile" -ForegroundColor Green
Write-Host "Output will be saved to: $OutputFile" -ForegroundColor Green

# Read the entire file content
$content = Get-Content -Path $InputFile -Raw -Encoding UTF8

Write-Host "Applying fixes..." -ForegroundColor Yellow

# 1. Convert {parameter} format to :parameter format for all path parameters
Write-Host "  - Converting {parameter} to :parameter format"
$replacements = @{
    '{server_id}' = ':server_id'
    '{image_id}' = ':image_id'
    '{keypair_name}' = ':keypair_name'
    '{name}' = ':name'
    '{group_id}' = ':group_id'
    '{server_group_id}' = ':server_group_id'
    '{volume_id}' = ':volume_id'
    '{snapshot_id}' = ':snapshot_id'
    '{container}' = ':container'
    '{group_snapshot_id}' = ':group_snapshot_id'
    '{cluster_id}' = ':cluster_id'
    '{template_id}' = ':template_id'
    '{network_id}' = ':network_id'
    '{subnet_id}' = ':subnet_id'
    '{port_id}' = ':port_id'
    '{router_id}' = ':router_id'
    '{sg_id}' = ':sg_id'
    '{lb_id}' = ':lb_id'
    '{pool_id}' = ':pool_id'
    '{listener_id}' = ':listener_id'
    '{policy_id}' = ':policy_id'
    '{stack_id}' = ':stack_id'
    '{stack_name}' = ':stack_name'
    '{resource_name}' = ':resource_name'
    '{type_name}' = ':type_name'
    '{version}' = ':version'
    '{share_id}' = ':share_id'
    '{rule_id}' = ':rule_id'
    '{share_network_id}' = ':share_network_id'
    '{security_service_id}' = ':security_service_id'
    '{share_group_id}' = ':share_group_id'
    '{share_group_type_id}' = ':share_group_type_id'
}

foreach ($find in $replacements.Keys) {
    $replace = $replacements[$find]
    $content = $content -replace [regex]::Escape($find), $replace
}

# 2. Fix specific endpoint issues
Write-Host "  - Fixing metadata endpoint format"
$content = $content -replace '/glance/:image_id/metadata:update', '/glance/:image_id/metadata'

Write-Host "  - Fixing bulk delete endpoints"
$content = $content -replace '/glance/images:bulk_delete', '/glance/images/delete'
$content = $content -replace '/clusters/clusters/bulk-delete', '/clusters/cluster/delete'
$content = $content -replace '/shares/networks/share_networks/delete', '/shares/networks/share_network/delete'

Write-Host "  - Fixing duplicate /shares/ paths"
$content = $content -replace '/shares/shares/:share_id/metadata', '/shares/:share_id/metadata'

Write-Host "  - Fixing server group path"
$content = $content -replace '/server_groups/:group_id', '/server_group/:group_id'

# 3. Fix HTTP method changes
Write-Host "  - Fixing HTTP method for download endpoint"
$content = $content -replace 'Storage,POST,/cinder/containers/:container/objects/:name/download,Download File', 'Storage,GET,/cinder/containers/:container/objects/:name/download,Download File'

Write-Host "  - Fixing HTTP method for show certificate endpoint"
$content = $content -replace 'Cluster,POST,/clusters/:cluster_id/show_certificate,Show Certificate', 'Cluster,GET,/clusters/:cluster_id/show_certificate,Show Certificate'

Write-Host "  - Fixing HTTP method for flavors impact endpoint"
$content = $content -replace 'Compute,GET,/flavors/impact,Flavor Impact \(Quota\)', 'Compute,POST,/flavors/impact,Flavor Impact (Quota)'



# 4. Fix description text issues
Write-Host "  - Fixing metadata description"
$content = $content -replace '"Add, Update, Remove Metadata"', '"Update, Add, Update, Remove Metadata"'

# 5. Fix the problematic line break in share group snapshot endpoint
Write-Host "  - Fixing line breaks in CSV fields"
$content = $content -replace '"/shares/group_snapshots/share_group_snapshots/\r?\n\{snapshot_id\}"', '"/shares/group_snapshots/share_group_snapshots/:snapshot_id"'

# Alternative pattern for the line break issue
$content = $content -replace 'GET,"/shares/group_snapshots/share_group_snapshots/\r?\n:snapshot_id"', 'GET,"/shares/group_snapshots/share_group_snapshots/:snapshot_id"'

# More comprehensive fix for any remaining line breaks in quoted fields
$content = $content -replace '"/shares/group_snapshots/share_group_snapshots/\s*\r?\n\s*:snapshot_id"', '"/shares/group_snapshots/share_group_snapshots/:snapshot_id"'

# Fix the actual problematic line break pattern from original file
$content = $content -replace 'GET,"/shares/group_snapshots/share_group_snapshots/\r?\n\{snapshot_id\}"', 'GET,"/shares/group_snapshots/share_group_snapshots/:snapshot_id"'

# 6. Ensure consistent line endings
Write-Host "  - Normalizing line endings"
$content = $content -replace '\r\n', "`n" -replace '\r', "`n"

# 7. Check for missing revert endpoint
Write-Host "  - Checking for missing revert endpoint"
if ($content -notmatch 'POST,/shares/:share_id/revert') {
    Write-Host "    + Adding missing revert endpoint" -ForegroundColor Yellow
    
    # Find the last Share module line and add revert endpoint after it
    $lines = $content -split "`n"
    $lastShareIndex = -1
    
    for ($i = 0; $i -lt $lines.Length; $i++) {
        if ($lines[$i] -match "^Share,") {
            $lastShareIndex = $i
        }
    }
    
    if ($lastShareIndex -ge 0) {
        $revertLine = "Share,POST,/shares/:share_id/revert,Revert Share To Snapshot,Completed,"
        $newLines = $lines[0..$lastShareIndex] + $revertLine + $lines[($lastShareIndex + 1)..($lines.Length - 1)]
        $content = $newLines -join "`n"
    }
} else {
    Write-Host "    * Revert endpoint already exists" -ForegroundColor Green
}

# Write the fixed content to output file
Write-Host "Writing fixed content to: $OutputFile" -ForegroundColor Green
Set-Content -Path $OutputFile -Value $content -Encoding UTF8 -NoNewline

# Add final newline
Add-Content -Path $OutputFile -Value "" -Encoding UTF8

Write-Host "CSV file successfully fixed!" -ForegroundColor Green