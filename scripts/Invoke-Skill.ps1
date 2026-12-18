<#
.SYNOPSIS
PowerShell runner for standalone skill repository mob-ci-cd-fastlane-signing.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/mob-ci-cd-fastlane-signing'
)

$ErrorActionPreference = 'Stop'
$SkillId = '097'
$SkillSlug = 'mob-ci-cd-fastlane-signing'
$RepoUrl = 'https://github.com/vbc-official/mob-ci-cd-fastlane-signing.git'

$RequiredInputs = @(
    @{ Field = 'CI Provider'; Detail = 'GitHub Actions, Bitrise, CircleCI, or Codemagic.' },
    @{ Field = 'Signing Strategy'; Detail = 'Fastlane Match (git/S3/GCS) + App Store Connect API Key (.p8), Android upload keystore.' },
    @{ Field = 'Release Tracks'; Detail = 'Internal/Staging (Firebase App Distribution/TestFlight) vs Production tracks.' },
    @{ Field = 'Build Flavors'; Detail = 'Dev, Staging, and Production bundle IDs/applicationIds.' }
)
$Checklist = @(
    'Deterministic CI workflow files (GitHub Actions / Bitrise) with pinned toolchains.',
    'Fastfile with test, staging, and production lanes + Match readonly setup.',
    'Encrypted secret inventory for iOS ASC API key and Android upload keystore.',
    'Successful automated upload to TestFlight and Google Play Internal Testing.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Automating iOS/Android Builds, Code Signing, and Fastlane Releases'
            Category = 'Mobile, Desktop & Extensions'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
