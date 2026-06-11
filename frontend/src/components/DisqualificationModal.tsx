interface DisqualificationModalProps {
  open: boolean;
  reason: string;
  onClose: () => void;
}

export function DisqualificationModal({ open, reason, onClose }: DisqualificationModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl border border-rose-400/30 bg-slate-900 p-6 shadow-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-rose-300">Exam disqualified</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Screen sharing violation</h2>
        <p className="mt-4 text-slate-300">{reason}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-rose-500 px-4 py-3 font-medium text-white transition hover:bg-rose-400"
        >
          Close
        </button>
      </div>
    </div>
  );
}
