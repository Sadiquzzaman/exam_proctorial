export interface McqOption {
  id: string;
  text: string;
}

export interface McqQuestion {
  id: string;
  text: string;
  options: McqOption[];
  correctOptionId?: string;
}

export interface Exam {
  id: string;
  title: string;
  questions: McqQuestion[];
  durationMinutes: number;
  allowScreenShare: boolean;
  screenShareDisqualifySeconds: number;
  createdAt: string;
}

export interface FlagEntry {
  id: string;
  type: string;
  message: string;
  points: number;
  timestamp: string;
}

export type RiskLevel = 'Normal' | 'Suspicious' | 'High Risk' | 'Likely Cheating';

export interface StudentSession {
  socketId: string;
  studentName: string;
  joinedAt: string;
  totalFlagPoints: number;
  flags: FlagEntry[];
}
