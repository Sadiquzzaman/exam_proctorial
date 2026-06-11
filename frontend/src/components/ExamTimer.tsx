import { useEffect, useState } from 'react';

interface ExamTimerProps {
  durationMinutes: number;
  onExpire: () => void;
}

export function ExamTimer({ durationMinutes, onExpire }: ExamTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpire();
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [onExpire, secondsLeft]);

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');

  return (
    <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 px-5 py-4">
      <p className="text-sm uppercase tracking-[0.2em] text-cyan-200">Timer</p>
      <p className="mt-2 text-3xl font-semibold text-white">
        {minutes}:{seconds}
      </p>
    </div>
  );
}
