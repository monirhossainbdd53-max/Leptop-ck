import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Info, Upload } from 'lucide-react';
import { BATTERY_REPORT_COMMAND } from '../utils/powershellScript';

const WINDOWS_SETTINGS_LINKS = [
  {
    label: 'System About',
    href: 'ms-settings:about',
    detail: 'CPU model, installed RAM, system type, Windows edition',
  },
  {
    label: 'Power & Battery',
    href: 'ms-settings:batterysaver',
    detail: 'Battery usage and basic power settings',
  },
  {
    label: 'Display',
    href: 'ms-settings:display',
    detail: 'Screen resolution, scale, and refresh rate',
  },
  {
    label: 'Storage',
    href: 'ms-settings:storagesense',
    detail: 'Drive usage and connected storage volumes',
  },
];

const ONE_LINE_POWERSHELL_VIEW =
  'powershell -NoProfile -Command "$c=Get-CimInstance Win32_Processor;$r=Get-CimInstance Win32_ComputerSystem;$b=Get-CimInstance Win32_BaseBoard;$bi=Get-CimInstance Win32_BIOS;$g=Get-CimInstance Win32_VideoController;$d=Get-PhysicalDisk;$x=Join-Path $env:TEMP \'lc_b.xml\';powercfg /batteryreport /xml /output $x|Out-Null;$bat=if(Test-Path $x){([xml](Get-Content $x -Raw)).BatteryReport.Batteries.Battery|Select -First 1};Remove-Item $x -EA 0;Write-Host \'--- CPU ---\';$c|Select Name,NumberOfCores,NumberOfLogicalProcessors,MaxClockSpeed|FL;Write-Host \'--- RAM ---\';[PSCustomObject]@{TotalGB=[math]::Round($r.TotalPhysicalMemory/1GB,1)}|FL;Write-Host \'--- Motherboard & BIOS ---\';[PSCustomObject]@{Manufacturer=$b.Manufacturer;Model=$b.Product;BIOS=$bi.SMBIOSBIOSVersion}|FL;Write-Host \'--- GPU ---\';$g|Select Name,@{N=\'VRAM_MB\';E={[math]::Round($_.AdapterRAM/1MB,0)}}|FL;Write-Host \'--- Storage ---\';$d|Select FriendlyName,MediaType,@{N=\'SizeGB\';E={[math]::Round($_.Size/1GB,0)}},HealthStatus|FT -Auto;if($bat){Write-Host \'--- Battery ---\';[PSCustomObject]@{Design_mWh=$bat.DesignCapacity;Full_mWh=$bat.FullChargeCapacity;HealthPct=if([int]$bat.DesignCapacity -gt 0){[math]::Round(([double]$bat.FullChargeCapacity/[double]$bat.DesignCapacity)*100,1)}else{\'N/A\'};Cycles=$bat.CycleCount}|FL}"';

interface ComponentGuide {
  id: string;
  title: string;
  shortcut: string;
  command: string;
  whatToCheck: string;
}

const COMPONENT_GUIDES: ComponentGuide[] = [
  {
    id: 'cpu-ram',
    title: 'CPU & RAM',
    shortcut: 'Ctrl + Shift + Esc',
    command: 'taskmgr',
    whatToCheck:
      'Open the Performance tab to inspect real-time CPU model, cores, threads, base/current clock speed, total RAM, memory speed (MHz), and slots used.',
  },
  {
    id: 'motherboard',
    title: 'Motherboard & BIOS',
    shortcut: 'Win + R',
    command: 'msinfo32',
    whatToCheck:
      'Under System Summary, verify BaseBoard Manufacturer, BaseBoard Product (model), BIOS Version/Date, and System Model.',
  },
  {
    id: 'gpu',
    title: 'GPU & VRAM',
    shortcut: 'Win + R',
    command: 'dxdiag',
    whatToCheck:
      'Check the Display tab (and Render tab if dual GPU is installed) for exact graphics chip Name, Manufacturer, and Display Memory (VRAM).',
  },
  {
    id: 'storage',
    title: 'Storage (SSD / HDD) Health',
    shortcut: 'Win + X → Terminal',
    command:
      'Get-PhysicalDisk | Select-Object FriendlyName, MediaType, @{N="SizeGB";E={[math]::Round($_.Size/1GB,0)}}, HealthStatus',
    whatToCheck:
      'Confirm MediaType shows SSD (not HDD if advertised as SSD), capacity matches the listing, and HealthStatus reports Healthy.',
  },
  {
    id: 'battery',
    title: 'Battery Health & Cycle Count',
    shortcut: 'Win + X → Terminal',
    command: BATTERY_REPORT_COMMAND,
    whatToCheck:
      'Compare Full Charge Capacity against Design Capacity and check Cycle Count. You can upload the generated battery-report.html on the Scan Report page.',
  },
];

export function WindowsGuidePage() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      setCopyError('Clipboard access was blocked. Select and copy the command manually.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border-b border-slate-200 pb-6 dark:border-white/10">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Windows Hardware Guide
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Inspect the genuine CPU, RAM, motherboard, BIOS, GPU, storage health, and battery capacity directly using built-in Windows tools—no EXE download required.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-orange-500/30 bg-orange-500/5 px-5 py-3.5 text-sm text-slate-800 dark:bg-orange-500/10 dark:text-slate-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-500 dark:text-orange-400" aria-hidden="true" />
        <p className="leading-relaxed">
          For security, browsers cannot launch programs like <span className="font-mono">taskmgr</span>, <span className="font-mono">msinfo32</span>, or <span className="font-mono">dxdiag</span> automatically. Use the Windows Settings shortcuts below where supported, or press the keyboard shortcut and paste the copied command.
        </p>
      </div>

      {copyError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {copyError}
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            01. Direct Windows Settings links
          </h2>
        </div>

        <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-white/10 sm:grid-cols-2 sm:divide-y-0">
          {WINDOWS_SETTINGS_LINKS.map((item, idx) => (
            <div
              key={item.href}
              className={`flex items-center justify-between gap-4 px-5 py-4 ${
                idx < 2 ? 'sm:border-b sm:border-slate-100 dark:sm:border-white/10' : ''
              } ${idx % 2 === 0 ? 'sm:border-r sm:border-slate-100 dark:sm:border-white/10' : ''}`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</p>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{item.detail}</p>
              </div>
              <a
                href={item.href}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <span>Open</span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-2.5 dark:border-white/10 dark:bg-[#161923]/60">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            These links use the Windows <span className="font-mono">ms-settings:</span> protocol and work on Windows 10/11 when allowed by your browser.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#12151E] sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              02. All-in-One PowerShell Quick View (No file saved)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Press <span className="font-mono text-slate-900 dark:text-slate-200">Win + R</span>, type{' '}
              <span className="font-mono text-slate-900 dark:text-slate-200">cmd</span>, press Enter, then paste this command to print CPU, RAM, motherboard, BIOS, GPU, storage health, and battery health directly in one window.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopy('all-in-one', ONE_LINE_POWERSHELL_VIEW)}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-orange-500 px-4 text-xs font-semibold text-white transition-colors hover:bg-orange-600"
          >
            {copiedId === 'all-in-one' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Command</span>
              </>
            )}
          </button>
        </div>

        <code className="mt-4 block overflow-x-auto whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800 dark:border-white/10 dark:bg-[#0D0F14] dark:text-slate-200">
          {ONE_LINE_POWERSHELL_VIEW}
        </code>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            03. Component-by-component built-in checks
          </h2>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/5">
          {COMPONENT_GUIDES.map((guide) => (
            <div key={guide.id} className="px-5 py-5 sm:px-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{guide.title}</h3>
                    <span className="font-mono text-xs text-orange-600 dark:text-orange-400">{guide.shortcut}</span>
                  </div>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {guide.whatToCheck}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopy(guide.id, guide.command)}
                  className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {copiedId === guide.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <code className="mt-3 block overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 dark:border-white/10 dark:bg-[#0D0F14] dark:text-slate-200">
                {guide.command}
              </code>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 dark:border-white/10 sm:px-6">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Want to save and view the full formatted report on this website?
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload Report</span>
            </Link>
            <Link
              to="/download"
              className="text-sm font-medium text-slate-700 transition-colors hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            >
              Download .ps1 Script
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
