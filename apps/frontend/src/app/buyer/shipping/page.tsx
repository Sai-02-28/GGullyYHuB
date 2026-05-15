'use client';
import { useState } from 'react';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useShipments, useCreateShipment } from '@/hooks/useApi';
import { shipmentsApi } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { Truck, Package, Box, CheckCircle2, Clock, MapPin, Plus, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

const safeFormat = (d: any, fmt: string) => { try { return d ? format(new Date(d), fmt) : '—'; } catch { return '—'; } };


const TYPES = [
  { key: 'FULL_TRUCK', label: 'Full Truck Load', icon: Truck, desc: 'Entire truck for large shipments', fields: ['weight', 'dimensions', 'description'] },
  { key: 'PART_TRUCK', label: 'Part Truck Load', icon: Package, desc: 'Share truck space, cost-effective', fields: ['weight', 'dimensions', 'description'] },
  { key: 'COURIER', label: 'Courier / Parcel', icon: Box, desc: 'Small packages & documents', fields: ['weight', 'description'] },
];

const STATUS_COLOR: Record<string,string> = { PENDING: '#9AA3B5', QUOTED: '#7C3AED', BOOKED: '#F5A623', IN_TRANSIT: '#2563EB', DELIVERED: '#16A34A' };

export default function BuyerShippingPage() {
  const { data: shipments = [], isLoading, refetch } = useShipments();
  const createShipment = useCreateShipment();
  const { toast } = useToast();
  const [bookingQuoteId, setBookingQuoteId] = useState<string|null>(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('FULL_TRUCK');
  const [selectedShipId, setSelectedShipId] = useState<string | null>(null);
  const [form, setForm] = useState({ origin: '', destination: '', weight: '', dimensions: '', description: '', pickupDate: '', contactName: '', contactPhone: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.origin || !form.destination) { toast('Origin and destination are required', 'warning'); return; }
    try {
      await createShipment.mutateAsync({ ...form, type: activeTab, weight: form.weight ? +form.weight : undefined });
      toast('✅ Shipment request posted! Logistics providers will now be able to send quotes.', 'success');
      setShowForm(false);
      setForm({ origin: '', destination: '', weight: '', dimensions: '', description: '', pickupDate: '', contactName: '', contactPhone: '' });
      refetch();
    } catch { toast('Failed to create shipment', 'error'); }
  };

  const selectedShipment = (shipments as any[]).find((s: any) => s.id === selectedShipId);

  return (
    <BuyerLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Ship With GullyHub</h1>
            <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Fast, reliable logistics for your manufacturing needs</p>
          </div>
          <button onClick={() => { setShowForm(v => !v); setSelectedShipId(null); }} className="btn btn-primary">
            <Plus className="w-4 h-4" />New Shipment
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
            {/* Tabs */}
            <div className="flex gap-3 mb-6">
              {TYPES.map(t => (
                <button key={t.key} onClick={() => setActiveTab(t.key)}
                  className="flex items-center gap-2 px-4 py-3 rounded-none flex-1 transition-all text-sm font-semibold"
                  style={{ background: activeTab === t.key ? '#0B1D3A' : '#F8F9FC', color: activeTab === t.key ? '#F5A623' : '#5A6680', border: activeTab === t.key ? '1px solid #0B1D3A' : '1px solid #EEF1F6' }}>
                  <t.icon className="w-4 h-4" />
                  <div className="text-left">
                    <div>{t.label}</div>
                    <div className="text-xs opacity-70 font-normal hidden lg:block">{t.desc}</div>
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="lbl lbl-req">Origin City</label><input value={form.origin} onChange={e => setForm(f => ({ ...f, origin: e.target.value }))} className="inp" required placeholder="From city, state" /></div>
                <div><label className="lbl lbl-req">Destination City</label><input value={form.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} className="inp" required placeholder="To city, state" /></div>
                {TYPES.find(t => t.key === activeTab)?.fields.includes('weight') && (
                  <div><label className="lbl">Weight (kg)</label><input type="number" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} className="inp" placeholder="Enter weight in kg" /></div>
                )}
                {TYPES.find(t => t.key === activeTab)?.fields.includes('dimensions') && (
                  <div><label className="lbl">Dimensions (L×W×H cm)</label><input value={form.dimensions} onChange={e => setForm(f => ({ ...f, dimensions: e.target.value }))} className="inp" placeholder="120×80×100" /></div>
                )}
                <div><label className="lbl">Pickup Date</label><input type="date" value={form.pickupDate} onChange={e => setForm(f => ({ ...f, pickupDate: e.target.value }))} className="inp" /></div>
                <div><label className="lbl">Contact Phone</label><input value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} className="inp" placeholder="+91 98765 43210" /></div>
                <div className="col-span-2"><label className="lbl">Description of Goods</label><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={3} placeholder="Describe the items being shipped..." /></div>
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={createShipment.isPending} className="btn btn-primary">{createShipment.isPending ? 'Posting...' : 'Post Shipment Request'}</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn btn-ghost">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Shipment detail with quotes */}
        {selectedShipment && (
          <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
            <button onClick={() => setSelectedShipId(null)} className="text-sm font-semibold mb-4 flex items-center gap-1 hover:text-orange-500 transition-colors" style={{ color: '#9AA3B5' }}>
              ← Back to list
            </button>
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-bold text-lg" style={{ color: '#0B1D3A' }}>{selectedShipment.type?.replace('_', ' ')} Shipment</h2>
                <p className="text-sm" style={{ color: '#9AA3B5' }}>
                  <MapPin className="w-3 h-3 inline mr-1" />{selectedShipment.origin} → {selectedShipment.destination}
                </p>
              </div>
              <span className="badge badge-matched">{selectedShipment.status}</span>
            </div>
            <h3 className="font-bold mb-3" style={{ color: '#0B1D3A' }}>Transport Quotes ({selectedShipment.quotes?.length || 0})</h3>
            {(!selectedShipment.quotes || selectedShipment.quotes.length === 0) && (
              <div className="p-8 text-center bg-gray-50 mb-4" style={{ border: '1px dashed #D8DDE8' }}>
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm text-gray-500">Waiting for logistics providers to respond with quotes...</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {selectedShipment.quotes?.map((q: any) => (
                <div key={q.id} className="flex items-center justify-between p-4 rounded-none" style={{ border: '1px solid #EEF1F6', background: '#F8F9FC' }}>
                  <div>
                    <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{q.providerName}</p>
                    <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: '#9AA3B5' }}>
                      <Clock className="w-3 h-3" />{q.estimatedDays} days · {q.notes}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-lg" style={{ color: '#F5A623' }}>₹{q.amount.toLocaleString('en-IN')}</p>
                    <button
                      className="btn btn-primary btn-sm mt-1"
                      style={{ fontSize: '11px', padding: '4px 10px', opacity: bookingQuoteId === q.id ? 0.6 : 1 }}
                      disabled={bookingQuoteId === q.id || q.isSelected}
                      onClick={async () => {
                        if (!selectedShipId) return;
                        setBookingQuoteId(q.id);
                        try {
                          await shipmentsApi.bookQuote(selectedShipId, q.id);
                          toast('✅ Quote booked! Transport provider notified.', 'success');
                          refetch();
                        } catch { toast('Failed to book quote', 'error'); }
                        finally { setBookingQuoteId(null); }
                      }}
                    >{q.isSelected ? '✓ Booked' : bookingQuoteId === q.id ? 'Booking...' : 'Book'}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shipment list */}
        {!selectedShipment && (
          isLoading ? (
            <div className="space-y-3">{Array(3).fill(0).map((_,i) => <div key={i} className="bg-white rounded-none p-4" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-12" /></div>)}</div>
          ) : (shipments as any[]).length === 0 ? (
            <div className="bg-white rounded-none p-16 text-center" style={{ border: '1px solid #EEF1F6' }}>
              <Truck className="w-12 h-12 mx-auto mb-3 opacity-20" style={{ color: '#9AA3B5' }} />
              <p className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>No shipments yet</p>
              <p className="text-sm mb-5" style={{ color: '#9AA3B5' }}>Book logistics for your manufacturing shipments</p>
              <button onClick={() => setShowForm(true)} className="btn btn-primary">Create First Shipment</button>
            </div>
          ) : (
            <div className="space-y-3">
              {(shipments as any[]).map((s: any) => (
                <div key={s.id} onClick={() => setSelectedShipId(s.id)}
                  className="bg-white rounded-none p-4 cursor-pointer hover:shadow-md transition-all"
                  style={{ border: '1px solid #EEF1F6' }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="tag">{s.type?.replace('_', ' ')}</span>
                        <span className="font-bold text-sm" style={{ color: '#0B1D3A' }}>
                          {s.origin} → {s.destination}
                        </span>
                      </div>
                      <p className="text-xs flex items-center gap-1" style={{ color: '#9AA3B5' }}>
                        <Clock className="w-3 h-3" />{safeFormat(s.createdAt, 'MMM d, yyyy')}
                        {s.weight && <span className="ml-2">· {s.weight}kg</span>}
                        · {s.quotes?.length || 0} quotes
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="badge" style={{ background: `${STATUS_COLOR[s.status]}20`, color: STATUS_COLOR[s.status], border: `1px solid ${STATUS_COLOR[s.status]}40` }}>{s.status}</span>
                      <span className="text-xs font-bold" style={{ color: '#F5A623' }}>View Quotes →</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </BuyerLayout>
  );
}
