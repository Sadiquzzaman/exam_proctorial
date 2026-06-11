'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PageShell } from '../components/PageShell';
import { getExam } from '../services/api';
import {
  connectSocket,
  type FlagUpdatePayload,
  joinExamRoom,
  type MonitorStatePayload,
} from '../services/socket';
import type { Exam, StudentSession } from '../types';

export function MonitorPage() {
  const params = useParams();
  const examId = typeof params.examId === 'string' ? params.examId : '';
  const [exam, setExam] = useState<Exam | null>(null);
  const [sessions, setSessions] = useState<StudentSession[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!examId) {
      return;
    }

    const loadExam = async () => {
      try {
        const loadedExam = await getExam(examId);
        setExam(loadedExam);
      } catch {
        setError('Exam not found.');
      }
    };

    void loadExam();
  }, [examId]);

  useEffect(() => {
    if (!examId) {
      return;
    }

    const socket = connectSocket();
    joinExamRoom({ examId, role: 'monitor' });

    const handleState = (payload: MonitorStatePayload) => {
      setSessions(payload.sessions);
    };

    const handleJoined = (session: StudentSession) => {
      setSessions((current) => {
        const others = current.filter((item) => item.studentName !== session.studentName);
        return [session, ...others];
      });
    };

    const handleFlag = (payload: FlagUpdatePayload) => {
      setSessions((current) =>
        current.map((session) =>
          session.socketId === payload.session.socketId ? payload.session : session,
        ),
      );
    };

    const handleLeft = ({ socketId }: { socketId: string }) => {
      setSessions((current) => current.filter((session) => session.socketId !== socketId));
    };

    socket.on('monitor:state', handleState);
    socket.on('session:joined', handleJoined);
    socket.on('flag:update', handleFlag);
    socket.on('session:left', handleLeft);

    return () => {
      socket.off('monitor:state', handleState);
      socket.off('session:joined', handleJoined);
      socket.off('flag:update', handleFlag);
      socket.off('session:left', handleLeft);
    };
  }, [examId]);

  return (
    <PageShell
      title={exam?.title ?? 'Live monitor'}
      subtitle="Watch active student sessions and incoming suspicious activity flags in real time."
    >
      {error && <p className="text-rose-300">{error}</p>}
      {!examId && (
        <p className="text-slate-300">
          Open this page from an exam link such as `/monitor/&lt;exam-id&gt;`.
        </p>
      )}
      <div className="grid gap-4">
        {sessions.length === 0 ? (
          <p className="text-slate-400">Waiting for students to join...</p>
        ) : (
          sessions.map((session) => (
            <div
              key={session.socketId}
              className="rounded-3xl border border-white/10 bg-slate-900/70 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-white">{session.studentName}</h2>
                  <p className="text-sm text-slate-400">
                    Joined {new Date(session.joinedAt).toLocaleTimeString()}
                  </p>
                </div>
                <div className="rounded-full bg-rose-500/15 px-4 py-2 text-sm text-rose-200">
                  {session.totalFlagPoints} flag points
                </div>
              </div>
              <div className="mt-4 space-y-2">
                {session.flags.slice(0, 5).map((flag) => (
                  <div
                    key={flag.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
                  >
                    <span>{flag.message}</span>
                    <span className="text-rose-200">+{flag.points}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </PageShell>
  );
}
