import type {
  BatteryInfo,
  DiagnosticField,
  GpuInfo,
  ScanReport,
  StorageDriveInfo,
} from '../types/diagnostic';

const MAX_IMPORT_FILE_BYTES = 5 * 1024 * 1024;

function unavailableField<T>(unit?: string): DiagnosticField<T> {
  return unit ? { value: null, status: 'unavailable', unit } : { value: null, status: 'unavailable' };
}

function unsupportedField<T>(unit?: string): DiagnosticField<T> {
  return unit ? { value: null, status: 'unsupported', unit } : { value: null, status: 'unsupported' };
}

function toStringField(value: unknown): DiagnosticField<string> {
  if (typeof value === 'string' && value.trim().length > 0) {
    return { value: value.trim(), status: 'available' };
  }
  return unavailableField<string>();
}

function toNumberField(
  value: unknown,
  unit?: string,
  fallback: 'unavailable' | 'unsupported' = 'unavailable',
): DiagnosticField<number> {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return unit ? { value, status: 'available', unit } : { value, status: 'available' };
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/,/g, '').trim();
    const parsed = Number(cleaned);
    if (cleaned.length > 0 && Number.isFinite(parsed)) {
      return unit ? { value: parsed, status: 'available', unit } : { value: parsed, status: 'available' };
    }
  }
  return fallback === 'unsupported' ? unsupportedField<number>(unit) : unavailableField<number>(unit);
}

function normalizeDiagnosticField<T>(
  raw: unknown,
  kind: 'string' | 'number',
  unit?: string,
  fallback: 'unavailable' | 'unsupported' = 'unavailable',
): DiagnosticField<T> {
  if (raw && typeof raw === 'object' && 'status' in raw && 'value' in raw) {
    const record = raw as { value: unknown; status: unknown; unit?: unknown };
    if (record.status === 'unsupported') {
      return unsupportedField<T>(typeof record.unit === 'string' ? record.unit : unit);
    }
    if (record.status === 'unavailable' || record.value === null || record.value === undefined) {
      return unavailableField<T>(typeof record.unit === 'string' ? record.unit : unit);
    }
    return (
      kind === 'string'
        ? toStringField(record.value)
        : toNumberField(record.value, typeof record.unit === 'string' ? record.unit : unit, fallback)
    ) as DiagnosticField<T>;
  }

  return (
    kind === 'string' ? toStringField(raw) : toNumberField(raw, unit, fallback)
  ) as DiagnosticField<T>;
}

function detectCpuGeneration(processorName: string | null): DiagnosticField<string> {
  if (!processorName) {
    return unavailableField<string>();
  }

  const ultraMatch = processorName.match(/Core\s*Ultra\s*[3579]\s*(\d)\d{2}/i);
  if (ultraMatch) {
    return { value: `Core Ultra Series ${ultraMatch[1]}`, status: 'available' };
  }

  const intelMatch = processorName.match(/\bi[3579]-(\d{4,5})[A-Z0-9]*/i);
  if (intelMatch) {
    const digits = intelMatch[1];
    const gen = digits.length === 5 ? digits.slice(0, 2) : digits.slice(0, 1);
    const suffix = gen === '1' ? 'st' : gen === '2' ? 'nd' : gen === '3' ? 'rd' : 'th';
    return { value: `${gen}${suffix} Gen`, status: 'available' };
  }

  const ryzenMatch = processorName.match(/Ryzen\s*[3579]\s*(\d)\d{3}/i);
  if (ryzenMatch) {
    return { value: `${ryzenMatch[1]}000 Series`, status: 'available' };
  }

  return unavailableField<string>();
}

function parseJsonReport(text: string): ScanReport {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('The selected JSON file could not be parsed. Verify it is valid UTF-8 JSON.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('The selected JSON file does not contain a valid LaptopCheck report object.');
  }

  const root = parsed as Record<string, unknown>;
  const metadata = (root.metadata && typeof root.metadata === 'object'
    ? root.metadata
    : {}) as Record<string, unknown>;
  const cpu = (root.cpu && typeof root.cpu === 'object' ? root.cpu : {}) as Record<string, unknown>;
  const ram = (root.ram && typeof root.ram === 'object' ? root.ram : {}) as Record<string, unknown>;
  const motherboard = (root.motherboard && typeof root.motherboard === 'object'
    ? root.motherboard
    : {}) as Record<string, unknown>;
  const battery = (root.battery && typeof root.battery === 'object'
    ? root.battery
    : {}) as Record<string, unknown>;
  const performance = (root.performance && typeof root.performance === 'object'
    ? root.performance
    : {}) as Record<string, unknown>;

  const processorNameField = normalizeDiagnosticField<string>(cpu.processorName, 'string');
  const generationField =
    cpu.generation !== undefined
      ? normalizeDiagnosticField<string>(cpu.generation, 'string')
      : detectCpuGeneration(processorNameField.value);

  const rawGpus = Array.isArray(root.gpus) ? root.gpus : [];
  const gpus: GpuInfo[] = rawGpus
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      graphicsModel: normalizeDiagnosticField<string>(item.graphicsModel ?? item.name, 'string'),
      manufacturer: normalizeDiagnosticField<string>(item.manufacturer, 'string'),
      vramMb: normalizeDiagnosticField<number>(item.vramMb, 'number', 'MB'),
    }));

  const rawStorage = Array.isArray(root.storage) ? root.storage : [];
  const storage: StorageDriveInfo[] = rawStorage
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id.trim() ? item.id : `disk-${idx + 1}`,
      model: normalizeDiagnosticField<string>(item.model, 'string'),
      driveType: normalizeDiagnosticField<string>(item.driveType, 'string'),
      capacityGb: normalizeDiagnosticField<number>(item.capacityGb, 'number', 'GB'),
      healthStatus: normalizeDiagnosticField<string>(item.healthStatus, 'string'),
      powerOnHours: normalizeDiagnosticField<number>(item.powerOnHours, 'number', 'hrs'),
      temperatureCelsius: normalizeDiagnosticField<number>(
        item.temperatureCelsius,
        'number',
        '°C',
        'unsupported',
      ),
    }));

  const hasAnySection =
    Object.keys(cpu).length > 0 ||
    Object.keys(ram).length > 0 ||
    Object.keys(motherboard).length > 0 ||
    gpus.length > 0 ||
    storage.length > 0 ||
    Object.keys(battery).length > 0;

  if (!hasAnySection) {
    throw new Error(
      'This JSON file does not match the LaptopCheck report format. Run the PowerShell script to generate laptopcheck-report.json.',
    );
  }

  return {
    metadata: {
      scanId:
        typeof metadata.scanId === 'string' && metadata.scanId.trim()
          ? metadata.scanId.trim().toUpperCase()
          : 'LOCAL-IMPORT',
      scannedAtIso:
        typeof metadata.scannedAtIso === 'string' && metadata.scannedAtIso.trim()
          ? metadata.scannedAtIso.trim()
          : null,
      scannerVersion:
        typeof metadata.scannerVersion === 'string' && metadata.scannerVersion.trim()
          ? metadata.scannerVersion.trim()
          : 'local-json',
      operatingSystem:
        typeof metadata.operatingSystem === 'string' && metadata.operatingSystem.trim()
          ? metadata.operatingSystem.trim()
          : null,
      deviceManufacturer:
        typeof metadata.deviceManufacturer === 'string' && metadata.deviceManufacturer.trim()
          ? metadata.deviceManufacturer.trim()
          : null,
      deviceModel:
        typeof metadata.deviceModel === 'string' && metadata.deviceModel.trim()
          ? metadata.deviceModel.trim()
          : null,
    },
    cpu: {
      processorName: processorNameField,
      manufacturer: normalizeDiagnosticField<string>(cpu.manufacturer, 'string'),
      generation: generationField,
      cores: normalizeDiagnosticField<number>(cpu.cores, 'number'),
      threads: normalizeDiagnosticField<number>(cpu.threads, 'number'),
      clockSpeedMhz: normalizeDiagnosticField<number>(cpu.clockSpeedMhz, 'number', 'MHz'),
    },
    ram: {
      totalCapacityGb: normalizeDiagnosticField<number>(ram.totalCapacityGb, 'number', 'GB'),
      memoryType: normalizeDiagnosticField<string>(ram.memoryType, 'string'),
      speedMhz: normalizeDiagnosticField<number>(ram.speedMhz, 'number', 'MHz'),
      usedMemoryGb: normalizeDiagnosticField<number>(ram.usedMemoryGb, 'number', 'GB'),
      availableMemoryGb: normalizeDiagnosticField<number>(ram.availableMemoryGb, 'number', 'GB'),
    },
    motherboard: {
      manufacturer: normalizeDiagnosticField<string>(motherboard.manufacturer, 'string'),
      model: normalizeDiagnosticField<string>(motherboard.model, 'string'),
      chipset: normalizeDiagnosticField<string>(motherboard.chipset, 'string'),
      biosVersion: normalizeDiagnosticField<string>(motherboard.biosVersion, 'string'),
    },
    gpus,
    storage,
    battery: {
      designCapacityMwh: normalizeDiagnosticField<number>(battery.designCapacityMwh, 'number', 'mWh'),
      fullChargeCapacityMwh: normalizeDiagnosticField<number>(
        battery.fullChargeCapacityMwh,
        'number',
        'mWh',
      ),
      healthPercentage: normalizeDiagnosticField<number>(battery.healthPercentage, 'number', '%'),
      cycleCount: normalizeDiagnosticField<number>(battery.cycleCount, 'number'),
    },
    performance: {
      cpuUsagePercent: normalizeDiagnosticField<number>(performance.cpuUsagePercent, 'number', '%'),
      ramUsagePercent: normalizeDiagnosticField<number>(performance.ramUsagePercent, 'number', '%'),
      cpuTemperatureCelsius: normalizeDiagnosticField<number>(
        performance.cpuTemperatureCelsius,
        'number',
        '°C',
        'unsupported',
      ),
      gpuTemperatureCelsius: normalizeDiagnosticField<number>(
        performance.gpuTemperatureCelsius,
        'number',
        '°C',
        'unsupported',
      ),
    },
  };
}

function extractInteger(raw: string | null | undefined): number | null {
  if (!raw) {
    return null;
  }
  const match = raw.replace(/,/g, '').match(/\d+/);
  if (!match) {
    return null;
  }
  const num = Number.parseInt(match[0], 10);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function buildBatteryOnlyReport(
  battery: BatteryInfo,
  deviceModel: string | null,
  scannedAtIso: string | null,
): ScanReport {
  return {
    metadata: {
      scanId: 'BATTERY-REPORT',
      scannedAtIso,
      scannerVersion: 'powercfg-batteryreport',
      operatingSystem: null,
      deviceManufacturer: null,
      deviceModel,
    },
    cpu: {
      processorName: unavailableField<string>(),
      manufacturer: unavailableField<string>(),
      generation: unavailableField<string>(),
      cores: unavailableField<number>(),
      threads: unavailableField<number>(),
      clockSpeedMhz: unavailableField<number>('MHz'),
    },
    ram: {
      totalCapacityGb: unavailableField<number>('GB'),
      memoryType: unavailableField<string>(),
      speedMhz: unavailableField<number>('MHz'),
      usedMemoryGb: unavailableField<number>('GB'),
      availableMemoryGb: unavailableField<number>('GB'),
    },
    motherboard: {
      manufacturer: unavailableField<string>(),
      model: unavailableField<string>(),
      chipset: unavailableField<string>(),
      biosVersion: unavailableField<string>(),
    },
    gpus: [],
    storage: [],
    battery,
    performance: {
      cpuUsagePercent: unavailableField<number>('%'),
      ramUsagePercent: unavailableField<number>('%'),
      cpuTemperatureCelsius: unsupportedField<number>('°C'),
      gpuTemperatureCelsius: unsupportedField<number>('°C'),
    },
  };
}

function parseBatteryReport(text: string, isXml: boolean): ScanReport {
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, isXml ? 'application/xml' : 'text/html');

  let designCap: number | null = null;
  let fullCap: number | null = null;
  let cycleCount: number | null = null;
  let deviceModel: string | null = null;
  let scannedAtIso: string | null = null;

  if (isXml) {
    const parserError = doc.querySelector('parsererror');
    if (parserError) {
      throw new Error('The selected XML file is not a valid Windows battery report.');
    }
    const bat = doc.querySelector('Battery');
    designCap = extractInteger(bat?.querySelector('DesignCapacity')?.textContent);
    fullCap = extractInteger(bat?.querySelector('FullChargeCapacity')?.textContent);
    cycleCount = extractInteger(bat?.querySelector('CycleCount')?.textContent);
    deviceModel = doc.querySelector('SystemProductName')?.textContent?.trim() || null;
    scannedAtIso = doc.querySelector('ScanTime')?.textContent?.trim() || null;
  } else {
    const rows = Array.from(doc.querySelectorAll('tr'));
    for (const row of rows) {
      const cells = Array.from(row.querySelectorAll('td, th'));
      if (cells.length < 2) {
        continue;
      }
      const key = (cells[0].textContent ?? '').trim().toUpperCase();
      const val = (cells[1].textContent ?? '').trim();

      if (key === 'DESIGN CAPACITY' && designCap === null) {
        designCap = extractInteger(val);
      } else if (key === 'FULL CHARGE CAPACITY' && fullCap === null) {
        fullCap = extractInteger(val);
      } else if (key === 'CYCLE COUNT' && cycleCount === null) {
        cycleCount = extractInteger(val);
      } else if (key === 'SYSTEM PRODUCT NAME' && !deviceModel) {
        deviceModel = val || null;
      } else if (key === 'REPORT TIME' && !scannedAtIso) {
        const dt = new Date(val);
        scannedAtIso = Number.isNaN(dt.getTime()) ? null : dt.toISOString();
      }
    }
  }

  if (designCap === null && fullCap === null && cycleCount === null) {
    throw new Error(
      'No battery capacity entries were found in this file. Generate it with: powercfg /batteryreport',
    );
  }

  const healthPercentage =
    designCap !== null && fullCap !== null && designCap > 0
      ? Math.round((fullCap / designCap) * 1000) / 10
      : null;

  return buildBatteryOnlyReport(
    {
      designCapacityMwh:
        designCap !== null
          ? { value: designCap, status: 'available', unit: 'mWh' }
          : unavailableField<number>('mWh'),
      fullChargeCapacityMwh:
        fullCap !== null
          ? { value: fullCap, status: 'available', unit: 'mWh' }
          : unavailableField<number>('mWh'),
      healthPercentage:
        healthPercentage !== null
          ? { value: healthPercentage, status: 'available', unit: '%' }
          : unavailableField<number>('%'),
      cycleCount:
        cycleCount !== null
          ? { value: cycleCount, status: 'available' }
          : unavailableField<number>(),
    },
    deviceModel,
    scannedAtIso,
  );
}

export async function parseImportedReportFile(file: File): Promise<ScanReport> {
  if (file.size > MAX_IMPORT_FILE_BYTES) {
    throw new Error('The selected file exceeds the 5 MB limit.');
  }

  const name = file.name.toLowerCase();
  const content = await file.text();

  if (name.endsWith('.json')) {
    return parseJsonReport(content);
  }

  if (name.endsWith('.xml')) {
    return parseBatteryReport(content, true);
  }

  if (name.endsWith('.html') || name.endsWith('.htm')) {
    return parseBatteryReport(content, false);
  }

  throw new Error(
    'Unsupported file type. Upload laptopcheck-report.json or Windows battery-report.html/.xml.',
  );
}
