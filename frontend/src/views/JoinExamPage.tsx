'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../components/PageShell';
import { WebcamPreview } from '../components/WebcamPreview';
import { getExam } from '../services/api';
import { useExamSessionStore } from '../store/examSessionStore';
import type { Exam } from '../types';

export function JoinExamPage() {
  const params = useParams();
  const examId = typeof params.examId === 'string' ? params.examId : '';
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [studentName, setStudentName] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const setSession = useExamSessionStore((state) => state.setSession);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadExam = async () => {
      try {
        const loadedExam = await getExam(examId);
        setExam(loadedExam);
      } catch {
        setError('Exam not found.');
      } finally {
        setLoading(false);
      }
    };

    void loadExam();
  }, [examId]);

  const enableCamera = async () => {
    setError('');
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch {
      setError('Webcam access is required before entering the exam.');
    }
  };

  const startExam = async () => {
    if (!studentName.trim()) {
      setError('Enter your name before starting.');
      return;
    }

    if (!stream) {
      setError('Enable webcam access before starting the exam.');
      return;
    }

    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Fullscreen may be blocked by the browser; the exam still starts.
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setSession(studentName.trim(), stream);
    router.push(`/exam/${examId}`);
  };

  if (loading) {
    return <PageShell title="Join exam" subtitle="Loading exam details..." />;
  }

  if (!exam) {
    return (
      <PageShell title="Join exam" subtitle="The exam link is invalid or has expired.">
        <p className="text-rose-300">{error || 'Exam not found.'}</p>
      </PageShell>
    );
  }

  return (
    <PageShell
      title={exam.title}
      subtitle="Enter your name and enable your webcam before entering the fullscreen exam room."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
          <label className="block text-sm text-slate-300">
            Student name
            <input
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
              placeholder="Your full name"
            />
          </label>
          <button
            type="button"
            onClick={() => void enableCamera()}
            className="mt-4 rounded-full border border-white/10 px-5 py-3 text-sm text-slate-200"
          >
            Enable webcam
          </button>
          <button
            type="button"
            onClick={() => void startExam()}
            className="mt-4 ml-3 rounded-full bg-cyan-500 px-6 py-3 text-sm font-medium text-slate-950"
          >
            Enter exam
          </button>
          {error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
        </div>
        <WebcamPreview videoRef={videoRef} stream={stream} />
      </div>
    </PageShell>
  );
}
