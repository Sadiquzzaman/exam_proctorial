import { useEffect } from 'react';
import { FLAG_POINTS } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

interface IdleDetectionOptions {
  enabled: boolean;
  idleMs?: number;
  onFlag?: (type: string, message: string, points: number) => void;
}

export function useIdleDetection({
  enabled,
  idleMs = 45000,
  onFlag,
}: IdleDetectionOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let lastActivity = Date.now();
    let timer: number | undefined;

    const markActive = () => {
      lastActivity = Date.now();
    };

    const tick = () => {
      if (Date.now() - lastActivity >= idleMs) {
        const entry = raiseFlag('IDLE', 'Student idle for too long', FLAG_POINTS.IDLE);
        if (entry) {
          onFlag?.(entry.type, entry.message, entry.points);
        }
        lastActivity = Date.now();
      }

      timer = window.setTimeout(tick, 5000);
    };

    window.addEventListener('mousemove', markActive);
    window.addEventListener('keydown', markActive);
    window.addEventListener('click', markActive);
    timer = window.setTimeout(tick, 5000);

    return () => {
      if (timer) {
        window.clearTimeout(timer);
      }
      window.removeEventListener('mousemove', markActive);
      window.removeEventListener('keydown', markActive);
      window.removeEventListener('click', markActive);
    };
  }, [enabled, idleMs, onFlag, raiseFlag]);
}
