import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Square, Volume2 } from 'lucide-react';

type SpeakerChannel = 'left' | 'right' | 'stereo';

interface AudioTesterPanelProps {
  headingLevel?: 'h1' | 'h2';
}

export function AudioTesterPanel({ headingLevel = 'h2' }: AudioTesterPanelProps) {
  const [activeChannel, setActiveChannel] = useState<SpeakerChannel | null>(null);
  const [speakerError, setSpeakerError] = useState<string | null>(null);

  const [micActive, setMicActive] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micPeak, setMicPeak] = useState(0);
  const [micLabel, setMicLabel] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const speakerCtxRef = useRef<AudioContext | null>(null);
  const speakerTimerRef = useRef<number | null>(null);

  const micStreamRef = useRef<MediaStream | null>(null);
  const micCtxRef = useRef<AudioContext | null>(null);
  const micRafRef = useRef<number | null>(null);

  const stopSpeakerTest = useCallback(() => {
    if (speakerTimerRef.current !== null) {
      window.clearTimeout(speakerTimerRef.current);
      speakerTimerRef.current = null;
    }
    if (speakerCtxRef.current) {
      void speakerCtxRef.current.close().catch(() => {});
      speakerCtxRef.current = null;
    }
    setActiveChannel(null);
  }, []);

  const playTone = async (channel: SpeakerChannel) => {
    stopSpeakerTest();
    setSpeakerError(null);

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        setSpeakerError('Web Audio API is not supported in this browser.');
        return;
      }

      const ctx = new AudioCtx();
      speakerCtxRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(
        channel === 'left' ? 440 : channel === 'right' ? 523.25 : 480,
        ctx.currentTime,
      );

      panner.pan.setValueAtTime(channel === 'left' ? -1 : channel === 'right' ? 1 : 0, ctx.currentTime);

      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.22, ctx.currentTime + 1.35);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 1.55);

      setActiveChannel(channel);

      speakerTimerRef.current = window.setTimeout(() => {
        stopSpeakerTest();
      }, 1600);
    } catch {
      setSpeakerError('Could not play test tone. Check system audio settings and try again.');
      stopSpeakerTest();
    }
  };

  const stopMicTest = useCallback(() => {
    if (micRafRef.current !== null) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      void micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
    setMicLevel(0);
  }, []);

  const startMicTest = async () => {
    stopMicTest();
    setMicError(null);
    setMicPeak(0);

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone capture is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const track = stream.getAudioTracks()[0];
      setMicLabel(track?.label || 'Default microphone');

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        setMicError('Web Audio API is not supported in this browser.');
        stopMicTest();
        return;
      }

      const ctx = new AudioCtx();
      micCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const buffer = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      const tick = () => {
        analyser.getByteFrequencyData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i += 1) {
          sum += buffer[i];
        }
        const avg = buffer.length > 0 ? sum / buffer.length : 0;
        const normalized = Math.min(100, Math.round((avg / 140) * 100));
        setMicLevel(normalized);
        setMicPeak((prev) => (normalized > prev ? normalized : prev));
        micRafRef.current = window.requestAnimationFrame(tick);
      };

      micRafRef.current = window.requestAnimationFrame(tick);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setMicError('Microphone access was denied. Allow microphone permission in your browser to run this test.');
      } else if (error instanceof DOMException && error.name === 'NotFoundError') {
        setMicError('No microphone device was found on this laptop.');
      } else {
        setMicError('Unable to start microphone test. Check that no other app is locking the microphone.');
      }
      stopMicTest();
    }
  };

  useEffect(() => {
    return () => {
      stopSpeakerTest();
      stopMicTest();
    };
  }, [stopSpeakerTest, stopMicTest]);

  const HeadingTag = headingLevel;

  return (
    <div className="space-y-4">
      <div>
        <HeadingTag
          className={
            headingLevel === 'h1'
              ? 'font-heading text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl'
              : 'font-heading text-xl font-bold tracking-tight text-slate-900 dark:text-white'
          }
        >
          Speaker & Microphone Test
        </HeadingTag>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Check left and right laptop speakers independently using generated test tones, then verify your microphone input level in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">01. Speakers</h3>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Click each button below to play a short tone (1.5 seconds). Confirm there is no distortion, crackling, or dead speaker channel.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => void playTone('left')}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${
                  activeChannel === 'left'
                    ? 'border-orange-500 bg-orange-500 text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Left</span>
              </button>

              <button
                type="button"
                onClick={() => void playTone('right')}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${
                  activeChannel === 'right'
                    ? 'border-orange-500 bg-orange-500 text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Right</span>
              </button>

              <button
                type="button"
                onClick={() => void playTone('stereo')}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium transition-colors ${
                  activeChannel === 'stereo'
                    ? 'border-orange-500 bg-orange-500 text-white'
                    : 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Stereo</span>
              </button>
            </div>

            {activeChannel && (
              <div className="mt-4 flex items-center justify-between rounded-lg border border-orange-500/30 bg-orange-500/5 px-4 py-2.5 text-sm text-slate-800 dark:bg-orange-500/10 dark:text-slate-200">
                <span>
                  Playing <span className="font-medium capitalize">{activeChannel}</span> test tone
                </span>
                <button
                  type="button"
                  onClick={stopSpeakerTest}
                  className="inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:underline dark:text-orange-400"
                >
                  <Square className="h-3 w-3" aria-hidden="true" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            {speakerError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                {speakerError}
              </p>
            )}
          </div>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#12151E]">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-[#161923]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">02. Microphone</h3>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Start the microphone check and speak normally. The input meter responds locally in your browser; no audio is recorded or uploaded.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {!micActive ? (
                <button
                  type="button"
                  onClick={() => void startMicTest()}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                  <span>Start Microphone Test</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopMicTest}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  <MicOff className="h-4 w-4 text-slate-600 dark:text-slate-400" aria-hidden="true" />
                  <span>Stop Microphone</span>
                </button>
              )}
            </div>

            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-xs tabular-nums text-slate-600 dark:text-slate-400">
                <span>Input level: {micActive ? `${micLevel}%` : 'Inactive'}</span>
                <span>Peak: {micPeak}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-md border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-[#0D0F14]">
                <div
                  className="h-full origin-left bg-orange-500 transition-transform duration-75"
                  style={{ transform: `scaleX(${micLevel / 100})` }}
                />
              </div>
              {micLabel && (
                <p className="text-xs text-slate-500 dark:text-slate-400">Device: {micLabel}</p>
              )}
            </div>

            {micError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
              >
                {micError}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
