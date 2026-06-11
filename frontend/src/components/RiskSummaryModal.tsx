import type { FlagEntry, RiskLevel } from '../types';

interface RiskSummaryModalProps {
  open: boolean;
  studentName: string;
  totalPoints: number;
  riskLevel: RiskLevel;
  logs: FlagEntry[];
  onClose: () => void;
}

export function RiskSummaryModal({
  open,
  studentName,
  totalPoints,
  riskLevel,
  logs,
  onClose,
}: RiskSummaryModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Submission summary</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">{studentName}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-400">Total flag points</p>
            <p className="mt-2 text-3xl font-semibold text-white">{totalPoints}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm text-slate-400">Final risk level</p>
            <p className="mt-2 text-3xl font-semibold text-white">{riskLevel}</p>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-white">Flagged events</h3>
          <div className="mt-3 space-y-3">
            {logs.length === 0 ? (
              <p className="text-sm text-slate-400">No suspicious activity was recorded.</p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-100">{log.message}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <span className="text-rose-200">+{log.points}</span>
                </div>
              ))
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-cyan-500 px-4 py-3 font-medium text-slate-950 transition hover:bg-cyan-400"
        >
          Close summary
        </button>
      </div>
    </div>
  );
}
