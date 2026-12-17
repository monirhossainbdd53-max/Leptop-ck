import type { DiagnosticField, DiagnosticValueStatus } from '../types/diagnostic';

export const NOT_AVAILABLE_LABEL = 'Not Available';
export const NOT_SUPPORTED_LABEL = 'Not Supported';

export function formatFieldText(
  field: DiagnosticField<string> | undefined,
  fallbackStatus: DiagnosticValueStatus = 'unavailable',
): string {
  const status = field?.status ?? fallbackStatus;
  if (status === 'unsupported') {
    return NOT_SUPPORTED_LABEL;
  }
  if (status !== 'available' || !field?.value || field.value.trim().length === 0) {
    return NOT_AVAILABLE_LABEL;
  }
  return field.value;
}

export function formatFieldNumber(
  field: DiagnosticField<number> | undefined,
  options?: {
    unit?: string;
    decimals?: number;
    fallbackStatus?: DiagnosticValueStatus;
  },
): string {
  const status = field?.status ?? options?.fallbackStatus ?? 'unavailable';
  if (status === 'unsupported') {
    return NOT_SUPPORTED_LABEL;
  }
  if (status !== 'available' || field?.value === null || field?.value === undefined || !Number.isFinite(field.value)) {
    return NOT_AVAILABLE_LABEL;
  }
  const decimals = options?.decimals ?? 0;
  const formatted = field.value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const unit = options?.unit ?? field.unit;
  return unit ? `${formatted} ${unit}` : formatted;
}

export function formatCoresThreads(
  cores: DiagnosticField<number> | undefined,
  threads: DiagnosticField<number> | undefined,
): string {
  if (cores?.status === 'unsupported' || threads?.status === 'unsupported') {
    return NOT_SUPPORTED_LABEL;
  }
  const hasCores = cores?.status === 'available' && cores.value !== null && Number.isFinite(cores.value);
  const hasThreads = threads?.status === 'available' && threads.value !== null && Number.isFinite(threads.value);

  if (!hasCores && !hasThreads) {
    return NOT_AVAILABLE_LABEL;
  }
  const c = hasCores ? `${cores.value} Cores` : NOT_AVAILABLE_LABEL;
  const t = hasThreads ? `${threads.value} Threads` : NOT_AVAILABLE_LABEL;
  return `${c} / ${t}`;
}

export function formatUsedAvailableRam(
  used: DiagnosticField<number> | undefined,
  available: DiagnosticField<number> | undefined,
): string {
  const usedText = formatFieldNumber(used, { unit: 'GB', decimals: 1 });
  const availableText = formatFieldNumber(available, { unit: 'GB', decimals: 1 });
  if (usedText === NOT_AVAILABLE_LABEL && availableText === NOT_AVAILABLE_LABEL) {
    return NOT_AVAILABLE_LABEL;
  }
  return `${usedText} used / ${availableText} available`;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes <= 0) {
    return NOT_AVAILABLE_LABEL;
  }
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) {
    return NOT_AVAILABLE_LABEL;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return NOT_AVAILABLE_LABEL;
  }
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNumericDelta(
  left: number | null | undefined,
  right: number | null | undefined,
  unit: string,
  decimals = 0,
): string {
  if (
    left === null ||
    left === undefined ||
    right === null ||
    right === undefined ||
    !Number.isFinite(left) ||
    !Number.isFinite(right)
  ) {
    return NOT_AVAILABLE_LABEL;
  }
  const diff = right - left;
  if (diff === 0) {
    return `0 ${unit}`;
  }
  const sign = diff > 0 ? '+' : '';
  return `${sign}${diff.toFixed(decimals)} ${unit}`;
}

export function formatTextDelta(
  left: string | null | undefined,
  right: string | null | undefined,
): string {
  if (!left || !right || left === NOT_AVAILABLE_LABEL || right === NOT_AVAILABLE_LABEL) {
    return NOT_AVAILABLE_LABEL;
  }
  if (left === NOT_SUPPORTED_LABEL || right === NOT_SUPPORTED_LABEL) {
    return NOT_AVAILABLE_LABEL;
  }
  return left.trim().toLowerCase() === right.trim().toLowerCase() ? 'Same' : 'Different';
}
