import { useEffect } from 'react';
import { detectPhone } from '../detectors/objectDetector';
import { FLAG_POINTS } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

interface ObjectDetectionOptions {
  enabled: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onFlag?: (type: string, message: string, points: number) => void;
}

export function useObjectDetection({
  enabled,
  videoRef,
  onFlag,
}: ObjectDetectionOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    let timer: number | undefined;

    const tick = async () => {
      if (!active) {
        return;
      }

      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        timer = window.setTimeout(tick, 1500);
        return;
      }

      const phoneDetected = await detectPhone(video);
      if (phoneDetected) {
        const entry = raiseFlag(
          'PHONE_DETECTED',
          'Phone detected in webcam frame',
          FLAG_POINTS.PHONE_DETECTED,
        );
        if (entry) {
          onFlag?.(entry.type, entry.message, entry.points);
        }
      }

      timer = window.setTimeout(tick, 2500);
    };

    void tick();

    return () => {
      active = false;
      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, [enabled, onFlag, raiseFlag, videoRef]);
}
