import { useEffect } from 'react';
import { FLAG_POINTS } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

interface DevToolsDetectionOptions {
  enabled: boolean;
  onFlag?: (type: string, message: string, points: number) => void;
}

export function useDevToolsDetection({ enabled, onFlag }: DevToolsDetectionOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let timer: number | undefined;

    const tick = () => {
      const widthGap = window.outerWidth - window.innerWidth;
      const heightGap = window.outerHeight - window.innerHeight;
      const devtoolsLikely = widthGap > 160 || heightGap > 160;

      if (devtoolsLikely) {
        const entry = raiseFlag(
          'DEVTOOLS',
          'Developer tools may be open',
          FLAG_POINTS.DEVTOOLS,
        );
        if (entry) {
          onFlag?.(entry.type, entry.message, entry.points);
        }
      }

      timer = window.setTimeout(tick, 2000);
    };

    timer = window.setTimeout(tick, 2000);

    return () => {
      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, [enabled, onFlag, raiseFlag]);
}
