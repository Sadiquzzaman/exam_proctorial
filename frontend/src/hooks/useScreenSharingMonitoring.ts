import { useEffect, useRef } from 'react';
import { FLAG_POINTS } from '../services/flagManager';
import {
  hasMultipleDisplays,
  requestDisplayEnvironmentAccess,
} from '../services/displayEnvironment';
import {
  initScreenShareMonitor,
  isScreenSharingActive,
  subscribeScreenShare,
} from '../services/screenShareMonitor';
import { useFlagStore } from '../store/flagStore';

interface ScreenSharingMonitoringOptions {
  enabled: boolean;
  disqualifyAfterSeconds: number;
  onFlag?: (type: string, message: string, points: number) => void;
  onDisqualify?: (reason: string) => void;
  onSharingChange?: (active: boolean, secondsRemaining: number | null) => void;
}

const POLL_INTERVAL_MS = 1000;

function isAwayFromExamTab(): boolean {
  return document.hidden || !document.hasFocus();
}

function getViolationReason(
  browserShare: boolean,
  awayFromExam: boolean,
  multipleDisplays: boolean,
): string {
  if (browserShare) {
    return 'Screen sharing detected in the exam browser';
  }

  if (multipleDisplays) {
    return 'Multiple displays detected during a restricted exam';
  }

  if (awayFromExam) {
    return 'Exam tab inactive while presenting or using another app';
  }

  return 'Screen sharing or external presentation detected';
}

export function useScreenSharingMonitoring({
  enabled,
  disqualifyAfterSeconds,
  onFlag,
  onDisqualify,
  onSharingChange,
}: ScreenSharingMonitoringOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);
  const violationSince = useRef<number | null>(null);
  const disqualified = useRef(false);
  const onFlagRef = useRef(onFlag);
  const onDisqualifyRef = useRef(onDisqualify);
  const onSharingChangeRef = useRef(onSharingChange);

  onFlagRef.current = onFlag;
  onDisqualifyRef.current = onDisqualify;
  onSharingChangeRef.current = onSharingChange;

  useEffect(() => {
    if (!enabled) {
      violationSince.current = null;
      disqualified.current = false;
      onSharingChangeRef.current?.(false, null);
      return;
    }

    initScreenShareMonitor();
    void requestDisplayEnvironmentAccess();

    const disqualifyAfterMs = Math.max(5, disqualifyAfterSeconds) * 1000;

    const syncViolationState = async () => {
      if (disqualified.current) {
        return;
      }

      const browserShare = isScreenSharingActive();
      const awayFromExam = isAwayFromExamTab();
      const multipleDisplays = await hasMultipleDisplays();
      const violationActive = browserShare || awayFromExam || multipleDisplays;

      if (!violationActive) {
        violationSince.current = null;
        onSharingChangeRef.current?.(false, null);
        return;
      }

      const reason = getViolationReason(browserShare, awayFromExam, multipleDisplays);

      if (violationSince.current === null) {
        violationSince.current = Date.now();
        const entry = raiseFlag('SCREEN_SHARING', reason, FLAG_POINTS.SCREEN_SHARING, true);
        if (entry) {
          onFlagRef.current?.(entry.type, entry.message, entry.points);
        }
      }

      const elapsed = Date.now() - (violationSince.current ?? Date.now());
      const remaining = Math.max(0, Math.ceil((disqualifyAfterMs - elapsed) / 1000));
      onSharingChangeRef.current?.(true, remaining);

      if (elapsed >= disqualifyAfterMs) {
        disqualified.current = true;
        const entry = raiseFlag(
          'SCREEN_SHARING',
          'Disqualified for screen sharing or external presentation',
          FLAG_POINTS.SCREEN_SHARING,
          true,
        );
        if (entry) {
          onFlagRef.current?.(entry.type, entry.message, entry.points);
        }
        onDisqualifyRef.current?.(`${reason} for more than ${disqualifyAfterSeconds} seconds.`);
        return;
      }

      const entry = raiseFlag('SCREEN_SHARING', reason, FLAG_POINTS.SCREEN_SHARING);
      if (entry) {
        onFlagRef.current?.(entry.type, entry.message, entry.points);
      }
    };

    const unsubscribe = subscribeScreenShare(() => {
      void syncViolationState();
    });

    const handleVisibility = () => {
      void syncViolationState();
    };

    const timer = window.setInterval(() => {
      void syncViolationState();
    }, POLL_INTERVAL_MS);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    void syncViolationState();

    return () => {
      window.clearInterval(timer);
      unsubscribe();
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
      violationSince.current = null;
      disqualified.current = false;
    };
  }, [disqualifyAfterSeconds, enabled, raiseFlag]);
}
