import { useEffect, useRef } from 'react';
import { FLAG_POINTS } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

interface VoiceDetectionOptions {
  enabled: boolean;
  stream: MediaStream | null;
  onFlag?: (type: string, message: string, points: number) => void;
}

const VOICE_THRESHOLD = 0.018;
const VOICE_SAMPLES_REQUIRED = 3;
const SAMPLE_INTERVAL_MS = 400;

export function useVoiceDetection({ enabled, stream, onFlag }: VoiceDetectionOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);
  const voiceStreak = useRef(0);

  useEffect(() => {
    if (!enabled || !stream) {
      return;
    }

    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    const timeDomain = new Uint8Array(analyser.fftSize);
    let active = true;
    let timer: number | undefined;

    const tick = () => {
      if (!active) {
        return;
      }

      analyser.getByteTimeDomainData(timeDomain);
      let sumSquares = 0;
      for (const sample of timeDomain) {
        const normalized = (sample - 128) / 128;
        sumSquares += normalized * normalized;
      }

      const rms = Math.sqrt(sumSquares / timeDomain.length);

      if (rms > VOICE_THRESHOLD) {
        voiceStreak.current += 1;
        if (voiceStreak.current >= VOICE_SAMPLES_REQUIRED) {
          const entry = raiseFlag(
            'VOICE_ACTIVITY',
            'User talking detected',
            FLAG_POINTS.VOICE_ACTIVITY,
          );
          if (entry) {
            onFlag?.(entry.type, entry.message, entry.points);
          }
          voiceStreak.current = 0;
        }
      } else {
        voiceStreak.current = 0;
      }

      timer = window.setTimeout(tick, SAMPLE_INTERVAL_MS);
    };

    void audioContext.resume();
    timer = window.setTimeout(tick, SAMPLE_INTERVAL_MS);

    return () => {
      active = false;
      if (timer) {
        window.clearTimeout(timer);
      }
      source.disconnect();
      void audioContext.close();
    };
  }, [enabled, onFlag, raiseFlag, stream]);
}
