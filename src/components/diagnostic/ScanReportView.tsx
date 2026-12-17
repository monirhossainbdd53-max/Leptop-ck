import type { ScanReport } from '../../types/diagnostic';
import {
  formatCoresThreads,
  formatDateTime,
  formatFieldNumber,
  formatFieldText,
  formatUsedAvailableRam,
  NOT_AVAILABLE_LABEL,
  NOT_SUPPORTED_LABEL,
} from '../../utils/formatters';
import { SpecSection, type SpecRow } from './SpecSection';

interface ScanReportViewProps {
  report: ScanReport | null;
}

export function ScanReportView({ report }: ScanReportViewProps) {
  const cpuRows: SpecRow[] = [
    {
      label: 'Processor name',
      value: report ? formatFieldText(report.cpu.processorName) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'Manufacturer',
      value: report ? formatFieldText(report.cpu.manufacturer) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'Generation',
      value: report ? formatFieldText(report.cpu.generation) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'Cores and threads',
      value: report
        ? formatCoresThreads(report.cpu.cores, report.cpu.threads)
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'Clock speed',
      value: report
        ? formatFieldNumber(report.cpu.clockSpeedMhz, { unit: 'MHz', decimals: 0 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
  ];

  const ramRows: SpecRow[] = [
    {
      label: 'Total capacity',
      value: report
        ? formatFieldNumber(report.ram.totalCapacityGb, { unit: 'GB', decimals: 1 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'Memory type',
      value: report ? formatFieldText(report.ram.memoryType) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'Speed',
      value: report
        ? formatFieldNumber(report.ram.speedMhz, { unit: 'MHz', decimals: 0 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'Used and available memory',
      value: report
        ? formatUsedAvailableRam(report.ram.usedMemoryGb, report.ram.availableMemoryGb)
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
  ];

  const motherboardRows: SpecRow[] = [
    {
      label: 'Manufacturer',
      value: report ? formatFieldText(report.motherboard.manufacturer) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'Model',
      value: report ? formatFieldText(report.motherboard.model) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'Chipset',
      value: report ? formatFieldText(report.motherboard.chipset) : NOT_AVAILABLE_LABEL,
    },
    {
      label: 'BIOS version',
      value: report ? formatFieldText(report.motherboard.biosVersion) : NOT_AVAILABLE_LABEL,
      mono: true,
    },
  ];

  const gpus = report?.gpus && report.gpus.length > 0 ? report.gpus : [null];
  const drives = report?.storage && report.storage.length > 0 ? report.storage : [null];

  const batteryRows: SpecRow[] = [
    {
      label: 'Design capacity',
      value: report
        ? formatFieldNumber(report.battery.designCapacityMwh, { unit: 'mWh', decimals: 0 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'Full charge capacity',
      value: report
        ? formatFieldNumber(report.battery.fullChargeCapacityMwh, { unit: 'mWh', decimals: 0 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'Battery health percentage',
      value: report
        ? formatFieldNumber(report.battery.healthPercentage, { unit: '%', decimals: 1 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'Cycle count',
      value: report
        ? formatFieldNumber(report.battery.cycleCount, { decimals: 0 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
  ];

  const performanceRows: SpecRow[] = [
    {
      label: 'CPU usage',
      value: report
        ? formatFieldNumber(report.performance.cpuUsagePercent, { unit: '%', decimals: 1 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'RAM usage',
      value: report
        ? formatFieldNumber(report.performance.ramUsagePercent, { unit: '%', decimals: 1 })
        : NOT_AVAILABLE_LABEL,
      mono: true,
    },
    {
      label: 'CPU temperature',
      value: report
        ? formatFieldNumber(report.performance.cpuTemperatureCelsius, {
            unit: '°C',
            decimals: 1,
            fallbackStatus: 'unsupported',
          })
        : NOT_SUPPORTED_LABEL,
      mono: true,
    },
    {
      label: 'GPU temperature',
      value: report
        ? formatFieldNumber(report.performance.gpuTemperatureCelsius, {
            unit: '°C',
            decimals: 1,
            fallbackStatus: 'unsupported',
          })
        : NOT_SUPPORTED_LABEL,
      mono: true,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-[#12151E] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="border-slate-200 px-5 py-3.5 dark:border-white/10 sm:border-b sm:border-r lg:border-b-0 lg:border-r-0">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Scan ID</p>
          <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
            {report?.metadata.scanId ?? NOT_AVAILABLE_LABEL}
          </p>
        </div>
        <div className="border-slate-200 px-5 py-3.5 dark:border-white/10 sm:border-b lg:border-b-0">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Device</p>
          <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
            {report?.metadata.deviceManufacturer || report?.metadata.deviceModel
              ? [report.metadata.deviceManufacturer, report.metadata.deviceModel]
                  .filter(Boolean)
                  .join(' ')
              : NOT_AVAILABLE_LABEL}
          </p>
        </div>
        <div className="border-slate-200 px-5 py-3.5 dark:border-white/10 sm:border-r lg:border-r-0">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Operating system
          </p>
          <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
            {report?.metadata.operatingSystem ?? NOT_AVAILABLE_LABEL}
          </p>
        </div>
        <div className="px-5 py-3.5">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Scanned at</p>
          <p className="mt-1 font-mono text-xs font-medium text-slate-900 dark:text-white tabular-nums">
            {formatDateTime(report?.metadata.scannedAtIso)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <SpecSection index="01." title="CPU" rows={cpuRows} />
        <SpecSection index="02." title="RAM" rows={ramRows} />
        <SpecSection index="03." title="Motherboard" rows={motherboardRows} />

        {gpus.map((gpu, index) => (
          <SpecSection
            key={`gpu-${index}`}
            index="04."
            title={gpus.length > 1 ? `GPU ${index + 1}` : 'GPU'}
            rows={[
              {
                label: 'Graphics model',
                value: gpu ? formatFieldText(gpu.graphicsModel) : NOT_AVAILABLE_LABEL,
              },
              {
                label: 'Manufacturer',
                value: gpu ? formatFieldText(gpu.manufacturer) : NOT_AVAILABLE_LABEL,
              },
              {
                label: 'VRAM',
                value: gpu
                  ? formatFieldNumber(gpu.vramMb, { unit: 'MB', decimals: 0 })
                  : NOT_AVAILABLE_LABEL,
                mono: true,
              },
            ]}
          />
        ))}

        {drives.map((drive, index) => (
          <SpecSection
            key={drive?.id ?? `storage-${index}`}
            index="05."
            title={drives.length > 1 ? `Storage ${index + 1}` : 'Storage'}
            meta={drive ? formatFieldText(drive.driveType) : undefined}
            rows={[
              {
                label: 'SSD / HDD model',
                value: drive ? formatFieldText(drive.model) : NOT_AVAILABLE_LABEL,
              },
              {
                label: 'Capacity',
                value: drive
                  ? formatFieldNumber(drive.capacityGb, { unit: 'GB', decimals: 0 })
                  : NOT_AVAILABLE_LABEL,
                mono: true,
              },
              {
                label: 'Drive health',
                value: drive ? formatFieldText(drive.healthStatus) : NOT_AVAILABLE_LABEL,
              },
              {
                label: 'Power-on hours',
                value: drive
                  ? formatFieldNumber(drive.powerOnHours, { unit: 'hrs', decimals: 0 })
                  : NOT_AVAILABLE_LABEL,
                mono: true,
              },
              {
                label: 'Temperature',
                value: drive
                  ? formatFieldNumber(drive.temperatureCelsius, {
                      unit: '°C',
                      decimals: 1,
                      fallbackStatus: 'unsupported',
                    })
                  : NOT_SUPPORTED_LABEL,
                mono: true,
              },
            ]}
          />
        ))}

        <SpecSection index="06." title="Battery" rows={batteryRows} />
      </div>

      <SpecSection
        index="07."
        title="Performance"
        footer={
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Temperature sensors require hardware support and administrator access from the portable Windows scanner. Unsupported sensors are displayed as Not Supported.
          </p>
        }
        rows={performanceRows}
      />
    </div>
  );
}
