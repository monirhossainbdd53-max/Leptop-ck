const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const rawScannerDownloadUrl =
  (import.meta.env.VITE_SCANNER_DOWNLOAD_URL as string | undefined)?.trim() ?? '';

export const API_CONFIG = {
  baseUrl: rawApiBaseUrl.replace(/\/+$/, ''),
  scannerDownloadUrl: rawScannerDownloadUrl,
  endpoints: {
    scanReport: (scanId: string) => `/api/v1/reports/${encodeURIComponent(scanId)}`,
    scannerRelease: '/api/v1/scanner/latest',
    submitReport: '/api/v1/reports',
  },
  requestTimeoutMs: 15000,
} as const;

export function isApiConfigured(): boolean {
  return API_CONFIG.baseUrl.length > 0;
}

export function isDownloadUrlConfigured(): boolean {
  return (
    API_CONFIG.scannerDownloadUrl.length > 0 &&
    /^https:\/\//i.test(API_CONFIG.scannerDownloadUrl)
  );
}
