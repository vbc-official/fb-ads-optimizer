<#
.SYNOPSIS
PowerShell wrapper for FB Ads Optimizer scripts.
#>
[CmdletBinding()]
param(
    [ValidateSet('Plan', 'Optimize', 'Capi', 'SyncDryRun')]
    [string]$Mode = 'Plan',
    [string]$InputPath = ''
)

$ErrorActionPreference = 'Stop'
$ScriptsDir = $PSScriptRoot

switch ($Mode) {
    'Plan' {
        if (-not $InputPath) { throw "Provide -InputPath to campaign-spec.json." }
        $scriptPath = Join-Path $ScriptsDir 'build-campaign-plan.cjs'
        node $scriptPath $InputPath
    }
    'Optimize' {
        if (-not $InputPath) { throw "Provide -InputPath to ads-insights.csv." }
        $scriptPath = Join-Path $ScriptsDir 'analyze-and-optimize.cjs'
        node $scriptPath $InputPath
    }
    'Capi' {
        if (-not $InputPath) { throw "Provide -InputPath to event JSON." }
        $scriptPath = Join-Path $ScriptsDir 'capi-payload-helper.cjs'
        node $scriptPath $InputPath
    }
    'SyncDryRun' {
        $scriptPath = Join-Path $ScriptsDir 'meta-api-sync.cjs'
        node $scriptPath --dry-run
    }
}
