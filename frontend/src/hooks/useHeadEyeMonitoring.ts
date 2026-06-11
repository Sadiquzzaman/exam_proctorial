import { useEffect, useRef } from 'react';
import { HeadEyeDetector } from '../detectors/headEyeDetector';
import { FLAG_POINTS } from '../services/flagManager';
import { markFaceSeen, markSidewaysSignal } from '../services/gazeState';
import { isVideoFrameReady } from '../services/webcam';
import { useFlagStore } from '../store/flagStore';

interface HeadEyeMonitoringOptions {
  enabled: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onFlag?: (type: string, message: string, points: number) => void;
}

const SIDEWAYS_FLAG_MS = 2500;
const LONG_SIDEWAYS_FLAG_MS = 7000;
const SAMPLE_INTERVAL_MS = 900;

export function useHeadEyeMonitoring({
  enabled,
  videoRef,
  onFlag,
}: HeadEyeMonitoringOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);
  const sidewaysSince = useRef<number | null>(null);
  const shortFlagged = useRef(false);
  const longFlagged = useRef(false);
  const lastYaw = useRef(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const detector = new HeadEyeDetector();
    let active = true;
    let timer: number | undefined;

    const run = async () => {
      try {
        await detector.initialize();
      } catch {
        return;
      }

      const tick = async () => {
        if (!active) {
          return;
        }

        const video = videoRef.current;
        if (!video || !isVideoFrameReady(video)) {
          timer = window.setTimeout(tick, 500);
          return;
        }

        try {
          const pose = await detector.process(video);

          if (pose) {
            markFaceSeen();
            lastYaw.current = pose.yaw;
          } else if (Math.abs(lastYaw.current) > 0.18) {
            markSidewaysSignal();
          }

          if (pose?.lookingSideways) {
            markSidewaysSignal();

            if (sidewaysSince.current === null) {
              sidewaysSince.current = Date.now();
              shortFlagged.current = false;
              longFlagged.current = false;
            }

            const sidewaysDuration = Date.now() - sidewaysSince.current;

            if (!longFlagged.current && sidewaysDuration >= LONG_SIDEWAYS_FLAG_MS) {
              const entry = raiseFlag(
                'LONG_LOOK_AWAY',
                'Head turned away from camera for too long',
                FLAG_POINTS.LONG_LOOK_AWAY,
              );
              if (entry) {
                onFlag?.(entry.type, entry.message, entry.points);
              }
              longFlagged.current = true;
              shortFlagged.current = true;
            } else if (!shortFlagged.current && sidewaysDuration >= SIDEWAYS_FLAG_MS) {
              const entry = raiseFlag(
                'LOOKING_AWAY',
                'Looking sideways away from camera',
                FLAG_POINTS.LOOKING_AWAY,
              );
              if (entry) {
                onFlag?.(entry.type, entry.message, entry.points);
              }
              shortFlagged.current = true;
            }
          } else {
            sidewaysSince.current = null;
            shortFlagged.current = false;
            longFlagged.current = false;
          }
        } catch {
          // Keep polling until MediaPipe can read frames.
        }

        timer = window.setTimeout(tick, SAMPLE_INTERVAL_MS);
      };

      void tick();
    };

    void run();

    return () => {
      active = false;
      if (timer) {
        window.clearTimeout(timer);
      }
      detector.close();
    };
  }, [enabled, onFlag, raiseFlag, videoRef]);
}
