import { useFlagStore } from '../store/flagStore';

export function ActivityLog() {
  const logs = useFlagStore((state) => state.logs);

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Activity logs</h3>
        <span className="text-xs uppercase tracking-[0.2em] text-slate-400">Live</span>
      </div>
      <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
        {logs.length === 0 ? (
          <p className="text-sm text-slate-400">No suspicious activity recorded yet.</p>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-slate-100">{log.message}</p>
                <span className="rounded-full bg-rose-500/15 px-2 py-1 text-xs text-rose-200">
                  +{log.points}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {new Date(log.timestamp).toLocaleTimeString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
