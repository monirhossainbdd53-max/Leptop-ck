import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Download, FileCode2, Info, Upload } from 'lucide-react';
import { API_CONFIG, isApiConfigured, isDownloadUrlConfigured } from '../config/api';
import { getScannerReleaseInfo } from '../services/laptopCheckApi';
import type { ScannerReleaseInfo } from '../types/diagnostic';
import { formatDateTime, formatFileSize, NOT_AVAILABLE_LABEL } from '../utils/formatters';
import {
  BATTERY_REPORT_COMMAND,
  downloadPowerShellScript,
  POWERSHELL_SCRIPT_CONTENT,
} from '../utils/powershellScript';
import { SpecSection } from '../components/diagnostic/SpecSection';

const SYSTEM_REQUIREMENTS = [
  { label: 'Operating system', value: 'Windows 10 or Windows 11 (64-bit)' },
  { label: 'Privileges', value: 'Administrator recommended for SMART and thermal sensors' },
  { label: 'Runtime', value: 'Self-contained .NET Windows executable (planned)' },
  { label: 'Minimum memory', value: '2 GB RAM' },
  { label: 'Disk space', value: '100 MB free space' },
  { label: 'Network', value: 'HTTPS access required to upload scan results' },
];

const USAGE_STEPS = [
  {
    step: '1. Download and verify',
    detail:
      'Once published, save LaptopCheckScanner.exe to a USB flash drive or the target laptop and verify its SHA-256 checksum against the release information above.',
  },
  {
    step: '2. Run as administrator',
    detail:
      'Right-click the executable and choose "Run as administrator" so Windows permits read access to storage SMART attributes, BIOS tables, and thermal sensors.',
  },
  {
    step: '3. Wait for hardware collection',
    detail:
      'The portable scanner inspects CPU, RAM, motherboard, GPU, SSD/HDD, battery, and live performance metrics without installing background services.',
  },
  {
    step: '4. Copy your Scan ID',
    detail:
      'When the scan completes and uploads to the backend API, copy the generated Scan ID and open it on the Scan Report page.',
  },
];

export function DownloadPage() {
  const [releaseInfo, setReleaseInfo] = useState<ScannerReleaseInfo | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<'script' | 'battery' | null>(null);

  const handleCopy = async (text: string, target: 'script' | 'battery') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => {
        setCopiedTarget((prev) => (prev === target ? null : prev));
      }, 2000);
    } catch {
      setDownloadNotice('Clipboard copy was blocked by the browser. Download the .ps1 file or copy manually.');
    }
  };

  useEffect(() => {
    if (!isApiConfigured()) {
      return;
    }

    const controller = new AbortController();
    getScannerReleaseInfo(controller.signal)
      .then((info) => setReleaseInfo(info))
      .catch(() => {
        setReleaseInfo(null);
      });

    return () => controller.abort();
  }, []);

  const configuredDownloadUrl =
    releaseInfo?.downloadUrl && /^https:\/\//i.test(releaseInfo.downloadUrl)
      ? releaseInfo.downloadUrl
      : isDownloadUrlConfigured()
        ? API_CONFIG.scannerDownloadUrl
        : null;

  const handleDownloadClick = () => {
    if (configuredDownloadUrl) {
      window.location.assign(configuredDownloadUrl);
      return;
    }

    setDownloadNotice(
      'The signed Windows EXE scanner download URL has not been configured yet. Set VITE_SCANNER_DOWNLOAD_URL (or expose /api/v1/scanner/latest on your backend) once the C# .NET release build is published.',
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="border-b border-slate-200 pb-6 dark:border-white/10">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Download Windows Scanner
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Portable C# .NET desktop utility for collecting real hardware diagnostics directly from Windows laptops before purchase.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#12151E] sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              LaptopCheck Scanner for Windows
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Single-file portable executable · No installer or background service
            </p>
            <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
              Release URL: {configuredDownloadUrl ? 'Configured' : NOT_AVAILABLE_LABEL}
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadClick}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Windows EXE</span>
          </button>
        </div>

        {downloadNotice && (
          <div
            role="status"
            className="mt-5 flex items-start gap-3 rounded-lg border border-orange-500/30 bg-orange-500/5 px-4 py-3 text-sm text-slate-800 dark:bg-orange-500/10 dark:text-slate-200"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-500 dark:text-orange-400" aria-hidden="true" />
            <p className="leading-relaxed">{downloadNotice}</p>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SpecSection
          index="01."
          title="Version information"
          rows={[
            { label: 'Version', value: releaseInfo?.version ?? NOT_AVAILABLE_LABEL, mono: true },
            { label: 'Release date', value: formatDateTime(releaseInfo?.releaseDate) },
            { label: 'File size', value: formatFileSize(releaseInfo?.fileSizeBytes), mono: true },
            { label: 'SHA-256 checksum', value: releaseInfo?.sha256Checksum ?? NOT_AVAILABLE_LABEL, mono: true },
          ]}
        />

        <SpecSection index="02." title="System requirements" rows={SYSTEM_REQUIREMENTS} />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            03. Installation and usage instructions
          </h2>
        </div>

        <ol className="divide-y divide-slate-100 dark:divide-white/5">
          {USAGE_STEPS.map((item) => (
            <li key={item.step} className="grid grid-cols-1 gap-2 px-5 py-3.5 sm:grid-cols-12 sm:gap-4">
              <span className="text-sm font-medium text-slate-900 dark:text-slate-200 sm:col-span-4">
                {item.step}
              </span>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:col-span-8">
                {item.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            04. No-EXE Option: Built-in Windows PowerShell Script
          </h2>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Collect real CPU, RAM, motherboard, BIOS, GPU, storage health, and battery capacity directly using Windows built-in commands—no EXE installation required. Saves{' '}
              <span className="font-mono text-slate-900 dark:text-slate-200">laptopcheck-report.json</span> on your Desktop without sending data anywhere.
            </p>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={downloadPowerShellScript}
                className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-orange-500 px-4 text-xs font-semibold text-white transition-colors hover:bg-orange-600"
              >
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download .ps1</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopy(POWERSHELL_SCRIPT_CONTENT, 'script')}
                className="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {copiedTarget === 'script' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    <span>Copy Script</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <ol className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-white/10 dark:text-slate-400">
            <li>
              1. Download <span className="font-mono text-slate-900 dark:text-slate-200">LaptopCheck-Scan.ps1</span> (or copy the script).
            </li>
            <li>
              2. Right-click the file and select{' '}
              <span className="font-medium text-slate-900 dark:text-slate-200">Run with PowerShell</span> on the Windows laptop.
            </li>
            <li>
              3. Open the Scan Report page and upload{' '}
              <span className="font-mono text-slate-900 dark:text-slate-200">laptopcheck-report.json</span> from your Desktop.
            </li>
          </ol>

          <div className="mt-5 border-t border-slate-100 pt-4 dark:border-white/10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Battery-only command (Windows built-in)
                </p>
                <code className="mt-1.5 block overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 dark:border-white/10 dark:bg-[#0D0F14] dark:text-slate-200">
                  {BATTERY_REPORT_COMMAND}
                </code>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy(BATTERY_REPORT_COMMAND, 'battery')}
                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 sm:mt-6"
              >
                {copiedTarget === 'battery' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    <span>Copy Command</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-5">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 text-sm font-medium text-orange-600 transition-colors hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload a generated report on the Scan Report page</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
