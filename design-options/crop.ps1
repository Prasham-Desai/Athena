# Trims the empty board background below the last row of content.
param([Parameter(Mandatory = $true)][string]$File, [int]$Pad = 44)
Add-Type -AssemblyName System.Drawing
$path = (Resolve-Path $File).Path
$src = [System.Drawing.Bitmap]::FromFile($path)
$bg = $src.GetPixel(4, 4)
$bottom = $src.Height - 1
for ($y = $src.Height - 1; $y -ge 0; $y -= 2) {
  $found = $false
  for ($x = 8; $x -lt $src.Width; $x += 12) {
    $p = $src.GetPixel($x, $y)
    if ([math]::Abs($p.R - $bg.R) + [math]::Abs($p.G - $bg.G) + [math]::Abs($p.B - $bg.B) -gt 18) { $found = $true; break }
  }
  if ($found) { $bottom = $y; break }
}
$h = [math]::Min($src.Height, $bottom + $Pad)
$rect = New-Object System.Drawing.Rectangle 0, 0, $src.Width, $h
$dst = $src.Clone($rect, $src.PixelFormat)
$src.Dispose()
$dst.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
$dst.Dispose()
"{0}  cropped to {1}px tall" -f (Split-Path $path -Leaf), $h
