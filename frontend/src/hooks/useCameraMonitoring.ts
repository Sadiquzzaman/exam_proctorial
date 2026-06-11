import { useEffect, useRef } from 'react';
import { countDistinctFaces, detectFaces, loadFaceModels } from '../detectors/faceDetector';
import { FLAG_POINTS } from '../services/flagManager';
import { isLikelyLookingAway, markFaceSeen } from '../services/gazeState';
import { isVideoFrameReady } from '../services/webcam';
import { useFlagStore } from '../store/flagStore';

interface CameraMonitoringOptions {
  enabled: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onFlag?: (type: string, message: string, points: number) => void;
}

export function useCameraMonitoring({
  enabled,
  videoRef,
  onFlag,
}: CameraMonitoringOptions) {
  const raiseFlag = useFlagStore((state) => state.raiseFlag);
  const noFaceStreak = useRef(0);
  const multipleFaceStreak = useRef(0);
  const awayStreak = useRef(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;
    let timer: number | undefined;

    const run = async () => {
      try {
        await loadFaceModels();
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
          const faces = await detectFaces(video);
          const distinctFaceCount = countDistinctFaces(faces);

          if (distinctFaceCount === 0) {
            multipleFaceStreak.current = 0;

            if (isLikelyLookingAway()) {
              awayStreak.current += 1;
              noFaceStreak.current = 0;

              if (awayStreak.current >= 2) {
                const entry = raiseFlag(
                  'LOOKING_AWAY',
                  'Looking away from camera',
                  FLAG_POINTS.LOOKING_AWAY,
                );
                if (entry) {
                  onFlag?.(entry.type, entry.message, entry.points);
                }
                awayStreak.current = 0;
              }
            } else {
              awayStreak.current = 0;
              noFaceStreak.current += 1;

              if (noFaceStreak.current >= 4) {
                const entry = raiseFlag('NO_FACE', 'No face detected', FLAG_POINTS.NO_FACE);
                if (entry) {
                  onFlag?.(entry.type, entry.message, entry.points);
                }
              }
            }
          } else {
            markFaceSeen();
            noFaceStreak.current = 0;
            awayStreak.current = 0;
          }

          if (distinctFaceCount > 1) {
            multipleFaceStreak.current += 1;
            if (multipleFaceStreak.current >= 3) {
              const entry = raiseFlag(
                'MULTIPLE_FACES',
                'Multiple faces detected',
                FLAG_POINTS.MULTIPLE_FACES,
              );
              if (entry) {
                onFlag?.(entry.type, entry.message, entry.points);
              }
              multipleFaceStreak.current = 0;
            }
          } else {
            multipleFaceStreak.current = 0;
          }
        } catch {
          // Keep polling until the detector can read frames.
        }

        timer = window.setTimeout(tick, 1200);
      };

      void tick();
    };

    void run();

    return () => {
      active = false;
      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, [enabled, onFlag, raiseFlag, videoRef]);
}
