# Screenshots a URL to a PNG with headless Chrome (used to review pages and illustrations).
# Usage: powershell -File scratch\shot.ps1 -Url http://localhost:3000/art-preview/a -Out C:\path\art-a.png [-Width 1300] [-Height 2400]
param(
  [Parameter(Mandatory = $true)][string]$Url,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$Width = 1300,
  [int]$Height = 2400,
  # Reuse one browser profile across shots (keeps the local sign-in flag).
  [string]$Session = ""
)

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$name = [IO.Path]::GetFileNameWithoutExtension($Out)
$profile = Join-Path $env:TEMP ("athena-shot-" + $(if ($Session) { $Session } else { $name }))
New-Item -ItemType Directory -Force (Split-Path -Parent $Out) | Out-Null
if (Test-Path $Out) { Remove-Item $Out -Force }

$chromeArgs = @(
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--user-data-dir=`"$profile`"",
  "--window-size=$Width,$Height",
  "--virtual-time-budget=15000",
  "--screenshot=`"$Out`"",
  "`"$Url`""
)
Start-Process -FilePath $chrome -ArgumentList $chromeArgs -Wait -NoNewWindow -RedirectStandardError (Join-Path $env:TEMP ("athena-shot-err-" + $name + ".txt"))
if (Test-Path $Out) { "{0}  {1:N0} bytes" -f $Out, (Get-Item $Out).Length } else { "FAILED: $Out" }
