import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  BookOpen,
  CheckCircle2,
  Cpu,
  Download,
  HardDrive,
  MemoryStick,
  MonitorCog,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useWorkbench } from '../context/WorkbenchContext';
import { parseImportedReportFile } from '../utils/reportParsers';
import {
  formatFieldNumber,
  formatFieldText,
  NOT_AVAILABLE_LABEL,
  NOT_SUPPORTED_LABEL,
} from '../utils/formatters';
import { RingGauge, SemiArcGauge } from '../components/diagnostic/ArcGauge';
import { KeyboardTesterPanel } from '../components/tests/KeyboardTesterPanel';
import { DisplayTesterPanel } from '../components/tests/DisplayTesterPanel';
import { AudioTesterPanel } from '../components/tests/AudioTesterPanel';
import { WebcamTesterPanel } from '../components/tests/WebcamTesterPanel';
import { MouseTesterPanel } from '../components/tests/MouseTesterPanel';

export function DashboardPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { activeReport, activeSourceLabel, setActiveReportData } = useWorkbench();
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setUploadError(null);
    try {
      const report = await parseImportedReportFile(file);
      setActiveReportData(report, file.name);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to parse the selected file.');
    }
  };

  // Real metrics derived strictly from activeReport (zero fake defaults)
  const cpuName = activeReport ? formatFieldText(activeReport.cpu.processorName) : NOT_AVAILABLE_LABEL;
  const cpuUsage =
    activeReport?.cpu && activeReport.performance.cpuUsagePercent.status === 'available'
      ? activeReport.performance.cpuUsagePercent.value
      : null;
  const cpuTemp = activeReport
    ? formatFieldNumber(activeReport.performance.cpuTemperatureCelsius, {
        unit: '°C',
        decimals: 0,
        fallbackStatus: 'unsupported',
      })
    : NOT_AVAILABLE_LABEL;

  const ramTotal = activeReport
    ? formatFieldNumber(activeReport.ram.totalCapacityGb, { unit: 'GB', decimals: 0 })
    : NOT_AVAILABLE_LABEL;
  const ramUsage =
    activeReport?.performance.ramUsagePercent.status === 'available'
      ? activeReport.performance.ramUsagePercent.value
      : null;
  const ramUsedText =
    activeReport &&
    activeReport.ram.usedMemoryGb.status === 'available' &&
    activeReport.ram.totalCapacityGb.status === 'available'
      ? `${activeReport.ram.usedMemoryGb.value?.toFixed(1)} / ${activeReport.ram.totalCapacityGb.value?.toFixed(0)} GB`
      : NOT_AVAILABLE_LABEL;

  const firstGpu = activeReport?.gpus[0];
  const gpuModel = firstGpu ? formatFieldText(firstGpu.graphicsModel) : NOT_AVAILABLE_LABEL;
  const gpuVram = firstGpu
    ? formatFieldNumber(firstGpu.vramMb, { unit: 'MB', decimals: 0 })
    : NOT_AVAILABLE_LABEL;
  const gpuTemp = activeReport
    ? formatFieldNumber(activeReport.performance.gpuTemperatureCelsius, {
        unit: '°C',
        decimals: 0,
        fallbackStatus: 'unsupported',
      })
    : NOT_AVAILABLE_LABEL;

  const firstDrive = activeReport?.storage[0];
  const driveModel = firstDrive ? formatFieldText(firstDrive.model) : NOT_AVAILABLE_LABEL;
  const driveCapacity = firstDrive
    ? formatFieldNumber(firstDrive.capacityGb, { unit: 'GB', decimals: 0 })
    : NOT_AVAILABLE_LABEL;
  const driveHealth = firstDrive ? formatFieldText(firstDrive.healthStatus) : NOT_AVAILABLE_LABEL;
  const driveHours = firstDrive
    ? formatFieldNumber(firstDrive.powerOnHours, { unit: 'hrs', decimals: 0 })
    : NOT_AVAILABLE_LABEL;

  const batteryHealthPct =
    activeReport?.battery.healthPercentage.status === 'available'
      ? activeReport.battery.healthPercentage.value
      : null;
  const batteryHealthLabel = activeReport
    ? formatFieldNumber(activeReport.battery.healthPercentage, { unit: '%', decimals: 0 })
    : NOT_AVAILABLE_LABEL;
  const batteryCycles = activeReport
    ? formatFieldNumber(activeReport.battery.cycleCount, { decimals: 0 })
    : NOT_AVAILABLE_LABEL;

  // Report completeness percentage across key real sections (never a fake quality score)
  const reportFieldChecks = activeReport
    ? [
        activeReport.cpu.processorName.status === 'available',
        activeReport.ram.totalCapacityGb.status === 'available',
        activeReport.motherboard.model.status === 'available',
        (activeReport.gpus[0]?.graphicsModel.status ?? 'unavailable') === 'available',
        (activeReport.storage[0]?.healthStatus.status ?? 'unavailable') === 'available',
        activeReport.battery.healthPercentage.status === 'available',
      ]
    : [];
  const populatedFields = reportFieldChecks.filter(Boolean).length;
  const completenessPercent =
    activeReport && reportFieldChecks.length > 0
      ? Math.round((populatedFields / reportFieldChecks.length) * 100)
      : null;

  return (
    <div className="mx-auto max-w-[1360px] space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#10131A]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative z-10 flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-600 dark:text-orange-400">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Laptop Diagnostic Workbench</span>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl leading-[1.12]">
              Check Your Used Laptop{' '}
              <span className="text-orange-500">Before You Buy!</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Inspect real hardware specifications, storage health, and battery wear, or run browser-based tests before purchasing any Windows laptop.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/report"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 whitespace-nowrap"
              >
                <span>Start Hardware Scan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/guide"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-orange-500/40 dark:bg-transparent dark:text-slate-100 dark:hover:bg-white/5 whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 text-orange-500" aria-hidden="true" />
                <span>View Guide</span>
              </Link>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.html,.htm,.xml"
                onChange={(event) => void handleFileImport(event)}
                className="hidden"
                aria-label="Upload report file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload Report</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[220px] overflow-hidden border-t border-slate-200 bg-[#0B0D12] dark:border-white/10 lg:col-span-5 lg:border-t-0 lg:border-l">
            <img
              src="/src/assets/images/hero_dark_laptop_1797502227084.jpg"
              alt="Windows laptop hardware diagnostic display"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-transparent"
            />
          </div>
        </div>
      </section>

      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {uploadError}
        </div>
      )}

      {activeReport && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200">
          <span>
            Active report: <span className="font-mono font-semibold">{activeReport.metadata.scanId}</span>
            {activeSourceLabel ? ` (${activeSourceLabel})` : ''}
          </span>
          <Link to="/report" className="font-semibold underline hover:no-underline">
            Open full breakdown
          </Link>
        </div>
      )}

      {/* 5 Hardware Gauge Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {/* CPU Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#12151E]">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/12 text-orange-500">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">CPU</h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400" title={cpuName}>
                {cpuName}
              </p>
            </div>
          </div>

          <div className="my-4">
            <SemiArcGauge
              percentage={cpuUsage}
              displayText={cpuUsage !== null ? `${Math.round(cpuUsage)}%` : 'N/A'}
              subText="Usage"
            />
          </div>

          <div className="border-t border-slate-100 pt-2.5 text-center dark:border-white/10">
            <p className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              {cpuTemp === NOT_SUPPORTED_LABEL || cpuTemp === NOT_AVAILABLE_LABEL ? cpuTemp : `${cpuTemp}`}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Temperature</p>
          </div>
        </section>

        {/* RAM Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#12151E]">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/12 text-orange-500">
              <MemoryStick className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">RAM</h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{ramTotal}</p>
            </div>
          </div>

          <div className="my-4">
            <SemiArcGauge
              percentage={ramUsage}
              displayText={ramUsage !== null ? `${Math.round(ramUsage)}%` : 'N/A'}
              subText="Usage"
            />
          </div>

          <div className="border-t border-slate-100 pt-2.5 text-center dark:border-white/10">
            <p className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              {ramUsedText}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Used / Total</p>
          </div>
        </section>

        {/* GPU Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#12151E]">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/12 text-orange-500">
              <MonitorCog className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">GPU</h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400" title={gpuModel}>
                {gpuModel}
              </p>
            </div>
          </div>

          <div className="my-4">
            <SemiArcGauge
              percentage={firstGpu?.vramMb.status === 'available' ? 100 : null}
              displayText={gpuVram === NOT_AVAILABLE_LABEL ? 'N/A' : gpuVram}
              subText="VRAM"
            />
          </div>

          <div className="border-t border-slate-100 pt-2.5 text-center dark:border-white/10">
            <p className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              {gpuTemp}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Temperature</p>
          </div>
        </section>

        {/* Storage Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#12151E]">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/12 text-orange-500">
              <HardDrive className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Storage</h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400" title={driveModel}>
                {driveCapacity !== NOT_AVAILABLE_LABEL ? driveCapacity : driveModel}
              </p>
            </div>
          </div>

          <div className="my-4">
            <SemiArcGauge
              percentage={
                driveHealth.toLowerCase() === 'healthy'
                  ? 100
                  : firstDrive
                    ? 50
                    : null
              }
              displayText={driveHealth === NOT_AVAILABLE_LABEL ? 'N/A' : driveHealth}
              subText="Drive Status"
            />
          </div>

          <div className="border-t border-slate-100 pt-2.5 text-center dark:border-white/10">
            <p className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              {driveHours}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Power-on Hours</p>
          </div>
        </section>

        {/* Battery Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#12151E]">
          <div className="flex items-start gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/12 text-emerald-500">
              <BatteryCharging className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Battery</h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {batteryHealthLabel}
              </p>
            </div>
          </div>

          <div className="my-3 flex justify-center">
            <RingGauge percentage={batteryHealthPct} size={82} strokeWidth={7} tone="green">
              <BatteryCharging
                className={`h-5 w-5 ${
                  batteryHealthPct !== null ? 'text-emerald-500' : 'text-slate-400 dark:text-slate-500'
                }`}
                aria-hidden="true"
              />
            </RingGauge>
          </div>

          <div className="border-t border-slate-100 pt-2.5 text-center dark:border-white/10">
            <p className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 tabular-nums">
              {batteryCycles === NOT_AVAILABLE_LABEL ? NOT_AVAILABLE_LABEL : `${batteryCycles} cycles`}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Cycle Count</p>
          </div>
        </section>
      </div>

      {/* Hardware Diagnostic Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#12151E]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <RingGauge percentage={completenessPercent} size={96} strokeWidth={8} tone="green">
              <span className="font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                {completenessPercent !== null ? `${completenessPercent}%` : '—'}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Fields Ready</span>
            </RingGauge>

            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center gap-2 sm:justify-start">
                <ShieldCheck className="h-4 w-4 text-orange-500" aria-hidden="true" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Diagnostic Summary
                </h2>
                <span
                  className={`text-xs font-semibold ${
                    activeReport
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  · {activeReport ? 'Report Loaded' : 'No Scan Loaded'}
                </span>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {activeReport
                  ? `Showing ${populatedFields} of 6 primary hardware modules from ${activeReport.metadata.scanId}.`
                  : 'Upload a JSON/battery report or enter a Scan ID to populate hardware metrics.'}
              </p>

              <ul className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300 sm:justify-start">
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      cpuName !== NOT_AVAILABLE_LABEL ? 'text-emerald-500' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>CPU / RAM: {cpuName !== NOT_AVAILABLE_LABEL ? 'Detected' : NOT_AVAILABLE_LABEL}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      driveHealth !== NOT_AVAILABLE_LABEL ? 'text-emerald-500' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Storage: {driveHealth}</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      batteryHealthLabel !== NOT_AVAILABLE_LABEL ? 'text-emerald-500' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>Battery: {batteryHealthLabel}</span>
                </li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeReport) {
                navigate('/report');
              } else {
                fileInputRef.current?.click();
              }
            }}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-orange-500/40 bg-orange-500/10 px-5 text-xs font-semibold text-orange-600 transition-colors hover:bg-orange-500/20 dark:text-orange-400"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{activeReport ? 'View & Download Report (PDF)' : 'Upload Report File'}</span>
          </button>
        </div>
      </section>

      {/* All 5 Interactive Browser Diagnostic Tests Directly on Home Page */}
      <div className="space-y-10 border-t border-slate-200 pt-8 dark:border-white/10">
        <KeyboardTesterPanel headingLevel="h2" inlineMode />

        <div className="border-t border-slate-200 pt-8 dark:border-white/10">
          <DisplayTesterPanel headingLevel="h2" />
        </div>

        <div className="border-t border-slate-200 pt-8 dark:border-white/10">
          <AudioTesterPanel headingLevel="h2" />
        </div>

        <div className="border-t border-slate-200 pt-8 dark:border-white/10">
          <WebcamTesterPanel headingLevel="h2" />
        </div>

        <div className="border-t border-slate-200 pt-8 dark:border-white/10">
          <MouseTesterPanel headingLevel="h2" />
        </div>
      </div>
    </div>
  );
}
