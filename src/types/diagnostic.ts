export type DiagnosticValueStatus = 'available' | 'unavailable' | 'unsupported';

export interface DiagnosticField<T> {
  value: T | null;
  status: DiagnosticValueStatus;
  unit?: string;
}

export interface CpuInfo {
  processorName: DiagnosticField<string>;
  manufacturer: DiagnosticField<string>;
  generation: DiagnosticField<string>;
  cores: DiagnosticField<number>;
  threads: DiagnosticField<number>;
  clockSpeedMhz: DiagnosticField<number>;
}

export interface RamInfo {
  totalCapacityGb: DiagnosticField<number>;
  memoryType: DiagnosticField<string>;
  speedMhz: DiagnosticField<number>;
  usedMemoryGb: DiagnosticField<number>;
  availableMemoryGb: DiagnosticField<number>;
}

export interface MotherboardInfo {
  manufacturer: DiagnosticField<string>;
  model: DiagnosticField<string>;
  chipset: DiagnosticField<string>;
  biosVersion: DiagnosticField<string>;
}

export interface GpuInfo {
  graphicsModel: DiagnosticField<string>;
  manufacturer: DiagnosticField<string>;
  vramMb: DiagnosticField<number>;
}

export interface StorageDriveInfo {
  id: string;
  model: DiagnosticField<string>;
  driveType: DiagnosticField<string>;
  capacityGb: DiagnosticField<number>;
  healthStatus: DiagnosticField<string>;
  powerOnHours: DiagnosticField<number>;
  temperatureCelsius: DiagnosticField<number>;
}

export interface BatteryInfo {
  designCapacityMwh: DiagnosticField<number>;
  fullChargeCapacityMwh: DiagnosticField<number>;
  healthPercentage: DiagnosticField<number>;
  cycleCount: DiagnosticField<number>;
}

export interface PerformanceInfo {
  cpuUsagePercent: DiagnosticField<number>;
  ramUsagePercent: DiagnosticField<number>;
  cpuTemperatureCelsius: DiagnosticField<number>;
  gpuTemperatureCelsius: DiagnosticField<number>;
}

export interface ScanReportMetadata {
  scanId: string;
  scannedAtIso: string | null;
  scannerVersion: string | null;
  operatingSystem: string | null;
  deviceManufacturer: string | null;
  deviceModel: string | null;
}

export interface ScanReport {
  metadata: ScanReportMetadata;
  cpu: CpuInfo;
  ram: RamInfo;
  motherboard: MotherboardInfo;
  gpus: GpuInfo[];
  storage: StorageDriveInfo[];
  battery: BatteryInfo;
  performance: PerformanceInfo;
}

export interface ScannerReleaseInfo {
  version: string | null;
  releaseDate: string | null;
  fileSizeBytes: number | null;
  sha256Checksum: string | null;
  downloadUrl: string | null;
}

export type AsyncRequestState<T> =
  | { status: 'idle'; data: null; error: null }
  | { status: 'loading'; data: null; error: null }
  | { status: 'success'; data: T; error: null }
  | { status: 'error'; data: null; error: ApiErrorDetails };

export type ApiErrorCode =
  | 'API_NOT_CONFIGURED'
  | 'INVALID_SCAN_ID'
  | 'NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'SERVER_ERROR';

export interface ApiErrorDetails {
  code: ApiErrorCode;
  message: string;
  statusCode?: number;
}
