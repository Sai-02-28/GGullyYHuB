'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { Truck, CheckCircle2, XCircle, Search, Star, ShieldCheck, Award } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

export default function AdminLogisticsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-logistics'],
    queryFn: () => adminApi.getLogistics(),
  });

  const approve = useMutation({
    mutationFn: ({ id, approved, reason }: { id: string; approved: boolean; reason?: string }) =>
      adminApi.approveLogistics(id, approved, reason),
    onSuccess: (_, { approved }) => {
      toast(`Provider ${approved ? 'approved' : 'rejected'} successfully`, 'success');
      qc.invalidateQueries({ queryKey: ['admin-logistics'] });
      setRejectingId(null);
      setRejectReason('');
    },
    onError: () => toast('Action failed', 'error'),
  });

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const providers: any[] = (data as any)?.data ?? [];
  const filtered = providers.filter(p =>
    !search || p.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    PENDING:          { label: 'New Application', cls: 'badge-new' },
    PENDING_APPROVAL: { label: 'Awaiting Review', cls: 'badge-new' },
    APPROVED:         { label: 'Active Partner', cls: 'badge-approved' },
    REJECTED:         { label: 'Rejected', cls: 'badge-rejected' },
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-black tracking-tight" style={{ color: '#0B1D3A' }}>Logistics Providers</h1>
        <p className="text-sm mt-1 font-medium" style={{ color: '#9AA3B5' }}>Approve and manage transport providers on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Providers', value: providers.length, color: '#0B1D3A' },
          { label: 'Pending Approval', value: providers.filter(p => p.status === 'PENDING_APPROVAL' || p.status === 'PENDING').length, color: '#F5A623' },
          { label: 'Approved Active', value: providers.filter(p => p.status === 'APPROVED').length, color: '#10B981' },
          { label: 'Rejected', value: providers.filter(p => p.status === 'REJECTED').length, color: '#EF4444' },
        ].map(s => (
          <div key={s.label} className="bg-white p-5 shadow-sm border border-[#EEF1F6]">
            <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: '#9AA3B5' }}>{s.label}</p>
            <p className="text-3xl font-black mt-1" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#9AA3B5' }} />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by company, email or GST..." className="inp pl-11" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-none overflow-hidden shadow-sm" style={{ border: '1px solid #EEF1F6' }}>
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr style={{ background: '#F8F9FC' }}>
                {['Company & Verification', 'Business Profile', 'Service Capabilities', 'Fleet Details', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-[10px] uppercase tracking-widest font-black py-4 px-4 whitespace-nowrap text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(3).fill(0).map((_, i) => (
                  <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j}><div className="shim h-4 w-20" /></td>)}</tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-20" style={{ color: '#9AA3B5' }}>
                    <Truck className="w-10 h-10 mx-auto mb-3 opacity-20" />
                    <p className="font-bold">No logistics providers found</p>
                    <p className="text-xs">Try adjusting your search criteria</p>
                  </td>
                </tr>
              ) : filtered.map((p: any) => {
                const st = STATUS_MAP[p.status] ?? STATUS_MAP.PENDING_APPROVAL;
                const areas = p.sAreas?.map((sa: any) => sa.serviceArea.name) || [];
                const vTypes = p.vTypes?.map((vt: any) => vt.vehicleType.name) || [];
                
                return (
                  <tr key={p.id} className="hover:bg-[#F8F9FC]/50 transition-colors">
                    <td className="flex items-center gap-3">
                      <div className="w-10 h-10 flex-shrink-0 bg-[#0B1D3A] flex items-center justify-center overflow-hidden">
                        {p.companyLogoUrl ? (
                          <img 
                            src={p.companyLogoUrl} 
                            alt={p.companyName} 
                            className="w-full h-full object-cover"
                            onError={(e) => { (e.target as any).style.display = 'none'; (e.target as any).parentElement.innerHTML = `<span class="text-white font-black text-sm">${p.companyName[0]}</span>`; }}
                          />
                        ) : (
                          <span className="text-white font-black text-sm">{p.companyName[0]}</span>
                        )}
                      </div>
                      <div>
                        <p className="font-black text-sm uppercase tracking-tight" style={{ color: '#0B1D3A' }}>{p.companyName}</p>
                        <p className="text-[11px] font-bold" style={{ color: '#9AA3B5' }}>{p.email}</p>
                        <div className="flex gap-2 mt-1.5">
                          <div className="px-1.5 py-0.5 bg-cyan-50 text-[9px] font-black tracking-widest text-[#00BCD4]">
                            {p.onboardingReadinessScore}% READY
                          </div>
                          {p.gstNumber && (
                            <div className="px-1.5 py-0.5 bg-[#EEF1F6] text-[9px] font-black tracking-widest text-[#5A6680]">
                              GST: {p.gstNumber}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-xs font-black text-[#0B1D3A] uppercase mb-1">{p.operatingModel?.replace('_', ' ') || 'STANDARD'}</p>
                      <p className="text-[11px] font-bold" style={{ color: '#9AA3B5' }}>{p.yearsInBusiness || 0} Years Exp.</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {p.transportModes?.map((m: string) => (
                          <span key={m} className="px-1.5 py-0.5 bg-slate-50 text-[8px] font-bold text-slate-400">{m}</span>
                        ))}
                      </div>
                      {p.dispatchContactNumber && (
                        <p className="text-[10px] font-bold mt-1.5 text-[#00BCD4]">📞 {p.dispatchContactNumber}</p>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                        {areas.slice(0, 3).map((a: string) => (
                          <span key={a} className="px-2 py-0.5 bg-cyan-50 text-[#00BCD4] text-[9px] font-black uppercase tracking-wider">{a}</span>
                        ))}
                        {areas.length > 3 && (
                          <span className="px-2 py-0.5 bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-wider">+{areas.length - 3}</span>
                        )}
                        {p.operatesPanIndia && <span className="px-2 py-0.5 bg-indigo-50 text-indigo-500 text-[9px] font-black uppercase tracking-wider">PAN INDIA</span>}
                      </div>
                      <div className="flex gap-2 mt-2">
                        {p.trackingEnabled && <span title="GPS Tracking Enabled" className="w-5 h-5 bg-[#00BCD4]/10 rounded-full flex items-center justify-center text-[#00BCD4]"><ShieldCheck size={10} /></span>}
                        {p.insuranceSupported && <span title="Insurance Supported" className="w-5 h-5 bg-[#10B981]/10 rounded-full flex items-center justify-center text-[#10B981]"><Award size={10} /></span>}
                      </div>
                    </td>
                    <td>
                      <p className="text-xs font-black text-[#0B1D3A] mb-1">{p.activeVehicleCount} VEHICLES</p>
                      <div className="flex flex-wrap gap-1 max-w-[180px] mb-1.5">
                        {vTypes.slice(0, 2).map((v: string) => (
                          <span key={v} className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold uppercase tracking-wider">{v}</span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1 max-w-[180px]">
                        {p.vCapacities?.map((vc: any) => (
                          <span key={vc.vehicleCapacity.id} className="px-1.5 py-0.5 border border-[#EEF1F6] text-[#9AA3B5] text-[8px] font-black uppercase tracking-tighter">
                            {vc.vehicleCapacity.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${st.cls}`} style={{ display: 'inline-block' }}>
                        {st.label}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {p.status !== 'APPROVED' && (
                          <button onClick={() => approve.mutate({ id: p.id, approved: true })}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#10B981] text-white text-[10px] font-black uppercase tracking-widest hover:bg-[#059669] transition-all shadow-sm">
                            <CheckCircle2 className="w-3 h-3" /> Approve
                          </button>
                        )}
                        {p.status !== 'REJECTED' && (
                          <button onClick={() => setRejectingId(p.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#EF4444] border border-[#EF4444] text-[10px] font-black uppercase tracking-widest hover:bg-red-50 transition-all">
                            <XCircle className="w-3 h-3" /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectingId && (
        <div className="fixed inset-0 bg-[#0B1D3A]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white max-w-md w-full p-8 shadow-2xl border-t-4 border-[#EF4444]">
            <h3 className="text-xl font-black text-[#0B1D3A] uppercase tracking-tight mb-2">Reject Application</h3>
            <p className="text-sm text-[#5A6680] mb-6 font-medium">Please provide a reason for rejecting this provider. This will be visible to the partner.</p>
            
            <textarea 
              className="w-full p-4 bg-[#F8F9FC] border border-[#EEF1F6] focus:border-[#EF4444] focus:outline-none text-sm transition-all min-h-[120px] mb-6"
              placeholder="e.g. Invalid GST certificate, Insufficient fleet information..."
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
            />
            
            <div className="flex gap-3">
              <button 
                onClick={() => setRejectingId(null)}
                className="flex-1 py-3 border-2 border-[#EEF1F6] text-[#5A6680] font-black uppercase tracking-widest text-xs hover:bg-[#F8F9FC]"
              >
                Cancel
              </button>
              <button 
                disabled={!rejectReason || approve.isPending}
                onClick={() => approve.mutate({ id: rejectingId, approved: false, reason: rejectReason })}
                className="flex-1 py-3 bg-[#EF4444] text-white font-black uppercase tracking-widest text-xs hover:bg-[#DC2626] disabled:opacity-50"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
