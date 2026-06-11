'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PageShell } from '../components/PageShell';

export function JoinLookupPage() {
  const router = useRouter();
  const [examId, setExamId] = useState('');

  return (
    <PageShell
      title="Join exam"
      subtitle="Paste the exam code from the shareable link to continue to the webcam check screen."
    >
      <div className="max-w-xl rounded-3xl border border-white/10 bg-slate-900/70 p-6">
        <label className="block text-sm text-slate-300">
          Exam code
          <input
            value={examId}
            onChange={(event) => setExamId(event.target.value.trim())}
            className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
            placeholder="e.g. a1b2c3d4"
          />
        </label>
        <button
          type="button"
          onClick={() => examId && router.push(`/join/${examId}`)}
          className="mt-4 rounded-full bg-cyan-500 px-6 py-3 text-sm font-medium text-slate-950"
        >
          Continue
        </button>
      </div>
    </PageShell>
  );
}
