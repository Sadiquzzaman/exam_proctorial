import { useEffect } from 'react';
import { FLAG_POINTS } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

interface BrowserMonitoringOptions {
  enabled: boolean;
  onFlag?: (type: string, message: string, points: number) => void;
}

export function useBrowserMonitoring({ enabled, onFlag }: BrowserMonitoringOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const report = (type: keyof typeof FLAG_POINTS, message: string) => {
      const entry = raiseFlag(type, message, FLAG_POINTS[type]);
      if (entry) {
        onFlag?.(entry.type, entry.message, entry.points);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        report('TAB_SWITCH', 'Tab switched');
      }
    };

    const handleBlur = () => {
      report('WINDOW_BLUR', 'Window lost focus');
    };

    const handleFullscreen = () => {
      if (!document.fullscreenElement) {
        report('FULLSCREEN_EXIT', 'Fullscreen exited');
      }
    };

    const navigationEntry = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;

    if (navigationEntry?.type === 'reload') {
      report('PAGE_REFRESH', 'Page refreshed');
    }

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('fullscreenchange', handleFullscreen);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('fullscreenchange', handleFullscreen);
    };
  }, [enabled, onFlag, raiseFlag]);
}
