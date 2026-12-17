import { API_CONFIG, isApiConfigured } from '../config/api';
import type { ApiErrorDetails, ScanReport, ScannerReleaseInfo } from '../types/diagnostic';

export class LaptopCheckApiError extends Error {
  public readonly details: ApiErrorDetails;

  constructor(details: ApiErrorDetails) {
    super(details.message);
    this.name = 'LaptopCheckApiError';
    this.details = details;
  }
}

const SCAN_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{3,63}$/;

export function normalizeScanId(raw: string): string {
  return raw.trim().toUpperCase();
}

export function isValidScanIdFormat(scanId: string): boolean {
  return SCAN_ID_PATTERN.test(scanId.trim());
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  if (!isApiConfigured()) {
    throw new LaptopCheckApiError({
      code: 'API_NOT_CONFIGURED',
      message:
        'The diagnostic backend API is not connected yet. Configure VITE_API_BASE_URL to fetch real reports uploaded by the Windows scanner.',
    });
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_CONFIG.requestTimeoutMs);

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (response.status === 404) {
      throw new LaptopCheckApiError({
        code: 'NOT_FOUND',
        statusCode: 404,
        message: 'No diagnostic report was found for that Scan ID.',
      });
    }

    if (!response.ok) {
      throw new LaptopCheckApiError({
        code: 'SERVER_ERROR',
        statusCode: response.status,
        message: `The diagnostic API returned an unexpected response (HTTP ${response.status}).`,
      });
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof LaptopCheckApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    throw new LaptopCheckApiError({
      code: 'NETWORK_ERROR',
      message:
        'Unable to reach the diagnostic backend server. Check the API endpoint and network connection, then try again.',
    });
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function getScanReport(rawScanId: string, signal?: AbortSignal): Promise<ScanReport> {
  const scanId = normalizeScanId(rawScanId);

  if (!isValidScanIdFormat(scanId)) {
    throw new LaptopCheckApiError({
      code: 'INVALID_SCAN_ID',
      message:
        'Scan ID must be 4–64 characters long and contain only letters, numbers, hyphens, or underscores.',
    });
  }

  return fetchJson<ScanReport>(API_CONFIG.endpoints.scanReport(scanId), signal);
}

export async function getScannerReleaseInfo(signal?: AbortSignal): Promise<ScannerReleaseInfo> {
  return fetchJson<ScannerReleaseInfo>(API_CONFIG.endpoints.scannerRelease, signal);
}

export function toApiErrorDetails(error: unknown): ApiErrorDetails {
  if (error instanceof LaptopCheckApiError) {
    return error.details;
  }

  return {
    code: 'NETWORK_ERROR',
    message: 'An unexpected error occurred while contacting the diagnostic service.',
  };
}
