import { useCallback, useEffect, useState } from 'react';

export function useExamFullscreen(active: boolean) {
  const [needsFullscreen, setNeedsFullscreen] = useState(
    () => active && !document.fullscreenElement,
  );

  useEffect(() => {
    if (!active) {
      setNeedsFullscreen(false);
      return;
    }

    const syncFullscreenState = () => {
      setNeedsFullscreen(!document.fullscreenElement);
    };

    syncFullscreenState();
    document.addEventListener('fullscreenchange', syncFullscreenState);
    window.addEventListener('focus', syncFullscreenState);
    document.addEventListener('visibilitychange', syncFullscreenState);

    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreenState);
      window.removeEventListener('focus', syncFullscreenState);
      document.removeEventListener('visibilitychange', syncFullscreenState);
    };
  }, [active]);

  const restoreFullscreen = useCallback(async () => {
    if (!active || document.fullscreenElement) {
      return;
    }

    try {
      await document.documentElement.requestFullscreen();
      setNeedsFullscreen(false);
    } catch {
      setNeedsFullscreen(true);
    }
  }, [active]);

  return { needsFullscreen, restoreFullscreen };
}
