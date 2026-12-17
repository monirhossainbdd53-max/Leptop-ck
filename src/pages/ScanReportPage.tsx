import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Compass, Printer, RotateCcw, Upload } from 'lucide-react';
import { useWorkbench } from '../context/WorkbenchContext';
import { getScanReport, normalizeScanId, toApiErrorDetails } from '../services/laptopCheckApi';
import type { AsyncRequestState, ScanReport } from '../types/diagnostic';
import { parseImportedReportFile } from '../utils/reportParsers';
import { ScanIdLookupForm } from '../components/diagnostic/ScanIdLookupForm';
import { ScanReportView } from '../components/diagnostic/ScanReportView';
import { EmptyState, ErrorState, ReportSkeleton } from '../components/diagnostic/StateNotice';

export function ScanReportPage() {
  const { scanId: routeScanId } = useParams<{ scanId?: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { activeReport, activeSourceLabel, setActiveReportData } = useWorkbench();

  const [state, setState] = useState<AsyncRequestState<ScanReport>>(() =>
    !routeScanId && activeReport
      ? { status: 'success', data: activeReport, error: null }
      : { status: 'idle', data: null, error: null },
  );

  const loadReport = useCallback(
    async (id: string, signal?: AbortSignal) => {
      setState({ status: 'loading', data: null, error: null });
      try {
        const report = await getScanReport(id, signal);
        if (signal?.aborted) {
          return;
        }
        setActiveReportData(report, `Scan ID: ${report.metadata.scanId}`);
        setState({ status: 'success', data: report, error: null });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setState({ status: 'error', data: null, error: toApiErrorDetails(error) });
      }
    },
    [setActiveReportData],
  );

  useEffect(() => {
    if (!routeScanId) {
      if (activeReport) {
        setState({ status: 'success', data: activeReport, error: null });
      } else {
        setState({ status: 'idle', data: null, error: null });
      }
      return;
    }

    const controller = new AbortController();
    void loadReport(routeScanId, controller.signal);

    return () => controller.abort();
  }, [routeScanId, loadReport, activeReport]);

  const handleLookupSubmit = (enteredScanId: string) => {
    const cleaned = normalizeScanId(enteredScanId);
    if (cleaned === routeScanId?.toUpperCase()) {
      void loadReport(cleaned);
      return;
    }
    navigate(`/report/${encodeURIComponent(cleaned)}`);
  };

  const handleFileImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setState({ status: 'loading', data: null, error: null });
    try {
      const parsedReport = await parseImportedReportFile(file);
      setActiveReportData(parsedReport, file.name);
      setState({ status: 'success', data: parsedReport, error: null });
    } catch (error) {
      setState({
        status: 'error',
        data: null,
        error: {
          code: 'INVALID_SCAN_ID',
          message:
            error instanceof Error
              ? error.message
              : 'The selected file could not be imported.',
        },
      });
    }
  };

  const handleRetry = () => {
    if (routeScanId) {
      void loadReport(routeScanId);
    }
  };

  const handleClear = () => {
    setActiveReportData(null, null);
    setState({ status: 'idle', data: null, error: null });
    navigate('/report');
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 dark:border-white/10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Hardware Diagnostic Report
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Load a report by Scan ID from the Windows scanner, or import a local JSON / battery-report file. Missing fields display Not Available; unsupported sensors display Not Supported.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center print:hidden">
          <ScanIdLookupForm
            key={routeScanId ?? 'empty'}
            initialValue={routeScanId ?? ''}
            placeholder="Enter Scan ID"
            buttonLabel="Load"
            onSubmit={handleLookupSubmit}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.html,.htm,.xml"
            onChange={(event) => void handleFileImport(event)}
            className="hidden"
            aria-label="Import report file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Upload Report</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-[#171A24] dark:text-slate-100 dark:hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            <Printer className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {state.status === 'loading' && <ReportSkeleton />}

        {state.status === 'error' && (
          <>
            <ErrorState
              title="Report could not be loaded"
              message={state.error.message}
              code={state.error.code}
              actions={
                <>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-orange-500 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-orange-600 whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-[#171A24] dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
                  >
                    Clear
                  </button>
                </>
              }
            />
            <ScanReportView report={null} />
          </>
        )}

        {state.status === 'idle' && (
          <>
            <EmptyState
              title="Ready for inspection data"
              description="Upload laptopcheck-report.json (from the built-in PowerShell script), battery-report.html/.xml, or enter a Scan ID. No sample hardware specs are fabricated."
              action={
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-4 text-xs font-semibold text-white transition-colors hover:bg-orange-600 whitespace-nowrap"
                  >
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Upload File</span>
                  </button>
                  <Link
                    to="/guide"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-[#171A24] dark:text-slate-200 dark:hover:bg-white/10 whitespace-nowrap"
                  >
                    <Compass className="h-3.5 w-3.5 text-orange-500" aria-hidden="true" />
                    <span>Windows Guide</span>
                  </Link>
                </>
              }
            />
            <ScanReportView report={null} />
          </>
        )}

        {state.status === 'success' && (
          <>
            {activeSourceLabel && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-950 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-200 print:hidden">
                <span>
                  Loaded from <span className="font-mono font-semibold">{activeSourceLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                >
                  Clear report
                </button>
              </div>
            )}
            <ScanReportView report={state.data} />
          </>
        )}
      </div>
    </div>
  );
}
