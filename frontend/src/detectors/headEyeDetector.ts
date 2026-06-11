import { FaceMesh, type Results } from '@mediapipe/face_mesh';

export interface HeadPose {
  yaw: number;
  pitch: number;
  lookingSideways: boolean;
}

export class HeadEyeDetector {
  private faceMesh: FaceMesh | null = null;
  private latestResult: Results | null = null;
  private pendingResolve: ((pose: HeadPose | null) => void) | null = null;

  async initialize(): Promise<void> {
    if (this.faceMesh) {
      return;
    }

    this.faceMesh = new FaceMesh({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    this.faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    this.faceMesh.onResults((results) => {
      this.latestResult = results;
      this.pendingResolve?.(this.getHeadPose());
      this.pendingResolve = null;
    });

    await this.faceMesh.initialize();
  }

  async process(video: HTMLVideoElement): Promise<HeadPose | null> {
    if (!this.faceMesh || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      return null;
    }

    return new Promise<HeadPose | null>((resolve) => {
      this.pendingResolve = resolve;
      void this.faceMesh!.send({ image: video });
    });
  }

  getHeadPose(): HeadPose | null {
    const landmarks = this.latestResult?.multiFaceLandmarks?.[0];
    if (!landmarks) {
      return null;
    }

    const nose = landmarks[1];
    const leftEye = landmarks[33];
    const rightEye = landmarks[263];
    const forehead = landmarks[10];
    const chin = landmarks[152];

    const eyeSpan = Math.abs(rightEye.x - leftEye.x) || 0.0001;
    const yaw = (nose.x - (leftEye.x + rightEye.x) / 2) / eyeSpan;
    const pitch = (nose.y - (forehead.y + chin.y) / 2) / eyeSpan;

    // Ignore downward glances at the exam; only flag clear left/right turns.
    const lookingSideways = Math.abs(yaw) > 0.2;

    return { yaw, pitch, lookingSideways };
  }

  close(): void {
    this.faceMesh?.close();
    this.faceMesh = null;
    this.latestResult = null;
    this.pendingResolve = null;
  }
}
