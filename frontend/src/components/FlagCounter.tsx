import { useFlagStore } from '../store/flagStore';

export function FlagCounter() {
  const totalPoints = useFlagStore((state) => state.totalPoints);

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Live flag count</p>
      <p className="mt-3 text-4xl font-semibold text-white">{totalPoints}</p>
      <p className="mt-2 text-sm text-slate-400">Suspicious activity points accumulated during this session.</p>
    </div>
  );
}
