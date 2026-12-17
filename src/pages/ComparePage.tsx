import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeftRight, Upload } from 'lucide-react';
import { getScanReport, normalizeScanId, toApiErrorDetails } from '../services/laptopCheckApi';
import type { ApiErrorDetails, ScanReport } from '../types/diagnostic';
import { parseImportedReportFile } from '../utils/reportParsers';
import {
  formatFieldNumber,
  formatFieldText,
  formatNumericDelta,
  formatTextDelta,
  NOT_AVAILABLE_LABEL,
} from '../utils/formatters';
import { EmptyState, ErrorState, ReportSkeleton } from '../components/diagnostic/StateNotice';

interface CompareRow {
  category: string;
  metric: string;
  leftValue: string;
  rightValue: string;
  difference: string;
  mono?: boolean;
}

function buildComparisonRows(left: ScanReport | null, right: ScanReport | null): CompareRow[] {
  const leftGpu = left?.gpus[0];
  const rightGpu = right?.gpus[0];
  const leftDrive = left?.storage[0];
  const rightDrive = right?.storage[0];

  const leftCpuName = left ? formatFieldText(left.cpu.processorName) : NOT_AVAILABLE_LABEL;
  const rightCpuName = right ? formatFieldText(right.cpu.processorName) : NOT_AVAILABLE_LABEL;
  const leftGpuName = leftGpu ? formatFieldText(leftGpu.graphicsModel) : NOT_AVAILABLE_LABEL;
  const rightGpuName = rightGpu ? formatFieldText(rightGpu.graphicsModel) : NOT_AVAILABLE_LABEL;
  const leftSsdModel = leftDrive ? formatFieldText(leftDrive.model) : NOT_AVAILABLE_LABEL;
  const rightSsdModel = rightDrive ? formatFieldText(rightDrive.model) : NOT_AVAILABLE_LABEL;
  const leftSsdHealth = leftDrive ? formatFieldText(leftDrive.healthStatus) : NOT_AVAILABLE_LABEL;
  const rightSsdHealth = rightDrive ? formatFieldText(rightDrive.healthStatus) : NOT_AVAILABLE_LABEL;

  return [
    {
      category: 'CPU',
      metric: 'Processor',
      leftValue: leftCpuName,
      rightValue: rightCpuName,
      difference: formatTextDelta(leftCpuName, rightCpuName),
    },
    {
      category: 'CPU',
      metric: 'Cores',
      leftValue: left ? formatFieldNumber(left.cpu.cores) : NOT_AVAILABLE_LABEL,
      rightValue: right ? formatFieldNumber(right.cpu.cores) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(left?.cpu.cores.value, right?.cpu.cores.value, 'cores'),
      mono: true,
    },
    {
      category: 'CPU',
      metric: 'Clock speed',
      leftValue: left ? formatFieldNumber(left.cpu.clockSpeedMhz, { unit: 'MHz' }) : NOT_AVAILABLE_LABEL,
      rightValue: right ? formatFieldNumber(right.cpu.clockSpeedMhz, { unit: 'MHz' }) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(left?.cpu.clockSpeedMhz.value, right?.cpu.clockSpeedMhz.value, 'MHz'),
      mono: true,
    },
    {
      category: 'RAM',
      metric: 'Total capacity',
      leftValue: left ? formatFieldNumber(left.ram.totalCapacityGb, { unit: 'GB', decimals: 1 }) : NOT_AVAILABLE_LABEL,
      rightValue: right ? formatFieldNumber(right.ram.totalCapacityGb, { unit: 'GB', decimals: 1 }) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(left?.ram.totalCapacityGb.value, right?.ram.totalCapacityGb.value, 'GB', 1),
      mono: true,
    },
    {
      category: 'RAM',
      metric: 'Speed',
      leftValue: left ? formatFieldNumber(left.ram.speedMhz, { unit: 'MHz' }) : NOT_AVAILABLE_LABEL,
      rightValue: right ? formatFieldNumber(right.ram.speedMhz, { unit: 'MHz' }) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(left?.ram.speedMhz.value, right?.ram.speedMhz.value, 'MHz'),
      mono: true,
    },
    {
      category: 'GPU',
      metric: 'Graphics model',
      leftValue: leftGpuName,
      rightValue: rightGpuName,
      difference: formatTextDelta(leftGpuName, rightGpuName),
    },
    {
      category: 'GPU',
      metric: 'VRAM',
      leftValue: leftGpu ? formatFieldNumber(leftGpu.vramMb, { unit: 'MB' }) : NOT_AVAILABLE_LABEL,
      rightValue: rightGpu ? formatFieldNumber(rightGpu.vramMb, { unit: 'MB' }) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(leftGpu?.vramMb.value, rightGpu?.vramMb.value, 'MB'),
      mono: true,
    },
    {
      category: 'SSD',
      metric: 'Model',
      leftValue: leftSsdModel,
      rightValue: rightSsdModel,
      difference: formatTextDelta(leftSsdModel, rightSsdModel),
    },
    {
      category: 'SSD',
      metric: 'Capacity',
      leftValue: leftDrive ? formatFieldNumber(leftDrive.capacityGb, { unit: 'GB' }) : NOT_AVAILABLE_LABEL,
      rightValue: rightDrive ? formatFieldNumber(rightDrive.capacityGb, { unit: 'GB' }) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(leftDrive?.capacityGb.value, rightDrive?.capacityGb.value, 'GB'),
      mono: true,
    },
    {
      category: 'SSD',
      metric: 'Drive health',
      leftValue: leftSsdHealth,
      rightValue: rightSsdHealth,
      difference: formatTextDelta(leftSsdHealth, rightSsdHealth),
    },
    {
      category: 'Battery',
      metric: 'Battery health',
      leftValue: left ? formatFieldNumber(left.battery.healthPercentage, { unit: '%', decimals: 1 }) : NOT_AVAILABLE_LABEL,
      rightValue: right ? formatFieldNumber(right.battery.healthPercentage, { unit: '%', decimals: 1 }) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(left?.battery.healthPercentage.value, right?.battery.healthPercentage.value, '%', 1),
      mono: true,
    },
    {
      category: 'Battery',
      metric: 'Cycle count',
      leftValue: left ? formatFieldNumber(left.battery.cycleCount) : NOT_AVAILABLE_LABEL,
      rightValue: right ? formatFieldNumber(right.battery.cycleCount) : NOT_AVAILABLE_LABEL,
      difference: formatNumericDelta(left?.battery.cycleCount.value, right?.battery.cycleCount.value, 'cycles'),
      mono: true,
    },
  ];
}

export function ComparePage() {
  const leftFileRef = useRef<HTMLInputElement | null>(null);
  const rightFileRef = useRef<HTMLInputElement | null>(null);

  const [leftInput, setLeftInput] = useState('');
  const [rightInput, setRightInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorDetails | null>(null);
  const [leftReport, setLeftReport] = useState<ScanReport | null>(null);
  const [rightReport, setRightReport] = useState<ScanReport | null>(null);

  const handleFileUpload = async (side: 'left' | 'right', event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setError(null);
    try {
      const parsed = await parseImportedReportFile(file);
      if (side === 'left') {
        setLeftReport(parsed);
        setLeftInput(parsed.metadata.scanId);
      } else {
        setRightReport(parsed);
        setRightInput(parsed.metadata.scanId);
      }
    } catch (err) {
      setError({
        code: 'INVALID_SCAN_ID',
        message: err instanceof Error ? err.message : 'Unable to parse selected report file.',
      });
    }
  };

  const handleCompare = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const leftId = normalizeScanId(leftInput);
    const rightId = normalizeScanId(rightInput);

    if (!leftId || !rightId) {
      setError({
        code: 'INVALID_SCAN_ID',
        message: 'Enter both Scan IDs to compare two diagnostic reports.',
      });
      return;
    }

    setLoading(true);
    setError(null);
    setLeftReport(null);
    setRightReport(null);

    try {
      const [first, second] = await Promise.all([getScanReport(leftId), getScanReport(rightId)]);
      setLeftReport(first);
      setRightReport(second);
    } catch (err) {
      setError(toApiErrorDetails(err));
    } finally {
      setLoading(false);
    }
  };

  const rows = buildComparisonRows(leftReport, rightReport);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6 dark:border-white/10">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Side-by-Side Laptop Comparison
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Compare two Scan IDs or uploaded diagnostic files across CPU, RAM, GPU, SSD, and battery metrics.
        </p>
      </div>

      <form
        onSubmit={handleCompare}
        className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#12151E] sm:grid-cols-12 sm:p-5"
      >
        <input
          type="text"
          value={leftInput}
          onChange={(event) => setLeftInput(event.target.value)}
          placeholder="First Scan ID"
          aria-label="First Scan ID"
          autoComplete="off"
          spellCheck={false}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-white/15 dark:bg-[#0D0F14] dark:text-white dark:placeholder:text-slate-500 sm:col-span-5"
        />
        <input
          type="text"
          value={rightInput}
          onChange={(event) => setRightInput(event.target.value)}
          placeholder="Second Scan ID"
          aria-label="Second Scan ID"
          autoComplete="off"
          spellCheck={false}
          className="h-10 rounded-lg border border-slate-300 bg-white px-3.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-white/15 dark:bg-[#0D0F14] dark:text-white dark:placeholder:text-slate-500 sm:col-span-5"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:opacity-60 whitespace-nowrap sm:col-span-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          <span>Compare</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5 sm:col-span-12">
          <input
            ref={leftFileRef}
            type="file"
            accept=".json,.html,.htm,.xml"
            onChange={(event) => void handleFileUpload('left', event)}
            className="hidden"
            aria-label="Upload first laptop report"
          />
          <input
            ref={rightFileRef}
            type="file"
            accept=".json,.html,.htm,.xml"
            onChange={(event) => void handleFileUpload('right', event)}
            className="hidden"
            aria-label="Upload second laptop report"
          />
          <button
            type="button"
            onClick={() => leftFileRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
            <span>Upload File A</span>
          </button>
          <button
            type="button"
            onClick={() => rightFileRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <Upload className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
            <span>Upload File B</span>
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-5">
        {loading && <ReportSkeleton />}

        {!loading && error && (
          <ErrorState
            title="Comparison unavailable"
            message={error.message}
            code={error.code}
          />
        )}

        {!loading && !error && !leftReport && !rightReport && (
          <EmptyState
            title="No reports selected for comparison"
            description="Enter two Scan IDs or upload two local report files above. Difference values remain Not Available until both reports are loaded."
          />
        )}

        {!loading && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-[#161923] dark:text-slate-300">
                    <th className="px-5 py-3">Component</th>
                    <th className="px-5 py-3">{leftReport?.metadata.scanId ?? 'Laptop A'}</th>
                    <th className="px-5 py-3">{rightReport?.metadata.scanId ?? 'Laptop B'}</th>
                    <th className="px-5 py-3 text-right">Difference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm dark:divide-white/5">
                  {rows.map((row) => {
                    const isDiffHighlighted =
                      row.difference !== NOT_AVAILABLE_LABEL &&
                      row.difference !== 'Same' &&
                      !row.difference.startsWith('0 ');

                    return (
                      <tr
                        key={`${row.category}-${row.metric}`}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                          <span className="font-medium text-slate-900 dark:text-white">
                            {row.category}
                          </span>
                          <span className="mx-1.5 text-slate-300 dark:text-white/20">/</span>
                          <span>{row.metric}</span>
                        </td>
                        <td
                          className={`px-5 py-3 tabular-nums ${
                            row.mono ? 'font-mono text-[13px]' : ''
                          } ${
                            row.leftValue === NOT_AVAILABLE_LABEL
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {row.leftValue}
                        </td>
                        <td
                          className={`px-5 py-3 tabular-nums ${
                            row.mono ? 'font-mono text-[13px]' : ''
                          } ${
                            row.rightValue === NOT_AVAILABLE_LABEL
                              ? 'text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {row.rightValue}
                        </td>
                        <td
                          className={`px-5 py-3 text-right tabular-nums ${
                            row.mono ? 'font-mono text-[13px]' : ''
                          } ${
                            isDiffHighlighted
                              ? 'font-semibold text-orange-600 dark:text-orange-400'
                              : row.difference === NOT_AVAILABLE_LABEL
                                ? 'text-slate-400 dark:text-slate-500'
                                : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {row.difference}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
