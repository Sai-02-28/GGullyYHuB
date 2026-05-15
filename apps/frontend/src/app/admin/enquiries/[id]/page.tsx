'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText, User, Building2, Phone, Mail, Package, DollarSign, Target, Calendar } from 'lucide-react';
import { useEnquiry, useUpdateEnquiryStatus } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { format } from 'date-fns';

import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };

const BDG: Record<string,string> = { NEW:'badge-new',MATCHED:'badge-matched',IN_PROGRESS:'badge-inprogress',CLOSED:'badge-closed' };
const LBLS: Record<string,string> = { NEW:'New',MATCHED:'Matched',IN_PROGRESS:'In Progress',CLOSED:'Closed' };

function Field({ label, value }: { label: string; value?: string|number|null }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#9AA3B5' }}>{label}</p>
      <p className="text-sm font-medium" style={{ color: '#0B1D3A' }}>{value??'—'}</p>
    </div>
  );
}

export default function EnquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: enq, isLoading, refetch } = useEnquiry(id);
  const updateStatus = useUpdateEnquiryStatus();
  const { toast } = useToast();

  if (isLoading) return <div className="space-y-4">{[1,2].map(i => <div key={i} className="admin-card"><div className="space-y-3">{Array(4).fill(0).map((_,j) => <div key={j} className="shim h-10" />)}</div></div>)}</div>;
  if (!enq) return <div className="admin-card text-center py-16" style={{ color: '#9AA3B5' }}>Enquiry not found.</div>;

  const handleStatus = async (s: string) => {
    try { await updateStatus.mutateAsync({ id, status: s }); toast(`Status updated to ${LBLS[s]}`, 'success'); refetch(); }
    catch { toast('Failed to update status', 'error'); }
  };

  const matched = enq.matchedManufacturers ?? [];
  const timeline = [
    { label: 'Enquiry Received', note: 'Buyer submitted requirement', date: enq.createdAt, done: true },
    { label: 'Matched with Manufacturers', note: matched.length > 0 ? `${matched.length} manufacturer(s) notified` : 'Pending match', date: enq.updatedAt, done: matched.length > 0 },
    { label: 'In Progress', note: 'Manufacturer reviewing', date: null, done: enq.status === 'IN_PROGRESS' || enq.status === 'CLOSED' },
    { label: 'Completed', note: 'Enquiry closed', date: null, done: enq.status === 'CLOSED' },
  ];

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[
        { label: 'Enquiries', href: '/admin/enquiries' },
        { label: enq.requirement || 'Enquiry Details', href: `/admin/enquiries/${id}` }
      ]} customRoot={{ label: 'Admin', href: '/admin/dashboard' }} />

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>{enq.requirement}</h1>
          <p className="text-sm mt-0.5" style={{ color: '#9AA3B5' }}>ID: {enq.enquiryNumber} · {safeFormat(enq.createdAt, 'MMMM d, yyyy')}</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={enq.status} onChange={e => handleStatus(e.target.value)}
            className="inp text-sm" style={{ width: 'auto', padding: '8px 14px' }}>
            <option value="NEW">New</option>
            <option value="MATCHED">Matched</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="CLOSED">Closed</option>
          </select>
          <span className={`badge ${BDG[enq.status]||'badge-new'} text-sm px-4 py-1.5`}>{LBLS[enq.status]??enq.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          {/* Requirement */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
              <FileText className="w-4 h-4" style={{ color: '#F5A623' }} />
              <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Requirement Details</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Requirement" value={enq.requirement} />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#9AA3B5' }}>Category & Technical Capabilities</p>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {enq.category && <><span className="tag">{enq.category.industry?.name}</span><span className="tag">{enq.category.name}</span></>}
                </div>
                {enq.capabilities?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {enq.capabilities.map((ec: any) => (
                      <span key={ec.capabilityId} className="tag" style={{ background: '#FFF4DC', color: '#D48A0F', borderColor: '#FDE68A' }}>
                        ⚙️ {ec.capability?.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <Field label="Quantity" value={enq.quantity} />
              <Field label="Budget Range" value={enq.budgetMin && enq.budgetMax ? `₹${enq.budgetMin.toLocaleString('en-IN')} – ₹${enq.budgetMax.toLocaleString('en-IN')}` : undefined} />
              <Field label="Target Delivery" value={enq.targetDeliveryDate ? safeFormat(enq.targetDeliveryDate, 'MMM d, yyyy') : undefined} />
              <Field label="Submitted" value={safeFormat(enq.createdAt, 'MMM d, yyyy, h:mm a')} />
            </div>
            {enq.description && (
              <div className="pt-3" style={{ borderTop: '1px solid #EEF1F6' }}>
                <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#9AA3B5' }}>Detailed Description</p>
                <p className="text-sm leading-relaxed" style={{ color: '#5A6680' }}>{enq.description}</p>
              </div>
            )}
          </div>

          {/* Buyer */}
          <div className="admin-card space-y-4">
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
              <User className="w-4 h-4" style={{ color: '#F5A623' }} />
              <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Buyer Information</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-2"><User className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Contact Person" value={enq.buyer?.user?.name??enq.buyerName} /></div>
              <div className="flex items-start gap-2"><Building2 className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Company" value={enq.buyer?.company??enq.buyerCompany} /></div>
              <div className="flex items-start gap-2"><Mail className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Email" value={enq.buyer?.user?.email??enq.buyerEmail} /></div>
              <div className="flex items-start gap-2"><Phone className="w-4 h-4 mt-0.5" style={{ color: '#9AA3B5' }} /><Field label="Phone" value={enq.buyer?.phone??enq.phone} /></div>
            </div>
          </div>

          {/* Quotes */}
          <div className="admin-card space-y-4">
            <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" style={{ color: '#F5A623' }} />
                <h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Submitted Quotes</h2>
              </div>
              <Link href="/admin/quotes" className="btn btn-sm btn-ghost">Manage All Quotes</Link>
            </div>
            {enq.quotes?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Manufacturer</th>
                      <th>Amount</th>
                      <th>Delivery</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enq.quotes.map((q: any) => (
                      <tr key={q.id}>
                        <td className="font-bold">{q.manufacturer?.companyName}</td>
                        <td className="font-bold text-orange-600">₹{q.amount.toLocaleString('en-IN')}</td>
                        <td>{q.deliveryDays} days</td>
                        <td><span className={`badge ${q.status === 'ACCEPTED' ? 'badge-approved' : 'badge-pending'}`}>{q.status}</span></td>
                        <td>
                          <Link href={`/admin/quotes`} className="btn btn-sm btn-outline-navy">View</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8" style={{ color: '#9AA3B5' }}>
                <p className="text-sm">No quotes submitted yet.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {/* Quick Info */}
          <div className="admin-card space-y-3">
            <h3 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Quick Info</h3>
            {[
              { icon: Package, label: 'Quantity', value: enq.quantity },
              { icon: DollarSign, label: 'Budget', value: enq.budgetMin ? `₹${enq.budgetMin.toLocaleString('en-IN')}+` : undefined },
              { icon: Target, label: 'Target Date', value: enq.targetDeliveryDate ? safeFormat(enq.targetDeliveryDate, 'MMM d, yyyy') : undefined },
            ].map(({ icon: Icon, label, value }, i) => (
              <div key={label} className="flex items-start gap-2" style={{ borderBottom: i < 2 ? '1px solid #EEF1F6' : undefined, paddingBottom: i < 2 ? '12px' : undefined }}>
                <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#9AA3B5' }} />
                <div><p className="text-xs" style={{ color: '#9AA3B5' }}>{label}</p><p className="text-sm font-medium" style={{ color: '#0B1D3A' }}>{value??'—'}</p></div>
              </div>
            ))}
          </div>

          {/* Matched */}
          <div className="admin-card space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2" style={{ color: '#0B1D3A' }}>
              <Building2 className="w-4 h-4" style={{ color: '#F5A623' }} />Matched Manufacturers
            </h3>
            <p className="text-xs" style={{ color: '#9AA3B5' }}>Sent to {matched.length} manufacturer{matched.length!==1?'s':''}</p>
            {matched.length === 0
              ? <p className="text-sm" style={{ color: '#9AA3B5' }}>No manufacturers matched yet</p>
              : matched.map((em: any) => {
                const requestedCapIds = enq.capabilities?.map((ec: any) => ec.capabilityId) || [];
                const mfgCapIds = em.manufacturer?.capabilities?.map((c: any) => c.capabilityId) || [];
                const matchingCaps = em.manufacturer?.capabilities?.filter((c: any) => requestedCapIds.includes(c.capabilityId)) || [];

                return (
                  <Link key={em.manufacturer?.id} href={`/admin/manufacturers/${em.manufacturer?.id}`}>
                    <div className="p-3 rounded-none hover:bg-orange-50 transition-all cursor-pointer mb-2"
                      style={{ border: '1px solid #EEF1F6' }}>
                      <div className="flex items-center gap-2.5 mb-2">
                        <div className="w-8 h-8 rounded-none flex items-center justify-center flex-shrink-0" style={{ background: '#FFF4DC' }}>
                          <Building2 className="w-4 h-4" style={{ color: '#D48A0F' }} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{em.manufacturer?.companyName}</p>
                          <p className="text-xs" style={{ color: '#9AA3B5' }}>{em.manufacturer?.location}</p>
                        </div>
                      </div>
                      
                      {matchingCaps.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {matchingCaps.map((mc: any) => (
                            <span key={mc.capabilityId} style={{ fontSize: 9, fontWeight: 800, background: '#ECFDF5', color: '#059669', padding: '1px 6px', border: '1px solid #10B981', borderRadius: 0, textTransform: 'uppercase' }}>
                              ✓ {mc.capability?.name}
                            </span>
                          ))}
                        </div>
                      )}
                      {matchingCaps.length === 0 && requestedCapIds.length > 0 && (
                        <p style={{ fontSize: 9, color: '#9AA3B5', fontStyle: 'italic', marginTop: 4 }}>Matched by Category</p>
                      )}
                    </div>
                  </Link>
                );
              })
            }
          </div>

          {/* Timeline */}
          <div className="admin-card">
            <h3 className="font-bold text-sm mb-4" style={{ color: '#0B1D3A' }}>Timeline</h3>
            <div className="relative">
              <div className="absolute left-[5px] top-2 bottom-2 w-px" style={{ background: '#EEF1F6' }} />
              <div className="space-y-5 pl-6">
                {timeline.map((item, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-6 w-3 h-3 rounded-none mt-0.5" style={{ background: item.done ? '#F5A623' : '#EEF1F6', border: item.done ? '2px solid #D48A0F' : '2px solid #D8DDE8', boxShadow: item.done ? '0 0 6px rgba(245,166,35,.4)' : 'none' }} />
                    <p className={`text-sm font-bold ${item.done ? '' : 'opacity-40'}`} style={{ color: '#0B1D3A' }}>{item.label}</p>
                    <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{item.note}</p>
                    {item.date && <p className="text-xs mt-0.5" style={{ color: '#D8DDE8' }}>{safeFormat(item.date, 'MMM d, h:mm a')}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
