const MAP: Record<string, string> = {
  PENDING: 'bg-[#FFFBEB] text-[#B45309] border-[#FEF3C7]',
  APPROVED: 'bg-[#ECFDF5] text-[#047857] border-[#D1FAE5]',
  REJECTED: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FEE2E2]',
  NEW: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]',
  MATCHED: 'bg-[#F5F3FF] text-[#6D28D9] border-[#EDE9FE]',
  IN_PROGRESS: 'bg-[#FFF7ED] text-[#C2410C] border-[#FFEDD5]',
  CLOSED: 'bg-[#F8F9FC] text-[#64748B] border-[#E2E8F0]',
};

const LABELS: Record<string, string> = {
  PENDING: 'PENDING', APPROVED: 'APPROVED', REJECTED: 'REJECTED',
  NEW: 'NEW', MATCHED: 'MATCHED', IN_PROGRESS: 'IN OPS', CLOSED: 'CLOSED',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-[10px] font-black border uppercase tracking-wider ${MAP[status] ?? 'bg-slate-50 text-slate-600 border-slate-200'}`}>
      <span className={`w-1.5 h-1.5 mr-1.5 inline-block ${
        status === 'APPROVED' ? 'bg-[#10B981]' :
        status === 'REJECTED' ? 'bg-[#EF4444]' :
        status === 'PENDING' ? 'bg-[#F59E0B]' :
        status === 'NEW' ? 'bg-[#3B82F6]' :
        status === 'MATCHED' ? 'bg-[#8B5CF6]' :
        status === 'IN_PROGRESS' ? 'bg-[#F97316]' : 'bg-slate-400'
      }`} />
      {LABELS[status] ?? status}
    </span>
  );
}
