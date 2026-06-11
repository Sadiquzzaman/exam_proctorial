import type { Exam, McqQuestion } from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '';

export interface CreateExamPayload {
  title: string;
  questions: McqQuestion[];
  durationMinutes?: number;
  allowScreenShare?: boolean;
  screenShareDisqualifySeconds?: number;
}

export async function createExam(payload: CreateExamPayload): Promise<Exam> {
  const response = await fetch(`${API_BASE}/api/exams`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error ?? 'Failed to create exam.');
  }

  return response.json();
}

export async function getExam(examId: string): Promise<Exam> {
  const response = await fetch(`${API_BASE}/api/exams/${examId}`);

  if (!response.ok) {
    throw new Error('Exam not found.');
  }

  return response.json();
}

export async function getExamSessions(examId: string) {
  const response = await fetch(`${API_BASE}/api/exams/${examId}/sessions`);

  if (!response.ok) {
    throw new Error('Unable to load exam sessions.');
  }

  return response.json();
}
