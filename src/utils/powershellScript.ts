export const BATTERY_REPORT_COMMAND =
  'powercfg /batteryreport /output "$env:USERPROFILE\\Desktop\\battery-report.html"';

export const POWERSHELL_SCRIPT_CONTENT = `# LaptopCheck Read-Only Windows Hardware Diagnostic Script
# Uses built-in Windows CIM/WMI commands and powercfg. No software install, no network upload.

$ErrorActionPreference = 'SilentlyContinue'

$scanId = 'LC-' + (Get-Date -Format 'yyyyMMdd') + '-' + ([guid]::NewGuid().ToString('N').Substring(0, 6).ToUpper())
$scannedAt = (Get-Date).ToUniversalTime().ToString('o')

$cs = Get-CimInstance -ClassName Win32_ComputerSystem | Select-Object -First 1
$os = Get-CimInstance -ClassName Win32_OperatingSystem | Select-Object -First 1
$cpu = Get-CimInstance -ClassName Win32_Processor | Select-Object -First 1
$board = Get-CimInstance -ClassName Win32_BaseBoard | Select-Object -First 1
$bios = Get-CimInstance -ClassName Win32_BIOS | Select-Object -First 1
$ramModules = @(Get-CimInstance -ClassName Win32_PhysicalMemory)
$gpus = @(Get-CimInstance -ClassName Win32_VideoController)
$disks = @(Get-PhysicalDisk)

$memoryTypeMap = @{
  20 = 'DDR'
  21 = 'DDR2'
  24 = 'DDR3'
  26 = 'DDR4'
  34 = 'DDR5'
}

$totalRamBytes = ($ramModules | Measure-Object -Property Capacity -Sum).Sum
if (-not $totalRamBytes -and $cs.TotalPhysicalMemory) {
  $totalRamBytes = [double]$cs.TotalPhysicalMemory
}
$totalRamGb = if ($totalRamBytes) { [math]::Round([double]$totalRamBytes / 1GB, 1) } else { $null }
$freeRamGb = if ($os.FreePhysicalMemory) { [math]::Round([double]$os.FreePhysicalMemory / 1MB, 1) } else { $null }
$usedRamGb = if ($null -ne $totalRamGb -and $null -ne $freeRamGb) { [math]::Round($totalRamGb - $freeRamGb, 1) } else { $null }
$ramUsagePercent = if ($null -ne $totalRamGb -and $totalRamGb -gt 0 -and $null -ne $usedRamGb) {
  [math]::Round(($usedRamGb / $totalRamGb) * 100, 1)
} else {
  $null
}

$firstRam = $ramModules | Select-Object -First 1
$ramType = $null
if ($firstRam -and $firstRam.SMBIOSMemoryType -and $memoryTypeMap.ContainsKey([int]$firstRam.SMBIOSMemoryType)) {
  $ramType = $memoryTypeMap[[int]$firstRam.SMBIOSMemoryType]
}
$ramSpeed = if ($firstRam.ConfiguredClockSpeed) { [int]$firstRam.ConfiguredClockSpeed } elseif ($firstRam.Speed) { [int]$firstRam.Speed } else { $null }

$gpuList = @()
foreach ($g in $gpus) {
  $vramMb = if ($g.AdapterRAM -and [double]$g.AdapterRAM -gt 0) { [math]::Round([double]$g.AdapterRAM / 1MB, 0) } else { $null }
  $gpuList += [ordered]@{
    name = if ($g.Name) { [string]$g.Name } else { $null }
    manufacturer = if ($g.AdapterCompatibility) { [string]$g.AdapterCompatibility } else { $null }
    vramMb = $vramMb
  }
}

$storageList = @()
$diskIndex = 0
foreach ($d in $disks) {
  $diskIndex++
  $rel = $null
  try {
    $rel = Get-StorageReliabilityCounter -PhysicalDisk $d -ErrorAction SilentlyContinue
  } catch {
    $rel = $null
  }
  $capacityGb = if ($d.Size) { [math]::Round([double]$d.Size / 1GB, 0) } else { $null }
  $storageList += [ordered]@{
    id = "disk-$diskIndex"
    model = if ($d.FriendlyName) { [string]$d.FriendlyName } else { $null }
    driveType = if ($d.MediaType -and $d.MediaType -ne 'Unspecified') { [string]$d.MediaType } else { $null }
    capacityGb = $capacityGb
    healthStatus = if ($d.HealthStatus) { [string]$d.HealthStatus } else { $null }
    powerOnHours = if ($rel -and $null -ne $rel.PowerOnHours) { [int]$rel.PowerOnHours } else { $null }
    temperatureCelsius = if ($rel -and $null -ne $rel.Temperature -and [double]$rel.Temperature -gt 0) { [double]$rel.Temperature } else { $null }
  }
}

$designCap = $null
$fullCap = $null
$cycleCount = $null
$batteryHealth = $null
$batteryXmlPath = Join-Path $env:TEMP ("laptopcheck-battery-" + [guid]::NewGuid().ToString('N') + ".xml")

try {
  powercfg /batteryreport /xml /output $batteryXmlPath | Out-Null
  if (Test-Path $batteryXmlPath) {
    [xml]$batXml = Get-Content -Path $batteryXmlPath -Raw
    $batNode = $batXml.BatteryReport.Batteries.Battery | Select-Object -First 1
    if ($batNode) {
      if ($batNode.DesignCapacity) { $designCap = [int]$batNode.DesignCapacity }
      if ($batNode.FullChargeCapacity) { $fullCap = [int]$batNode.FullChargeCapacity }
      if ($batNode.CycleCount -and [int]$batNode.CycleCount -gt 0) { $cycleCount = [int]$batNode.CycleCount }
      if ($designCap -and $fullCap -and $designCap -gt 0) {
        $batteryHealth = [math]::Round(($fullCap / $designCap) * 100, 1)
      }
    }
  }
} catch {
} finally {
  if (Test-Path $batteryXmlPath) {
    Remove-Item -Path $batteryXmlPath -Force -ErrorAction SilentlyContinue
  }
}

$cpuUsage = if ($null -ne $cpu.LoadPercentage) { [double]$cpu.LoadPercentage } else { $null }

$report = [ordered]@{
  source = 'laptopcheck-powershell-v1'
  metadata = [ordered]@{
    scanId = $scanId
    scannedAtIso = $scannedAt
    scannerVersion = 'powershell-1.0'
    operatingSystem = if ($os.Caption) { [string]$os.Caption } else { $null }
    deviceManufacturer = if ($cs.Manufacturer) { [string]$cs.Manufacturer } else { $null }
    deviceModel = if ($cs.Model) { [string]$cs.Model } else { $null }
  }
  cpu = [ordered]@{
    processorName = if ($cpu.Name) { ([string]$cpu.Name).Trim() } else { $null }
    manufacturer = if ($cpu.Manufacturer) { [string]$cpu.Manufacturer } else { $null }
    cores = if ($cpu.NumberOfCores) { [int]$cpu.NumberOfCores } else { $null }
    threads = if ($cpu.NumberOfLogicalProcessors) { [int]$cpu.NumberOfLogicalProcessors } else { $null }
    clockSpeedMhz = if ($cpu.MaxClockSpeed) { [int]$cpu.MaxClockSpeed } else { $null }
  }
  ram = [ordered]@{
    totalCapacityGb = $totalRamGb
    memoryType = $ramType
    speedMhz = $ramSpeed
    usedMemoryGb = $usedRamGb
    availableMemoryGb = $freeRamGb
  }
  motherboard = [ordered]@{
    manufacturer = if ($board.Manufacturer) { [string]$board.Manufacturer } else { $null }
    model = if ($board.Product) { [string]$board.Product } else { $null }
    chipset = $null
    biosVersion = if ($bios.SMBIOSBIOSVersion) { [string]$bios.SMBIOSBIOSVersion } else { $null }
  }
  gpus = $gpuList
  storage = $storageList
  battery = [ordered]@{
    designCapacityMwh = $designCap
    fullChargeCapacityMwh = $fullCap
    healthPercentage = $batteryHealth
    cycleCount = $cycleCount
  }
  performance = [ordered]@{
    cpuUsagePercent = $cpuUsage
    ramUsagePercent = $ramUsagePercent
    cpuTemperatureCelsius = $null
    gpuTemperatureCelsius = $null
  }
}

$desktop = [Environment]::GetFolderPath('Desktop')
$outputPath = Join-Path $desktop "laptopcheck-report.json"
$report | ConvertTo-Json -Depth 6 | Set-Content -Path $outputPath -Encoding UTF8

Write-Host ""
Write-Host "LaptopCheck report saved successfully:" -ForegroundColor Green
Write-Host $outputPath
Write-Host "Upload this JSON file on the LaptopCheck Scan Report page."
`;

export function downloadPowerShellScript(): void {
  const blob = new Blob([POWERSHELL_SCRIPT_CONTENT], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'LaptopCheck-Scan.ps1';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
