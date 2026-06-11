'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PageShell } from '../components/PageShell';
import { createExam } from '../services/api';
import type { McqQuestion } from '../types';

function createId() {
  return crypto.randomUUID().slice(0, 8);
}

function createBlankQuestion(): McqQuestion {
  return {
    id: createId(),
    text: '',
    options: [
      { id: createId(), text: '' },
      { id: createId(), text: '' },
    ],
  };
}

export function CreateExamPage() {
  const [title, setTitle] = useState('Sample Proctored Exam');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [allowScreenShare, setAllowScreenShare] = useState(false);
  const [screenShareDisqualifySeconds, setScreenShareDisqualifySeconds] = useState(15);
  const [questions, setQuestions] = useState<McqQuestion[]>([createBlankQuestion()]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdLink, setCreatedLink] = useState('');
  const [createdExamId, setCreatedExamId] = useState('');

  const updateQuestion = (questionId: string, value: string) => {
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId ? { ...question, text: value } : question,
      ),
    );
  };

  const updateOption = (questionId: string, optionId: string, value: string) => {
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: question.options.map((option) =>
                option.id === optionId ? { ...option, text: value } : option,
              ),
            }
          : question,
      ),
    );
  };

  const addQuestion = () => {
    setQuestions((current) => [...current, createBlankQuestion()]);
  };

  const addOption = (questionId: string) => {
    setQuestions((current) =>
      current.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: [...question.options, { id: createId(), text: '' }],
            }
          : question,
      ),
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const cleanedQuestions = questions
        .map((question) => ({
          ...question,
          text: question.text.trim(),
          options: question.options
            .map((option) => ({ ...option, text: option.text.trim() }))
            .filter((option) => option.text),
        }))
        .filter((question) => question.text && question.options.length >= 2);

      const exam = await createExam({
        title: title.trim(),
        questions: cleanedQuestions,
        durationMinutes,
        allowScreenShare,
        screenShareDisqualifySeconds,
      });
      const joinLink = `${window.location.origin}/join/${exam.id}`;
      setCreatedExamId(exam.id);
      setCreatedLink(joinLink);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to create exam.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell
      title="Create exam"
      subtitle="Build a lightweight MCQ exam and generate a random join link stored in memory on the backend."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
          <label className="block text-sm text-slate-300">
            Exam title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
              required
            />
          </label>
          <label className="mt-4 block text-sm text-slate-300">
            Duration (minutes)
            <input
              type="number"
              min={5}
              max={180}
              value={durationMinutes}
              onChange={(event) => setDurationMinutes(Number(event.target.value))}
              className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
            />
          </label>
          <label className="mt-4 flex items-center gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={allowScreenShare}
              onChange={(event) => setAllowScreenShare(event.target.checked)}
              className="h-4 w-4 accent-cyan-400"
            />
            Allow screen sharing during the exam
          </label>
          {!allowScreenShare && (
            <label className="mt-4 block text-sm text-slate-300">
              Disqualify after screen sharing (seconds)
              <input
                type="number"
                min={5}
                max={120}
                value={screenShareDisqualifySeconds}
                onChange={(event) =>
                  setScreenShareDisqualifySeconds(Number(event.target.value))
                }
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
              />
            </label>
          )}
        </div>

        {questions.map((question, index) => (
          <div key={question.id} className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <label className="block text-sm text-slate-300">
              Question {index + 1}
              <input
                value={question.text}
                onChange={(event) => updateQuestion(question.id, event.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
                required
              />
            </label>
            <div className="mt-4 space-y-3">
              {question.options.map((option, optionIndex) => (
                <input
                  key={option.id}
                  value={option.text}
                  onChange={(event) => updateOption(question.id, option.id, event.target.value)}
                  placeholder={`Option ${optionIndex + 1}`}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-cyan-400/40 focus:ring"
                  required
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => addOption(question.id)}
              className="mt-4 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-200"
            >
              Add option
            </button>
          </div>
        ))}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addQuestion}
            className="rounded-full border border-white/10 px-5 py-3 text-sm text-slate-200"
          >
            Add question
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-cyan-500 px-6 py-3 text-sm font-medium text-slate-950 disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create exam'}
          </button>
        </div>

        {error && <p className="text-sm text-rose-300">{error}</p>}
        {createdLink && (
          <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 p-5 text-sm text-emerald-100">
            <p>
              Student link:{' '}
              <Link href={createdLink.replace(window.location.origin, '')}>{createdLink}</Link>
            </p>
            <p className="mt-2">
              Monitor link: <Link href={`/monitor/${createdExamId}`}>Open live monitor</Link>
            </p>
          </div>
        )}
      </form>
    </PageShell>
  );
}
