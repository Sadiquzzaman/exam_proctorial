import * as faceapi from 'face-api.js';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model';

let modelsLoaded = false;

function boxArea(box: faceapi.Box): number {
  return box.width * box.height;
}

function intersectionOverUnion(a: faceapi.Box, b: faceapi.Box): number {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);

  if (x2 <= x1 || y2 <= y1) {
    return 0;
  }

  const intersection = (x2 - x1) * (y2 - y1);
  const union = boxArea(a) + boxArea(b) - intersection;
  return union > 0 ? intersection / union : 0;
}

export async function loadFaceModels(): Promise<void> {
  if (modelsLoaded) {
    return;
  }

  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
  ]);

  modelsLoaded = true;
}

export async function detectFaces(video: HTMLVideoElement) {
  return faceapi.detectAllFaces(
    video,
    new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.45 }),
  );
}

// Ignore duplicate boxes and tiny low-confidence detections that often appear on a single person.
export function countDistinctFaces(
  detections: faceapi.FaceDetection[],
): number {
  if (detections.length <= 1) {
    return detections.length;
  }

  const sorted = [...detections].sort((left, right) => boxArea(right.box) - boxArea(left.box));
  const primary = sorted[0];
  const primaryArea = boxArea(primary.box);
  const distinct = [primary];

  for (const detection of sorted.slice(1)) {
    const area = boxArea(detection.box);
    if (area < primaryArea * 0.35) {
      continue;
    }

    if (detection.score < 0.55) {
      continue;
    }

    const overlapsPrimary = distinct.some(
      (existing) => intersectionOverUnion(existing.box, detection.box) > 0.25,
    );
    if (overlapsPrimary) {
      continue;
    }

    distinct.push(detection);
  }

  return distinct.length;
}
