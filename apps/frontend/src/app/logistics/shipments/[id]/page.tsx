'use client';
import { useParams, useRouter } from 'next/navigation';
import { useShipment, useCreateTransportQuote, useUpdateShipmentStatus } from '@/hooks/useApi';
import { 
  ArrowLeft, MapPin, Package, Clock, 
  Truck, ArrowRight, ShieldCheck, CheckCircle2,
  DollarSign, Info, Navigation
} from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


export default function ShipmentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const { data: shipment, isLoading } = useShipment(id as string);
  const createQuote = useCreateTransportQuote(id as string);
  const updateStatus = useUpdateShipmentStatus(id as string);

  const [form, setForm] = useState({ amount: '', days: '', notes: '' });

  const handleBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || !form.days) return;
    try {
      await createQuote.mutateAsync({
        providerName: 'My Logistics Co.',
        amount: +form.amount,
        estimatedDays: +form.days,
        notes: form.notes,
      });
      toast('✅ Bid submitted successfully!', 'success');
      router.push('/logistics/shipments');
    } catch { toast('Failed to submit bid', 'error'); }
  };

  const handleStatusUpdate = async (status: string) => {
    try {
      await updateStatus.mutateAsync({ status });
      toast(`Status updated to ${status}`, 'success');
    } catch { toast('Failed to update status', 'error'); }
  };

  if (isLoading) return <div className="shim h-64 rounded-2xl" />;
  if (!shipment) return <div className="text-center py-16 text-gray-400 font-bold">Shipment not found.</div>;

  return (
    <div className="space-y-6 pb-20">
        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-cyan-600 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Shipments
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Header Card */}
            <div className="bg-white rounded p-6 shadow-sm border border-gray-100" style={{ borderRadius: '3px' }}>
              <div className="flex items-center justify-between mb-6">
                <div>
                   <span className="text-[10px] font-black uppercase tracking-widest px-2 py-1 bg-cyan-50 text-cyan-700 rounded" style={{ borderRadius: '3px' }}>{shipment.type}</span>
                    <h1 className="text-2xl font-black mt-2" style={{ color: '#0B1D3A' }}>Shipment #{String(id).slice(-6).toUpperCase()}</h1>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-bold text-gray-400 uppercase">Current Status</p>
                   <span className="badge badge-pending mt-1">{shipment.status}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
                 <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:block">
                    <div className="w-10 h-10 rounded-full border-2 border-gray-100 bg-white flex items-center justify-center">
                       <ArrowRight className="w-5 h-5 text-gray-300" />
                    </div>
                 </div>

                 <div className="p-5 rounded-xl bg-gray-50 border border-gray-100" style={{ borderRadius: '3px' }}>
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-3 flex items-center gap-1"><MapPin className="w-3 h-3 text-cyan-500" /> Pickup Location</p>
                    <p className="text-lg font-black" style={{ color: '#0B1D3A' }}>{shipment.origin}</p>
                    <p className="text-xs text-gray-400 mt-1">Ready for pickup: {safeFormat(shipment.pickupDate || shipment.createdAt, 'MMM d, yyyy')}</p>
                 </div>

                 <div className="p-5 rounded-xl bg-gray-50 border border-gray-100" style={{ borderRadius: '3px' }}>
                    <p className="text-[10px] font-black text-gray-400 uppercase mb-3 flex items-center gap-1"><Navigation className="w-3 h-3 text-orange-500" /> Destination</p>
                    <p className="text-lg font-black" style={{ color: '#0B1D3A' }}>{shipment.destination}</p>
                    <p className="text-xs text-gray-400 mt-1">Delivery Window: Standard</p>
                 </div>
              </div>
            </div>

            {/* Goods Details */}
            <div className="bg-white rounded p-6 shadow-sm border border-gray-100" style={{ borderRadius: '3px' }}>
               <h2 className="font-black mb-6 flex items-center gap-2"><Package className="w-5 h-5 text-cyan-500" /> Consignment Details</h2>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase">Weight</p>
                     <p className="text-sm font-black" style={{ color: '#0B1D3A' }}>{shipment.weight} kg</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase">Dimensions</p>
                     <p className="text-sm font-black" style={{ color: '#0B1D3A' }}>{shipment.dimensions || 'Standard'}</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase">Contact</p>
                     <p className="text-sm font-black" style={{ color: '#0B1D3A' }}>{shipment.contactName || 'Buyer'}</p>
                  </div>
                  <div>
                     <p className="text-[10px] font-bold text-gray-400 uppercase">Phone</p>
                     <p className="text-sm font-black" style={{ color: '#0B1D3A' }}>{shipment.contactPhone || '—'}</p>
                  </div>
               </div>
               {shipment.description && (
                 <div className="mt-8 p-4 bg-orange-50/30 border border-orange-100 rounded" style={{ borderRadius: '3px' }}>
                    <p className="text-[10px] font-bold text-orange-800 uppercase mb-1 flex items-center gap-1"><Info className="w-3 h-3" /> Description & Special Instructions</p>
                    <p className="text-sm" style={{ color: '#5A6680' }}>{shipment.description}</p>
                 </div>
               )}
            </div>

            {/* Action History */}
            <div className="bg-white rounded p-6 shadow-sm border border-gray-100" style={{ borderRadius: '3px' }}>
               <h2 className="font-black mb-6 flex items-center gap-2"><Clock className="w-5 h-5 text-cyan-500" /> Timeline</h2>
               <div className="space-y-6 relative ml-3">
                  <div className="absolute left-[-13px] top-2 bottom-2 w-0.5 bg-gray-100" />
                  {[
                    { title: 'Shipment Requested', time: safeFormat(shipment.createdAt, 'MMM d, h:mm a'), desc: 'Request sent to logistics network' },
                    { title: 'Bidding Active', time: safeFormat(shipment.createdAt, 'MMM d, h:mm a'), desc: 'Transporters can now place bids' },
                  ].map((step, idx) => (
                    <div key={idx} className="relative">
                       <div className="absolute left-[-21px] top-1.5 w-4 h-4 rounded-full border-4 border-white bg-cyan-500" />
                       <p className="text-sm font-black" style={{ color: '#0B1D3A' }}>{step.title}</p>
                       <p className="text-[10px] font-bold text-gray-400">{step.time}</p>
                       <p className="text-xs mt-1" style={{ color: '#9AA3B5' }}>{step.desc}</p>
                    </div>
                  ))}
               </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Bid Form */}
            <div className="bg-[#0B1D3A] rounded p-8 text-white sticky top-24" style={{ borderRadius: '3px' }}>
               <h3 className="text-xl font-black mb-2 flex items-center gap-2"><DollarSign className="w-5 h-5 text-cyan-400" /> Place Your Bid</h3>
               <p className="text-xs text-white/50 mb-6">Submit your best quote to win this shipment.</p>
               
               <form onSubmit={handleBid} className="space-y-4">
                  <div>
                     <label className="text-[10px] font-black uppercase text-white/40 mb-1.5 block">Your Quote (Total INR)</label>
                     <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-cyan-400">₹</span>
                        <input value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                          className="w-full bg-white/10 border border-white/10 rounded p-3 pl-8 text-sm outline-none focus:border-cyan-400" placeholder="0.00" style={{ borderRadius: '3px' }} required />
                     </div>
                  </div>
                  <div>
                     <label className="text-[10px] font-black uppercase text-white/40 mb-1.5 block">Estimated Delivery</label>
                     <div className="relative">
                        <input value={form.days} onChange={e => setForm(f => ({ ...f, days: e.target.value }))}
                          className="w-full bg-white/10 border border-white/10 rounded p-3 pr-12 text-sm outline-none focus:border-cyan-400" placeholder="0" style={{ borderRadius: '3px' }} required />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-white/40 text-[10px]">DAYS</span>
                     </div>
                  </div>
                  <div>
                     <label className="text-[10px] font-black uppercase text-white/40 mb-1.5 block">Notes (Optional)</label>
                     <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                       className="w-full bg-white/10 border border-white/10 rounded p-3 text-sm outline-none focus:border-cyan-400 h-24" placeholder="Standard door-to-door service..." style={{ borderRadius: '3px' }} />
                  </div>

                  <button type="submit" disabled={createQuote.isPending}
                    className="btn btn-primary w-full py-4 font-black shadow-lg shadow-cyan-500/20" style={{ borderRadius: '3px' }}>
                    {createQuote.isPending ? 'SUBMITTING...' : 'SUBMIT BID NOW'}
                  </button>
               </form>
               
               <div className="mt-8 pt-6 border-t border-white/10">
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5 text-cyan-400" />
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-cyan-400 uppercase">GullyHub SafePass</p>
                        <p className="text-[10px] text-white/40">Guaranteed payment on delivery</p>
                     </div>
                  </div>
               </div>
            </div>

            {/* Quick Status (Demo) */}
            <div className="bg-white rounded p-6 border border-gray-100 shadow-sm" style={{ borderRadius: '3px' }}>
               <h3 className="font-bold text-sm mb-4">Quick Status Update</h3>
               <div className="grid grid-cols-2 gap-2">
                  {['PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED'].map(st => (
                    <button key={st} onClick={() => handleStatusUpdate(st)}
                      className="text-[10px] font-black uppercase p-2 border border-gray-100 rounded hover:bg-gray-50 text-gray-500" style={{ borderRadius: '3px' }}>
                      {st.replace('_', ' ')}
                    </button>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </div>
  );
}
