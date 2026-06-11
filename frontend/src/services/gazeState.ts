let lastSidewaysAt = 0;
let lastFaceSeenAt = 0;

export function markFaceSeen(): void {
  lastFaceSeenAt = Date.now();
}

export function markSidewaysSignal(): void {
  lastSidewaysAt = Date.now();
}

export function isLikelyLookingAway(): boolean {
  return Date.now() - lastSidewaysAt < 8000;
}

export function resetGazeState(): void {
  lastSidewaysAt = 0;
  lastFaceSeenAt = 0;
}
