<#
 Download Manager DEV build checks on Windows, run as-is on the laptop (owner rule 2026-12-06: no hand tests). Prints PASS, FAIL or SKIP per
 check, exits 1 when any check failed.
   powershell -ExecutionPolicy Bypass -File scripts\windows\dm-checks.ps1 -Setup <new ...-setup.exe> [-PreviousSetup <older ...-setup.exe>]
 Checks: the new DEV setup installs silently over an older one (exit 0), the download list survives the update and the first start (a list written
 by the previous build is read in full, DM-018), the app starts and stays up, and it writes no .bad file. The Add dialog cases (DM-017, DM-019)
 and the window layout (DM-020) run in real Chrome: `npm --prefix shared run test:dialog` (SKIP here).
 The list is seeded in the DEV data folder %APPDATA%\com.ks.downloadmanager.dev; the existing downloads.json is saved first and put back at the end.
#>
param([Parameter(Mandatory)][string]$Setup, [string]$PreviousSetup, [string]$Work = (Join-Path $env:TEMP 'dm-checks'))
$ErrorActionPreference = 'Stop'
$failed = 0
function Check($name, [scriptblock]$body) {
    try { $ok = & $body; if ($ok -eq $true) { Write-Host "PASS  $name" } else { Write-Host "FAIL  $name  ($ok)"; $script:failed++ } }
    catch { Write-Host "FAIL  $name  ($($_.Exception.Message))"; $script:failed++ }
}
function Skip($name, $why) { Write-Host "SKIP  $name  ($why)" }
New-Item -ItemType Directory -Force $Work | Out-Null
$Setup = (Resolve-Path $Setup).Path
$data = Join-Path $env:APPDATA 'com.ks.downloadmanager.dev'
$list = Join-Path $data 'downloads.json'
function StopApp { $p = Join-Path $env:LOCALAPPDATA 'KS Download Manager DEV\ks-download-manager.exe'; Get-Process | Where-Object { $_.Path -eq $p } | Stop-Process -Force -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 800 }
function InstallSilently($file) { (Start-Process -FilePath $file -ArgumentList '/S' -Wait -PassThru).ExitCode }
function FindExe {
    # The DEV app installs to %LOCALAPPDATA%\KS Download Manager DEV\ks-download-manager.exe; a search is only the fallback.
    $known = Get-Item -LiteralPath (Join-Path $env:LOCALAPPDATA 'KS Download Manager DEV\ks-download-manager.exe') -ErrorAction SilentlyContinue
    if ($known) { return $known }
    @("$env:LOCALAPPDATA", "$env:ProgramFiles", "${env:ProgramFiles(x86)}") |
        ForEach-Object { Get-ChildItem -Path $_ -Filter '*.exe' -Recurse -ErrorAction SilentlyContinue | Where-Object { ($_.Name -like 'KS Download Manager DEV*.exe' -or $_.Name -eq 'ks-download-manager.exe') -and $_.Name -notlike '*uninstall*' } | Select-Object -First 1 } |
        Select-Object -First 1
}
$started = Get-Date

StopApp
New-Item -ItemType Directory -Force $data | Out-Null
$saved = $null
if (Test-Path $list) { $saved = Join-Path $Work 'downloads.json.saved'; Copy-Item $list $saved -Force }
try {
    if ($PreviousSetup) {
        Check 'the older DEV setup installs silently' { $c = InstallSilently (Resolve-Path $PreviousSetup).Path; if ($c -eq 0) { $true } else { "exit $c" } }
        StopApp
    }
    # A list as an earlier build wrote it: 5 finished downloads (the format has been version 1 since before DM-016).
    $rows = 1..5 | ForEach-Object { '{"id":' + $_ + ',"kind":"file","url":"https://example.com/' + $_ + '.zip","name":"' + $_ + '.zip","path":"C:/Temp/aiDevTest/' + $_ + '.zip","category":"other","status":"finished","size":10,"received":10,"resumable":true,"error":null,"addedAt":1790000000000}' }
    # Written WITH a UTF-8 byte-order mark on purpose (Windows tools add one; DM-027): the app must still read all 5.
    $json = '{"version":1,"next_id":6,"downloads":[' + ($rows -join ',') + '],"queues":[]}'
    [IO.File]::WriteAllBytes($list, [byte[]](0xEF,0xBB,0xBF) + [Text.Encoding]::UTF8.GetBytes($json))
    Get-ChildItem $data -Filter 'downloads.json.bad*' -ErrorAction SilentlyContinue | Remove-Item -Force

    Check 'the new DEV setup installs silently over the installed build (exit 0)' { $c = InstallSilently $Setup; if ($c -eq 0) { $true } else { "exit $c" } }
    Check 'the download list is still there after the update, untouched' { $t = Get-Content $list -Raw; if (($t | ConvertFrom-Json).downloads.Count -eq 5) { $true } else { 'list changed by the install' } }
    $exe = FindExe
    Check 'find the installed app' { if ($exe) { $true } else { 'no ks-download-manager.exe found under %LOCALAPPDATA%\KS Download Manager DEV' } }
    if ($exe) {
        Start-Process -FilePath $exe.FullName | Out-Null
        Start-Sleep -Seconds 12
        Check 'the app starts and is still running after 12 s' { if (Get-Process | Where-Object { $_.Path -eq $exe.FullName }) { $true } else { 'the process is gone' } }
        StopApp
        Check 'the first start read all 5 downloads (no list set aside, none lost)' {
            $bad = @(Get-ChildItem $data -Filter 'downloads.json.bad*' -ErrorAction SilentlyContinue).Count
            $n = (Get-Content $list -Raw | ConvertFrom-Json).downloads.Count
            if ($bad -eq 0 -and $n -eq 5) { $true } else { "bad files: $bad, downloads: $n" }
        }
        Check 'a copy of the list was kept (downloads.json.bak-<time>)' { if (@(Get-ChildItem $data -Filter 'downloads.json.bak-*' | Where-Object { $_.LastWriteTime -ge $started }).Count -ge 1) { $true } else { 'no .bak file written since this script started' } }
    }
    Skip 'DM-017 / DM-019 Add dialog cases, DM-020 layout' 'real-Chrome tests: npm --prefix shared run test:dialog'
}
finally {
    StopApp
    if ($saved) { Copy-Item $saved $list -Force } else { Remove-Item $list -Force -ErrorAction SilentlyContinue }
}
Write-Host "dm-checks: $failed failed"
exit $(if ($failed -gt 0) { 1 } else { 0 })
