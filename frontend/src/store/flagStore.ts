import { create } from 'zustand';
import {
  createFlagEntry,
  getRiskLevel,
  shouldRaiseFlag,
  type FlagType,
} from '../services/flagManager';
import type { FlagEntry, RiskLevel } from '../types';

interface FlagStore {
  totalPoints: number;
  logs: FlagEntry[];
  riskLevel: RiskLevel;
  raiseFlag: (
    type: FlagType,
    message: string,
    points?: number,
    force?: boolean,
  ) => FlagEntry | null;
  reset: () => void;
}

export const useFlagStore = create<FlagStore>((set, get) => ({
  totalPoints: 0,
  logs: [],
  riskLevel: 'Normal',
  raiseFlag: (type, message, points, force = false) => {
    if (!force && !shouldRaiseFlag(type)) {
      return null;
    }

    const entry = createFlagEntry(type, message, points);
    const totalPoints = get().totalPoints + entry.points;

    set({
      totalPoints,
      logs: [entry, ...get().logs].slice(0, 100),
      riskLevel: getRiskLevel(totalPoints),
    });

    return entry;
  },
  reset: () =>
    set({
      totalPoints: 0,
      logs: [],
      riskLevel: 'Normal',
    }),
}));
