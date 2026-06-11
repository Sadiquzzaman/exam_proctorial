'use client';

import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityLog } from '../components/ActivityLog';
import { DisqualificationModal } from '../components/DisqualificationModal';
import { ExamTimer } from '../components/ExamTimer';
import { FlagCounter } from '../components/FlagCounter';
import { QuestionPanel } from '../components/QuestionPanel';
import { RiskBadge } from '../components/RiskBadge';
import { RiskSummaryModal } from '../components/RiskSummaryModal';
import { WebcamPreview } from '../components/WebcamPreview';
import { useProctoring } from '../hooks/useProctoring';
import { useExamFullscreen } from '../hooks/useExamFullscreen';
import { getExam } from '../services/api';
import { resetFlagCooldowns } from '../services/flagManager';
import { resetGazeState } from '../services/gazeState';
import { resetScreenShareMonitor } from '../services/screenShareMonitor';
import { joinExamRoom, reportFlag, submitExam } from '../services/socket';
import { useExamSessionStore } from '../store/examSessionStore';
import { useFlagStore } from '../store/flagStore';
import type { Exam } from '../types';

export function ExamPage() {
  const params = useParams();
  const examId = typeof params.examId === 'string' ? params.examId : '';
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [disqualified, setDisqualified] = useState(false);
  const [disqualifyOpen, setDisqualifyOpen] = useState(false);
  const [disqualifyReason, setDisqualifyReason] = useState('');
  const [sharingSecondsLeft, setSharingSecondsLeft] = useState<number | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const studentName = useExamSessionStore((store) => store.studentName);
  const stream = useExamSessionStore((store) => store.stream);
  const clearSession = useExamSessionStore((store) => store.clearSession);
  const totalPoints = useFlagStore((store) => store.totalPoints);
  const logs = useFlagStore((store) => store.logs);
  const riskLevel = useFlagStore((store) => store.riskLevel);
  const resetFlags = useFlagStore((store) => store.reset);

  useEffect(() => {
    resetFlags();
    resetFlagCooldowns();
    resetGazeState();
    resetScreenShareMonitor();

    const loadExam = async () => {
      try {
        const loadedExam = await getExam(examId);
        setExam(loadedExam);
      } catch {
        router.push(`/join/${examId}`);
      }
    };

    void loadExam();
  }, [examId, router, resetFlags]);

  useEffect(() => {
    if (!studentName || !stream) {
      router.push(`/join/${examId}`);
    }
  }, [examId, router, studentName, stream]);

  useEffect(() => {
    if (!studentName) {
      return;
    }

    joinExamRoom({
      examId,
      studentName,
      role: 'student',
    });
  }, [examId, studentName]);

  const handleFlag = useCallback(
    (type: string, message: string, points: number) => {
      reportFlag({ examId, type, message, points });
    },
    [examId],
  );

  const handleVideoReady = useCallback(() => {
    setVideoReady(true);
  }, []);

  const examActive = Boolean(exam && !submitted && !summaryOpen && !disqualified);
  const { needsFullscreen, restoreFullscreen } = useExamFullscreen(examActive);

  const handleExamSurfaceClick = () => {
    if (needsFullscreen) {
      void restoreFullscreen();
    }
  };

  const handleDisqualify = useCallback(
    (reason: string) => {
      if (!studentName || submitted || disqualified) {
        return;
      }

      setDisqualified(true);
      setDisqualifyReason(reason);
      setDisqualifyOpen(true);
      submitExam({
        examId,
        studentName,
        answers,
        totalFlagPoints: totalPoints,
      });
      setSubmitted(true);
    },
    [answers, disqualified, examId, studentName, submitted, totalPoints],
  );

  const handleSharingChange = useCallback((active: boolean, secondsRemaining: number | null) => {
    setSharingSecondsLeft(active ? secondsRemaining : null);
  }, []);

  useProctoring({
    enabled: Boolean(stream && exam && videoReady && !disqualified),
    videoRef,
    stream,
    screenShareMonitoring: exam ? exam.allowScreenShare !== true : false,
    screenShareDisqualifySeconds: exam?.screenShareDisqualifySeconds ?? 15,
    onFlag: handleFlag,
    onDisqualify: handleDisqualify,
    onSharingChange: handleSharingChange,
  });

  const handleAnswer = (questionId: string, optionId: string) => {
    if (disqualified) {
      return;
    }

    setAnswers((current) => ({ ...current, [questionId]: optionId }));
  };

  const handleSubmit = () => {
    if (!studentName || !exam || submitted || disqualified) {
      return;
    }

    submitExam({
      examId,
      studentName,
      answers,
      totalFlagPoints: totalPoints,
    });
    setSubmitted(true);
    setSummaryOpen(true);
  };

  const handleExpire = () => {
    handleSubmit();
  };

  if (!studentName || !stream) {
    return null;
  }

  return (
    <div className="min-h-screen px-4 py-6" onClick={handleExamSurfaceClick}>
      {sharingSecondsLeft !== null && !disqualified && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center p-4">
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-100 shadow-lg">
            Screen sharing, another app in front of the exam, or multiple displays detected.
            Resolve within {sharingSecondsLeft}s to avoid disqualification.
          </div>
        </div>
      )}
      {needsFullscreen && !disqualified && (
        <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center p-4">
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/15 px-4 py-3 text-sm text-amber-100 shadow-lg">
            Click anywhere on the exam page to return to fullscreen.
          </div>
        </div>
      )}
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Exam session</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">
              {exam?.title ?? 'Loading exam...'}
            </h1>
            <p className="mt-2 text-slate-300">Student: {studentName}</p>
          </div>
          {exam ? (
            <>
              <ExamTimer durationMinutes={exam.durationMinutes} onExpire={handleExpire} />
              <QuestionPanel questions={exam.questions} answers={answers} onAnswer={handleAnswer} />
              <button
                type="button"
                onClick={handleSubmit}
                disabled={disqualified}
                className="w-full rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit exam
              </button>
            </>
          ) : (
            <p className="text-sm text-slate-400">Loading questions...</p>
          )}
        </section>

        <aside className="space-y-6">
          <WebcamPreview
            videoRef={videoRef}
            stream={stream}
            onReady={handleVideoReady}
          />
          <FlagCounter />
          <RiskBadge />
          <ActivityLog />
        </aside>
      </div>

      <DisqualificationModal
        open={disqualifyOpen}
        reason={disqualifyReason}
        onClose={() => {
          setDisqualifyOpen(false);
          clearSession();
          router.push('/');
        }}
      />

      <RiskSummaryModal
        open={summaryOpen}
        studentName={studentName}
        totalPoints={totalPoints}
        riskLevel={riskLevel}
        logs={logs}
        onClose={() => {
          setSummaryOpen(false);
          clearSession();
          router.push('/');
        }}
      />
    </div>
  );
}
