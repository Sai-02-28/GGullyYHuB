const MAP: Record<string, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  NEW: 'bg-blue-50 text-blue-700 border-blue-200',
  MATCHED: 'bg-violet-50 text-violet-700 border-violet-200',
  IN_PROGRESS: 'bg-orange-50 text-orange-700 border-orange-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};
const LABELS: Record<string, string> = {
  PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected',
  NEW: 'New', MATCHED: 'Matched', IN_PROGRESS: 'In Progress', CLOSED: 'Closed',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 text-xs font-semibold border ${MAP[status] ?? 'bg-slate-100 text-slate-600 border-slate-200'}`}>
      <span className={`w-1.5 h-1.5 mr-1.5 inline-block ${
        status === 'APPROVED' ? 'bg-emerald-500' :
        status === 'REJECTED' ? 'bg-red-500' :
        status === 'PENDING' ? 'bg-amber-500' :
        status === 'NEW' ? 'bg-blue-500' :
        status === 'MATCHED' ? 'bg-violet-500' :
        status === 'IN_PROGRESS' ? 'bg-orange-500' : 'bg-slate-400'
      }`} />
      {LABELS[status] ?? status}
    </span>
  );
}
