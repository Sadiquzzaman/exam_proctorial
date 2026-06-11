import { getRiskTone } from '../services/flagManager';
import { useFlagStore } from '../store/flagStore';

export function RiskBadge() {
  const riskLevel = useFlagStore((state) => state.riskLevel);

  return (
    <div className={`rounded-2xl border border-white/10 p-5 ring-1 ${getRiskTone(riskLevel)}`}>
      <p className="text-sm uppercase tracking-[0.2em]">Risk level</p>
      <p className="mt-3 text-3xl font-semibold">{riskLevel}</p>
      <p className="mt-2 text-sm opacity-80">
        0-2 Normal, 3-5 Suspicious, 6-9 High Risk, 10+ Likely Cheating
      </p>
    </div>
  );
}
