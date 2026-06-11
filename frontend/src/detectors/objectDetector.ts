import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

let model: cocoSsd.ObjectDetection | null = null;

export async function loadObjectModel(): Promise<cocoSsd.ObjectDetection> {
  if (!model) {
    model = await cocoSsd.load({ base: 'lite_mobilenet_v2' });
  }

  return model;
}

export async function detectPhone(video: HTMLVideoElement): Promise<boolean> {
  const detector = await loadObjectModel();
  const predictions = await detector.detect(video);
  return predictions.some(
    (prediction) =>
      prediction.class.toLowerCase().includes('cell phone') && prediction.score >= 0.55,
  );
}
