import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import type { Exam, FlagEntry, StudentSession } from '../common/types';

@Injectable()
export class ExamStoreService {
  private readonly exams = new Map<string, Exam>();
  private readonly sessions = new Map<string, Map<string, StudentSession>>();

  createExam(
    title: string,
    questions: Exam['questions'],
    durationMinutes = 30,
    allowScreenShare = false,
    screenShareDisqualifySeconds = 15,
  ): Exam {
    const exam: Exam = {
      id: randomUUID().slice(0, 8),
      title,
      questions,
      durationMinutes,
      allowScreenShare,
      screenShareDisqualifySeconds,
      createdAt: new Date().toISOString(),
    };

    this.exams.set(exam.id, exam);
    this.sessions.set(exam.id, new Map());
    return exam;
  }

  getExam(examId: string): Exam | undefined {
    return this.exams.get(examId);
  }

  getExamSessions(examId: string): StudentSession[] {
    const room = this.sessions.get(examId);
    if (!room) {
      return [];
    }

    return Array.from(room.values());
  }

  upsertStudentSession(
    examId: string,
    socketId: string,
    studentName: string,
  ): StudentSession {
    if (!this.sessions.has(examId)) {
      this.sessions.set(examId, new Map());
    }

    const room = this.sessions.get(examId)!;
    const existing = Array.from(room.values()).find(
      (session) => session.studentName === studentName,
    );

    const session: StudentSession = existing ?? {
      socketId,
      studentName,
      joinedAt: new Date().toISOString(),
      totalFlagPoints: 0,
      flags: [],
    };

    session.socketId = socketId;
    room.set(socketId, session);
    return session;
  }

  recordFlag(
    examId: string,
    socketId: string,
    flag: Omit<FlagEntry, 'id' | 'timestamp'>,
  ): { session: StudentSession; flag: FlagEntry } | null {
    const room = this.sessions.get(examId);
    if (!room) {
      return null;
    }

    const session = room.get(socketId);
    if (!session) {
      return null;
    }

    const entry: FlagEntry = {
      id: randomUUID(),
      timestamp: new Date().toISOString(),
      ...flag,
    };

    session.flags.unshift(entry);
    session.totalFlagPoints += entry.points;
    return { session, flag: entry };
  }

  removeStudentSession(examId: string, socketId: string): void {
    this.sessions.get(examId)?.delete(socketId);
  }
}
