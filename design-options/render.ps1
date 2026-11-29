# Renders a design-option page to a PNG with headless Chrome.
# Usage: .\render.ps1 -Page b-rose.html -Out renders\b-desktop.png -Width 1440 -Height 2400 [-Query "?shot"]
param(
  [Parameter(Mandatory = $true)][string]$Page,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$Width = 1440,
  [int]$Height = 2200,
  [string]$Query = "?shot"
)

$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$profile = Join-Path $env:TEMP "athena-shot-profile"
$outPath = Join-Path $dir $Out
New-Item -ItemType Directory -Force (Split-Path -Parent $outPath) | Out-Null

$fileUrl = "file:///" + (($dir -replace '\\', '/') -replace ' ', '%20') + "/" + $Page + $Query

$chromeArgs = @(
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--allow-file-access-from-files",
  "--user-data-dir=`"$profile`"",
  "--window-size=$Width,$Height",
  "--virtual-time-budget=12000",
  "--screenshot=`"$outPath`"",
  "`"$fileUrl`""
)
Start-Process -FilePath $chrome -ArgumentList $chromeArgs -Wait -NoNewWindow -RedirectStandardError (Join-Path $env:TEMP "athena-shot-err.txt")
if (Test-Path $outPath) { "{0}  {1:N0} bytes" -f $Out, (Get-Item $outPath).Length } else { "FAILED: $Out" }
