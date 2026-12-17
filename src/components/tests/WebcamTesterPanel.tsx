import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, FlipHorizontal2 } from 'lucide-react';
import { NOT_AVAILABLE_LABEL } from '../../utils/formatters';

interface CameraStats {
  label: string;
  resolution: string;
  frameRate: string;
}

interface WebcamTesterPanelProps {
  headingLevel?: 'h1' | 'h2';
}

export function WebcamTesterPanel({ headingLevel = 'h2' }: WebcamTesterPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isActive, setIsActive] = useState(false);
  const [mirrored, setMirrored] = useState(true);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [stats, setStats] = useState<CameraStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setStats(null);
  }, []);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return;
    }
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices(list.filter((d) => d.kind === 'videoinput'));
    } catch {
      // Ignore device enumeration errors silently
    }
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      stopCamera();
      setError(null);

      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Webcam access is not supported in this browser.');
        return;
      }

      try {
        const videoConstraints: MediaTrackConstraints = deviceId
          ? { deviceId: { exact: deviceId } }
          : { facingMode: 'user' };

        const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        const track = stream.getVideoTracks()[0];
        const settings = track?.getSettings();
        const width = settings?.width;
        const height = settings?.height;
        const fps = settings?.frameRate;

        setStats({
          label: track?.label || NOT_AVAILABLE_LABEL,
          resolution: width && height ? `${width} × ${height}` : NOT_AVAILABLE_LABEL,
          frameRate: fps ? `${Math.round(fps)} fps` : NOT_AVAILABLE_LABEL,
        });

        if (settings?.deviceId) {
          setSelectedDeviceId(settings.deviceId);
        }

        setIsActive(true);
        await refreshDevices();
      } catch (err) {
        if (err instanceof DOMException && err.name === 'NotAllowedError') {
          setError('Camera permission was denied. Allow camera access in your browser settings to run this test.');
        } else if (err instanceof DOMException && err.name === 'NotFoundError') {
          setError('No webcam was detected on this laptop.');
        } else {
          setError('Unable to open the webcam. Make sure no other application is using the camera.');
        }
        stopCamera();
      }
    },
    [refreshDevices, stopCamera],
  );

  useEffect(() => {
    void refreshDevices();
    return () => stopCamera();
  }, [refreshDevices, stopCamera]);

  const HeadingTag = headingLevel;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <HeadingTag
            className={
              headingLevel === 'h1'
                ? 'font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl'
                : 'font-heading text-xl font-bold tracking-tight text-slate-900 dark:text-white'
            }
          >
            Webcam Test
          </HeadingTag>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Verify that the built-in laptop camera turns on cleanly with sharp focus and accurate exposure. Video stays local in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {!isActive ? (
            <button
              type="button"
              onClick={() => void startCamera(selectedDeviceId || undefined)}
              className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Start Camera</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setMirrored((prev) => !prev)}
                className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <FlipHorizontal2 className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>{mirrored ? 'Unmirror' : 'Mirror'}</span>
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <CameraOff className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>Stop</span>
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
        {devices.length > 1 && (
          <div className="flex items-center justify-end border-b border-slate-200 px-5 py-3 dark:border-white/10 sm:px-6">
            <select
              aria-label="Select camera"
              value={selectedDeviceId}
              onChange={(event) => {
                const nextId = event.target.value;
                setSelectedDeviceId(nextId);
                if (isActive) {
                  void startCamera(nextId);
                }
              }}
              className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-orange-500 focus:outline-none dark:border-white/15 dark:bg-[#0D0F14] dark:text-white"
            >
              {devices.map((device, index) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {device.label || `Camera ${index + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="relative flex aspect-video max-h-[380px] w-full items-center justify-center bg-[#090B10]">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-contain ${mirrored ? '-scale-x-100' : ''} ${
              isActive ? 'block' : 'hidden'
            }`}
          />

          {!isActive && (
            <div className="px-6 text-center text-slate-300">
              <Camera className="mx-auto h-8 w-8 text-slate-500" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-200">Camera preview is stopped</p>
              <p className="mt-1 text-xs text-slate-400">
                Click Start Camera to request permission and preview live video.
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-slate-200 px-5 py-4 dark:border-white/10 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Camera device</p>
            <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
              {stats?.label ?? NOT_AVAILABLE_LABEL}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Resolution</p>
            <p className="mt-1 font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-white">
              {stats?.resolution ?? NOT_AVAILABLE_LABEL}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Frame rate</p>
            <p className="mt-1 font-mono text-sm font-medium tabular-nums text-slate-900 dark:text-white">
              {stats?.frameRate ?? NOT_AVAILABLE_LABEL}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
