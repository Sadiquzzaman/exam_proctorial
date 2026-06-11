import Link from 'next/link';

export function HomePage() {
  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-16">
      <div className="max-w-3xl">
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-300/80">AI Exam Proctoring Demo</p>
        <h1 className="mt-4 text-5xl font-semibold text-white">
          Monitor suspicious activity in real time during online exams.
        </h1>
        <p className="mt-5 text-lg text-slate-300">
          Create a demo exam, share the link, and experience browser-based proctoring with face,
          gaze, object, and behavior detection.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Link
          href="/create"
          className="rounded-3xl border border-cyan-400/20 bg-cyan-500/10 p-6 transition hover:bg-cyan-500/15"
        >
          <h2 className="text-xl font-semibold text-white">Create exam</h2>
          <p className="mt-2 text-sm text-slate-300">Build MCQ questions and generate a shareable exam link.</p>
        </Link>
        <Link
          href="/join"
          className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:bg-white/10"
        >
          <h2 className="text-xl font-semibold text-white">Join exam</h2>
          <p className="mt-2 text-sm text-slate-300">Enter your name, enable webcam access, and start the session.</p>
        </Link>
        <Link
          href="/monitor"
          className="rounded-3xl border border-indigo-400/20 bg-indigo-500/10 p-6 transition hover:bg-indigo-500/15"
        >
          <h2 className="text-xl font-semibold text-white">Live monitor</h2>
          <p className="mt-2 text-sm text-slate-300">Watch student sessions and incoming flags in real time.</p>
        </Link>
      </div>
    </div>
  );
}
