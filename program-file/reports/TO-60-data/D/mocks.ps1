# TO-60 D: stand-ins for the Windows-only calls in Open Qalam.cmd's PowerShell line, so the line itself runs under
# PowerShell 7 on Linux. Functions take precedence over cmdlets of the same name. The case comes from $env:TO60_CASE
# (JSON): reg.HKLM / reg.HKCU (App Paths default value, null when the key is missing, an array for a binary value),
# files (paths that exist), startFails (paths whose start fails).
$case = $env:TO60_CASE | ConvertFrom-Json
$script:files = @($case.files)
$script:startFails = @($case.startFails)
$script:reads = [System.Collections.Generic.List[string]]::new()

# $env:APP is a Windows path here (C:\...), which Resolve-Path cannot resolve on Linux; the line only reads .Path.
function Resolve-Path {
  [CmdletBinding()]
  param([string]$LiteralPath)
  [pscustomobject]@{ Path = $LiteralPath }
}

function Get-ItemProperty {
  [CmdletBinding()]
  param([string]$LiteralPath)
  $hive = $LiteralPath.Split(':')[0]
  $script:reads.Add($hive)
  if ($LiteralPath -cne ($hive + ':\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe')) { throw "unexpected key $LiteralPath" }
  $v = $case.reg.$hive
  if ($null -eq $v) { throw "Cannot find path '$LiteralPath' because it does not exist." }
  [pscustomobject]@{ '(default)' = $v }
}

function Test-Path {
  [CmdletBinding()]
  param([string]$LiteralPath, [string]$PathType)
  # Windows PowerShell 5.1 refuses these characters in a path with an exception.
  if ($LiteralPath -match '[|<>"]') { throw 'Illegal characters in path.' }
  $script:files -ccontains $LiteralPath
}

function Start-Process {
  [CmdletBinding()]
  param([Parameter(Position = 0)][string]$FilePath, [Parameter(Position = 1)]$ArgumentList)
  $target = $FilePath
  if ($FilePath -eq 'msedge') {
    # Started by name, Windows looks the name up in App Paths (taken here as HKCU, then HKLM) and runs whatever exe the
    # value names, with no check of its name.
    $target = $null
    foreach ($h in 'HKCU', 'HKLM') {
      $v = $case.reg.$h
      if ($v -is [string]) { $v = $v.Trim().Trim([char]34); if ($script:files -ccontains $v) { $target = $v; break } }
    }
  }
  if (-not $target -or $script:startFails -ccontains $target) {
    $PSCmdlet.WriteError([System.Management.Automation.ErrorRecord]::new([Exception]::new("cannot start $FilePath"), 'StartFailed', 'NotSpecified', $FilePath))
    return
  }
  Write-Output "LAUNCH $target $ArgumentList (registry read: $($script:reads -join ', '))"
}
