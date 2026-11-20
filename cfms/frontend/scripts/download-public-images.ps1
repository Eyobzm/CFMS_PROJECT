# Category-matched machinery & service photos (Wikimedia Commons + fallbacks).
# Run: powershell -File scripts/download-public-images.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$machinery = Join-Path $root 'public\machinery'
$services = Join-Path $root 'public\services'
New-Item -ItemType Directory -Force -Path $machinery, $services | Out-Null

$ua = @{ 'User-Agent' = 'AME-Machinery-CFMS/1.0 (educational; +https://localhost)' }

# Wikimedia thumbnails — each URL is a distinct real machine type
$machineryMap = [ordered]@{
  'excavator.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Caterpillar_345C_L_Excavator.jpg/1280px-Caterpillar_345C_L_Excavator.jpg'
    'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'backhoe.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/John_Deere_backhoe_loader%2C_Texas.jpg/1280px-John_Deere_backhoe_loader%2C_Texas.jpg'
    'https://images.pexels.com/photos/1145434/pexels-photo-1145434.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'bulldozer.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Terex_dozer.jpg/1280px-Terex_dozer.jpg'
    'https://images.pexels.com/photos/2599238/pexels-photo-2599238.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'loader.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Komatsu_WA380-5.jpg/1280px-Komatsu_WA380-5.jpg'
    'https://images.pexels.com/photos/1420017/pexels-photo-1420017.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'truck.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Caterpillar_777F_dump_truck_%28cropped%29.jpg/1280px-Caterpillar_777F_dump_truck_%28cropped%29.jpg'
    'https://images.pexels.com/photos/1075921/pexels-photo-1075921.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'crane.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Tower_crane_in_Berlin.jpg/1280px-Tower_crane_in_Berlin.jpg'
    'https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'grader.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Motorgrader.jpg/1280px-Motorgrader.jpg'
    'https://images.pexels.com/photos/1436741/pexels-photo-1436741.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'forklift.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Forklift_truck_with_pallet.jpg/1280px-Forklift_truck_with_pallet.jpg'
    'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
}

$servicesMap = [ordered]@{
  'rental.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Caterpillar_345C_L_Excavator.jpg/1280px-Caterpillar_345C_L_Excavator.jpg'
    'https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'sales.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Komatsu_WA380-5.jpg/1280px-Komatsu_WA380-5.jpg'
    'https://images.pexels.com/photos/2461253/pexels-photo-2461253.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
  'maintenance.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Auto_mechanic.jpg/1280px-Auto_mechanic.jpg'
    'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=960&q=80&fit=crop'
  )
  'support.jpg' = @(
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Construction_workers_%28Unsplash%29.jpg/1280px-Construction_workers_%28Unsplash%29.jpg'
    'https://images.pexels.com/photos/3184293/pexels-photo-3184293.jpeg?auto=compress&cs=tinysrgb&w=960&h=720&fit=crop'
  )
}

function Download-First($urls, $out) {
  foreach ($url in $urls) {
    try {
      Start-Sleep -Milliseconds 400
      Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing -TimeoutSec 60 -Headers $ua
      if ((Get-Item $out).Length -ge 8000) {
        Write-Host "OK $(Split-Path $out -Leaf) ($((Get-Item $out).Length) bytes)"
        return
      }
    } catch {
      Write-Host "retry $(Split-Path $out -Leaf): $($_.Exception.Message)"
    }
  }
  throw "All sources failed for $out"
}

foreach ($entry in $machineryMap.GetEnumerator()) {
  Download-First $entry.Value (Join-Path $machinery $entry.Key)
}
foreach ($entry in $servicesMap.GetEnumerator()) {
  Download-First $entry.Value (Join-Path $services $entry.Key)
}

Write-Host ''
Write-Host 'Hashes (must all differ):'
Get-FileHash (Join-Path $machinery '*.jpg') -Algorithm MD5 | ForEach-Object {
  Write-Host "$((Split-Path $_.Path -Leaf)): $($_.Hash.Substring(0,8))..."
}
