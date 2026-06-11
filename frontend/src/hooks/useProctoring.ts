import { useCallback } from 'react';
import { useBrowserMonitoring } from './useBrowserMonitoring';
import { useCameraMonitoring } from './useCameraMonitoring';
import { useDevToolsDetection } from './useDevToolsDetection';
import { useHeadEyeMonitoring } from './useHeadEyeMonitoring';
import { useIdleDetection } from './useIdleDetection';
import { useKeyboardMonitoring } from './useKeyboardMonitoring';
import { useObjectDetection } from './useObjectDetection';
import { useScreenSharingMonitoring } from './useScreenSharingMonitoring';
import { useVoiceDetection } from './useVoiceDetection';

interface ProctoringOptions {
  enabled: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  screenShareMonitoring: boolean;
  screenShareDisqualifySeconds: number;
  onFlag?: (type: string, message: string, points: number) => void;
  onDisqualify?: (reason: string) => void;
  onSharingChange?: (active: boolean, secondsRemaining: number | null) => void;
}

export function useProctoring({
  enabled,
  videoRef,
  stream,
  screenShareMonitoring,
  screenShareDisqualifySeconds,
  onFlag,
  onDisqualify,
  onSharingChange,
}: ProctoringOptions) {
  const handleFlag = useCallback(
    (type: string, message: string, points: number) => {
      onFlag?.(type, message, points);
    },
    [onFlag],
  );

  useCameraMonitoring({ enabled, videoRef, onFlag: handleFlag });
  useBrowserMonitoring({ enabled, onFlag: handleFlag });
  useKeyboardMonitoring({ enabled, onFlag: handleFlag });
  useHeadEyeMonitoring({ enabled, videoRef, onFlag: handleFlag });
  useObjectDetection({ enabled, videoRef, onFlag: handleFlag });
  useVoiceDetection({ enabled, stream, onFlag: handleFlag });
  useIdleDetection({ enabled, onFlag: handleFlag });
  useDevToolsDetection({ enabled, onFlag: handleFlag });
  useScreenSharingMonitoring({
    enabled: enabled && screenShareMonitoring,
    disqualifyAfterSeconds: screenShareDisqualifySeconds,
    onFlag: handleFlag,
    onDisqualify,
    onSharingChange,
  });
}
