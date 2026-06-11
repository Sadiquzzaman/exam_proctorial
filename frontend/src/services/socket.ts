import { io, type Socket } from 'socket.io-client';
import type { FlagEntry, StudentSession } from '../types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:10000';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: false,
    });
  }

  return socket;
}

export function connectSocket(): Socket {
  const client = getSocket();
  if (!client.connected) {
    client.connect();
  }
  return client;
}

export function disconnectSocket(): void {
  socket?.disconnect();
}

export function joinExamRoom(payload: {
  examId: string;
  studentName?: string;
  role?: 'student' | 'monitor';
}) {
  const client = connectSocket();
  client.emit('exam:join', payload);
  return client;
}

export function reportFlag(payload: {
  examId: string;
  type: string;
  message: string;
  points: number;
}) {
  connectSocket().emit('flag:report', payload);
}

export function submitExam(payload: {
  examId: string;
  studentName: string;
  answers: Record<string, string>;
  totalFlagPoints: number;
}) {
  connectSocket().emit('exam:submit', payload);
}

export type MonitorStatePayload = {
  sessions: StudentSession[];
};

export type FlagUpdatePayload = {
  session: StudentSession;
  flag: FlagEntry;
};
