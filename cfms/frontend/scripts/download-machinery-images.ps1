# Downloads brand-matched machinery catalog photos into public/machinery/
# Run from cfms/frontend:  powershell -File scripts/download-machinery-images.ps1

$ErrorActionPreference = 'Stop'
$ua = @{ 'User-Agent' = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
$dir = Join-Path (Split-Path $PSScriptRoot -Parent) 'public\machinery'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

$images = [ordered]@{
  'grader-volvo.jpg'          = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200&h=900&fit=crop&q=85'
  'loader-komatsu.jpg'        = 'https://images.unsplash.com/photo-1534303908149-f746b6542000?w=1200&h=900&fit=crop&q=85'
  'truck-dsa100.jpg'          = 'https://images.unsplash.com/photo-1566576911223-82f7b608a131?w=1200&h=900&fit=crop&q=85'
  'truck-isuzu-fvz.jpg'       = 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=1200&h=900&fit=crop&q=85'
  'truck-mercedes.jpg'        = 'https://images.pexels.com/photos/3802508/pexels-photo-3802508.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
  'bulldozer-caterpillar.jpg' = 'https://images.pexels.com/photos/2599238/pexels-photo-2599238.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
  'backhoe-jcb.jpg'           = 'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
  'crane-liebherr.jpg'        = 'https://images.pexels.com/photos/159375/construction-site-build-construction-work-159375.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
  'forklift-toyota.jpg'       = 'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
  'excavator-caterpillar.jpg' = 'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
  'excavator-hitachi.jpg'     = 'https://images.pexels.com/photos/2565403/pexels-photo-2565403.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&fit=crop'
}

foreach ($entry in $images.GetEnumerator()) {
  $out = Join-Path $dir $entry.Key
  Write-Host "Downloading $($entry.Key)..."
  try {
    Invoke-WebRequest -Uri $entry.Value -OutFile $out -Headers $ua -UseBasicParsing -TimeoutSec 60
  } catch {
    Write-Warning "Failed $($entry.Key): $_"
  }
}

Write-Host 'Brand machinery images saved to public/machinery/'
