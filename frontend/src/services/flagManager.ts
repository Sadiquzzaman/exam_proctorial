import type { FlagEntry, RiskLevel } from '../types';

export const FLAG_POINTS = {
  TAB_SWITCH: 1,
  WINDOW_BLUR: 1,
  FULLSCREEN_EXIT: 1,
  NO_FACE: 1,
  MULTIPLE_FACES: 3,
  LOOKING_AWAY: 1,
  LONG_LOOK_AWAY: 1,
  PHONE_DETECTED: 3,
  PASTE: 2,
  COPY: 1,
  RIGHT_CLICK: 1,
  SHORTCUT: 1,
  PAGE_REFRESH: 2,
  VOICE_ACTIVITY: 2,
  IDLE: 1,
  DEVTOOLS: 2,
  SCREEN_SHARING: 10,
} as const;

export type FlagType = keyof typeof FLAG_POINTS;

const FLAG_COOLDOWN_MS: Partial<Record<FlagType, number>> = {
  NO_FACE: 4000,
  MULTIPLE_FACES: 2500,
  LOOKING_AWAY: 8000,
  LONG_LOOK_AWAY: 10000,
  PHONE_DETECTED: 5000,
  VOICE_ACTIVITY: 2500,
  IDLE: 8000,
  DEVTOOLS: 4000,
  SCREEN_SHARING: 2000,
};

const lastRaisedAt = new Map<FlagType, number>();

export function getRiskLevel(points: number): RiskLevel {
  if (points >= 10) return 'Likely Cheating';
  if (points >= 6) return 'High Risk';
  if (points >= 3) return 'Suspicious';
  return 'Normal';
}

export function getRiskTone(level: RiskLevel): string {
  switch (level) {
    case 'Likely Cheating':
      return 'bg-rose-500/15 text-rose-200 ring-rose-400/30';
    case 'High Risk':
      return 'bg-orange-500/15 text-orange-200 ring-orange-400/30';
    case 'Suspicious':
      return 'bg-amber-500/15 text-amber-200 ring-amber-400/30';
    default:
      return 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30';
  }
}

export function createFlagEntry(
  type: FlagType,
  message: string,
  points?: number,
): FlagEntry {
  return {
    id: crypto.randomUUID(),
    type,
    message,
    points: points ?? FLAG_POINTS[type],
    timestamp: new Date().toISOString(),
  };
}

export function shouldRaiseFlag(type: FlagType): boolean {
  const cooldown = FLAG_COOLDOWN_MS[type] ?? 1500;
  const now = Date.now();
  const last = lastRaisedAt.get(type) ?? 0;

  if (now - last < cooldown) {
    return false;
  }

  lastRaisedAt.set(type, now);
  return true;
}

export function resetFlagCooldowns(): void {
  lastRaisedAt.clear();
}
