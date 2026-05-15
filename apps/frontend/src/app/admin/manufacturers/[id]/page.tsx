'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Building2, User, Phone, Mail, MapPin, Calendar, Users, Award, CheckCircle2, XCircle, AlertTriangle, Eye, FileText } from 'lucide-react';
import { useManufacturer, useApproveManufacturer, useRejectManufacturer } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { format } from 'date-fns';

import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };

const BDG: Record<string,string> = { PENDING:'badge-pending',APPROVED:'badge-approved',REJECTED:'badge-rejected' };
const LBLS: Record<string,string> = { PENDING:'Pending Approval',APPROVED:'Approved',REJECTED:'Rejected' };

function Field({ label, value }: { label: string; value?: string|number|null }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#9AA3B5' }}>{label}</p>
      <p className="text-sm font-medium" style={{ color: '#0B1D3A' }}>{value??'—'}</p>
    </div>
  );
}

export default function ManufacturerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: mfg, isLoading, refetch } = useManufacturer(id);
  const approve = useApproveManufacturer();
  const reject = useRejectManufacturer();
  const { toast } = useToast();
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  if (isLoading) return (
    <div className="space-y-5">
      <div className="shim h-8 w-48" />
      {[1,2,3].map(i => <div key={i} className="admin-card"><div className="space-y-4">{Array(4).fill(0).map((_,j) => <div key={j} className="shim h-10" />)}</div></div>)}
    </div>
  );
  if (!mfg) return <div className="admin-card text-center py-16" style={{ color: '#9AA3B5' }}>Manufacturer not found.</div>;

  const handleApprove = async () => {
    try {
      await approve.mutateAsync(id);
      toast('✅ Manufacturer approved! Confirmation email sent.', 'success');
      refetch();
    } catch (e: any) { toast(e?.response?.data?.message ?? 'Approval failed', 'error'); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast('Please provide a reason for rejection', 'warning'); return; }
    try {
      await reject.mutateAsync({ id, reason: rejectReason });
      toast('Application rejected. Manufacturer notified via email.', 'info');
      setShowRejectModal(false); setRejectReason('');
      refetch();
    } catch (e: any) { toast(e?.response?.data?.message ?? 'Rejection failed', 'error'); }
  };

  const cats = mfg.categories?.map((mc:any) => mc.category) ?? [];
  const caps = mfg.capabilities?.map((mc:any) => mc.capability) ?? [];

  return (
    <>
      <div className="space-y-5">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[
          { label: 'Manufacturers', href: '/admin/manufacturers' },
          { label: mfg.companyName || 'Manufacturer Details', href: `/admin/manufacturers/${id}` }
        ]} customRoot={{ label: 'Admin', href: '/admin/dashboard' }} />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>{mfg.companyName}</h1>
            <p className="text-sm mt-0.5" style={{ color: '#9AA3B5' }}>ID: MFR{mfg.id.slice(-6).toUpperCase()} · Registered {safeFormat(mfg.createdAt, 'MMM d, yyyy')}</p>
          </div>
          <span className={`badge ${BDG[mfg.status]||'badge-new'} text-sm px-4 py-1.5`}>{LBLS[mfg.status]??mfg.status}</span>
        </div>

        <div className="grid grid-cols-3 gap-5">
          {/* Left 2/3 */}
          <div className="col-span-2 space-y-5">
            {/* Company Info */}
            <div className="admin-card">
              <div className="flex items-center gap-2 mb-4 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <Building2 className="w-4 h-4" style={{ color: '#F5A623' }} />
                <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Company Information</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Company Name" value={mfg.companyName} />
                <Field label="GST Number" value={mfg.gstNumber} />
                <Field label="Year Established" value={mfg.yearEstablished} />
                <Field label="Employee Count" value={mfg.employeeCount ? `${mfg.employeeCount} employees` : undefined} />
              </div>
              {mfg.description && (
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid #EEF1F6' }}>
                  <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#9AA3B5' }}>Description</p>
                  <p className="text-sm leading-relaxed" style={{ color: '#5A6680' }}>{mfg.description}</p>
                </div>
              )}
            </div>

            {/* Contact Info */}
            <div className="admin-card">
              <div className="flex items-center gap-2 mb-4 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <User className="w-4 h-4" style={{ color: '#F5A623' }} />
                <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Contact Information</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2"><User className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Contact Person" value={mfg.contactPerson} /></div>
                <div className="flex items-start gap-2"><Mail className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Email" value={mfg.email} /></div>
                <div className="flex items-start gap-2"><Phone className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Phone" value={mfg.phone} /></div>
                <div className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Location" value={mfg.location} /></div>
              </div>
            </div>

            {/* Capabilities */}
            <div className="admin-card">
              <div className="flex items-center gap-2 mb-4 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <Building2 className="w-4 h-4" style={{ color: '#F5A623' }} />
                <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Manufacturing Capabilities</h2>
              </div>
              {cats.length === 0 && caps.length === 0
                ? <p className="text-sm" style={{ color: '#9AA3B5' }}>No capabilities listed</p>
                : <div className="flex flex-wrap gap-2">
                    {cats.map((c:any) => <span key={c?.id} className="px-3 py-1 text-sm font-semibold rounded-none" style={{ background: '#FFF4DC', border: '1px solid #FECD6A', color: '#D48A0F' }}>{c?.name}</span>)}
                    {caps.map((c:any) => <span key={c?.id} className="tag">{c?.name}</span>)}
                  </div>
              }
            </div>

            {/* Matching & Quotes */}
            <div className="admin-card space-y-4">
              <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <FileText className="w-4 h-4" style={{ color: '#F5A623' }} />
                <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Enquiry & Quote History</h2>
              </div>
              {mfg.matchedEnquiries?.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Enquiry</th>
                        <th>Matched On</th>
                        <th>Status</th>
                        <th>Quote Amount</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mfg.matchedEnquiries.map((me: any) => {
                        const quote = mfg.quotes?.find((q: any) => q.enquiryId === me.enquiryId);
                        return (
                          <tr key={me.enquiryId}>
                            <td>
                              <p className="font-bold">{me.enquiry?.requirement}</p>
                              <p className="text-[10px]" style={{ color: '#9AA3B5' }}>{me.enquiry?.enquiryNumber}</p>
                            </td>
                            <td>{safeFormat(me.notifiedAt, 'MMM d, yyyy')}</td>
                            <td><span className={`badge ${me.enquiry?.status === 'MATCHED' ? 'badge-matched' : 'badge-inprogress'}`}>{me.enquiry?.status}</span></td>
                            <td className="font-bold text-orange-600">{quote ? `₹${quote.amount.toLocaleString('en-IN')}` : '—'}</td>
                            <td>
                              <Link href={`/admin/enquiries/${me.enquiryId}`} className="btn btn-sm btn-ghost"><Eye className="w-3.5 h-3.5" /></Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8" style={{ color: '#9AA3B5' }}>
                  <p className="text-sm">No enquiries matched yet.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Action box */}
            {mfg.status === 'PENDING' && (
              <div className="admin-card" style={{ border: '1px solid #FECD6A', background: '#FFFDF5' }}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4" style={{ color: '#D48A0F' }} />
                  <h3 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Action Required</h3>
                </div>
                <p className="text-xs mb-4" style={{ color: '#9AA3B5' }}>Review the manufacturer details and take action. An email will be sent automatically.</p>
                <div className="space-y-2">
                  <button onClick={handleApprove} disabled={approve.isPending} className="btn btn-success w-full">
                    {approve.isPending ? <><div className="w-4 h-4 rounded-none animate-spin" style={{ border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff' }} />Processing...</>
                      : <><CheckCircle2 className="w-4 h-4" />Approve Manufacturer</>}
                  </button>
                  <button onClick={() => setShowRejectModal(true)} disabled={reject.isPending} className="btn btn-danger w-full">
                    <XCircle className="w-4 h-4" />Reject Application
                  </button>
                </div>
              </div>
            )}
            {mfg.status === 'APPROVED' && (
              <div className="admin-card" style={{ border: '1px solid #86EFAC', background: '#F0FDF4' }}>
                <div className="flex items-center gap-2 mb-2"><CheckCircle2 className="w-4 h-4 text-green-600" /><p className="text-sm font-bold text-green-700">Approved & Live</p></div>
                <p className="text-xs mb-3" style={{ color: '#9AA3B5' }}>Visible to buyers. Receiving enquiries.</p>
                <button onClick={() => setShowRejectModal(true)} className="btn btn-danger w-full btn-sm"><XCircle className="w-3.5 h-3.5" />Revoke</button>
              </div>
            )}
            {mfg.status === 'REJECTED' && (
              <div className="admin-card" style={{ border: '1px solid #FECACA', background: '#FEF2F2' }}>
                <div className="flex items-center gap-2 mb-2"><XCircle className="w-4 h-4 text-red-500" /><p className="text-sm font-bold text-red-600">Rejected</p></div>
                <button onClick={handleApprove} disabled={approve.isPending} className="btn btn-success w-full btn-sm mt-2"><CheckCircle2 className="w-3.5 h-3.5" />Re-approve</button>
              </div>
            )}

            {/* Registration */}
            <div className="admin-card space-y-3">
              <h3 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Registration Details</h3>
              <div className="flex items-start gap-2 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <Calendar className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} />
                <div><p className="text-xs" style={{ color: '#9AA3B5' }}>Registered</p><p className="text-sm font-medium" style={{ color: '#0B1D3A' }}>{safeFormat(mfg.createdAt, 'MMMM d, yyyy')}</p></div>
              </div>
              <div className="flex items-start gap-2">
                <Users className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} />
                <div><p className="text-xs" style={{ color: '#9AA3B5' }}>Team Size</p><p className="text-sm font-medium" style={{ color: '#0B1D3A' }}>{mfg.employeeCount??'—'}</p></div>
              </div>
            </div>

            {/* Certifications */}
            {mfg.certifications?.length > 0 && (
              <div className="admin-card space-y-2">
                <h3 className="font-bold text-sm flex items-center gap-2" style={{ color: '#0B1D3A' }}>
                  <Award className="w-4 h-4" style={{ color: '#F5A623' }} />Certifications
                </h3>
                {mfg.certifications.map((cert: string) => (
                  <div key={cert} className="flex items-center gap-2 px-3 py-2 rounded-none"
                    style={{ background: '#FFF4DC', border: '1px solid #FECD6A' }}>
                    <Award className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#D48A0F' }} />
                    <span className="text-sm font-medium" style={{ color: '#D48A0F' }}>{cert}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-bg" onClick={() => setShowRejectModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-none flex items-center justify-center" style={{ background: '#FEF2F2' }}>
                <XCircle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="font-bold" style={{ color: '#0B1D3A' }}>Reject Application</h3>
                <p className="text-xs" style={{ color: '#9AA3B5' }}>Manufacturer will be notified via email</p>
              </div>
            </div>
            <div className="mb-4">
              <label className="lbl lbl-req">Reason for Rejection</label>
              <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)}
                rows={4} placeholder="Please provide a clear reason..." className="inp inp-area" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowRejectModal(false)} className="btn btn-ghost flex-1">Cancel</button>
              <button onClick={handleReject} disabled={reject.isPending} className="btn btn-danger flex-1">
                {reject.isPending ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
