import { useEffect } from 'react';
import { FLAG_POINTS } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

interface KeyboardMonitoringOptions {
  enabled: boolean;
  onFlag?: (type: string, message: string, points: number) => void;
}

export function useKeyboardMonitoring({ enabled, onFlag }: KeyboardMonitoringOptions) {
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

    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const ctrl = event.ctrlKey || event.metaKey;

      if (ctrl && key === 'c') {
        report('SHORTCUT', 'Ctrl+C shortcut blocked');
        event.preventDefault();
      }

      if (ctrl && key === 'v') {
        report('PASTE', 'Paste attempt detected');
        event.preventDefault();
      }

      if (ctrl && key === 't') {
        report('SHORTCUT', 'Ctrl+T shortcut blocked');
        event.preventDefault();
      }

      if (key === 'f12') {
        report('SHORTCUT', 'F12 shortcut blocked');
        event.preventDefault();
      }
    };

    const handleCopy = () => {
      report('COPY', 'Copy attempt detected');
    };

    const handlePaste = () => {
      report('PASTE', 'Paste attempt detected');
    };

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault();
      report('RIGHT_CLICK', 'Right-click blocked');
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('copy', handleCopy);
    window.addEventListener('paste', handlePaste);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('copy', handleCopy);
      window.removeEventListener('paste', handlePaste);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [enabled, onFlag, raiseFlag]);
}
