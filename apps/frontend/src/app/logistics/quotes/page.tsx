'use client';
import { useQuery } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { Package, CheckCircle2, Truck } from 'lucide-react';

export default function LogisticsQuotes() {
  const { data, isLoading: loading } = useQuery({
    queryKey: ['logistics-mine'],
    queryFn: () => logisticsApi.myShipments(),
    refetchInterval: 30000,
  });

  const shipments: any[] = data?.data || [];
  const allQuotes = shipments.flatMap(s => (s.quotes || []).map((q: any) => ({ ...q, shipment: s })));
  const accepted = allQuotes.filter(q => q.isSelected);
  const totalRevenue = accepted.filter(q => q.shipment.status === 'DELIVERED').reduce((sum: number, q: any) => sum + q.amount, 0);

  return (
    <div>
      <div style={{ marginBottom:24 }}>
        <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>My Quotes</h1>
        <p style={{ color:'#9AA3B5', fontSize:14 }}>All transport quotes you have submitted</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginBottom:24 }}>
        {[
          { label:'Total Quotes', value:allQuotes.length, color:'#0B1D3A' },
          { label:'Selected', value:accepted.length, color:'#10B981' },
          { label:'Revenue', value:`₹${totalRevenue.toLocaleString()}`, color:'#00BCD4' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background:'#fff', borderRadius:12, padding:20, border:'1px solid #EEF1F6' }}>
            <div style={{ fontSize:26, fontWeight:800, color, marginBottom:4 }}>{value}</div>
            <div style={{ fontSize:12, color:'#9AA3B5', fontWeight:600 }}>{label}</div>
          </div>
        ))}
      </div>

      {loading ? <div style={{ textAlign:'center', padding:80, color:'#9AA3B5' }}>Loading...</div> :
       !allQuotes.length ? (
        <div style={{ textAlign:'center', padding:80 }}>
          <Package size={48} style={{ margin:'0 auto 16px', color:'#D8DDE8' }} />
          <p style={{ color:'#9AA3B5', fontSize:14 }}>No quotes submitted yet</p>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {allQuotes.map((q: any) => (
            <div key={q.id} style={{ background:'#fff', borderRadius:12, border:`1px solid ${q.isSelected?'#00BCD4':'#EEF1F6'}`, padding:'16px 20px', display:'flex', alignItems:'center', gap:16 }}>
              {q.isSelected && <div style={{ width:4, height:'100%', background:'#00BCD4', borderRadius:2, flexShrink:0 }} />}
              <Truck size={18} color={q.isSelected ? '#00BCD4' : '#D8DDE8'} style={{ flexShrink:0 }} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:600, color:'#0B1D3A', marginBottom:2 }}>
                  {q.shipment.origin} → {q.shipment.destination}
                </div>
                <div style={{ fontSize:12, color:'#9AA3B5' }}>
                  {q.shipment.type.replace('_',' ')} · Status: {q.shipment.status}
                  {q.estimatedDays && ` · ${q.estimatedDays} days`}
                </div>
                {q.notes && <div style={{ fontSize:12, color:'#5A6680', marginTop:4 }}>{q.notes}</div>}
              </div>
              <div style={{ textAlign:'right', flexShrink:0 }}>
                <div style={{ fontSize:20, fontWeight:800, color:'#0B1D3A' }}>₹{q.amount.toLocaleString()}</div>
                {q.isSelected && (
                  <div style={{ fontSize:11, fontWeight:700, color:'#10B981', display:'flex', alignItems:'center', gap:4, justifyContent:'flex-end', marginTop:2 }}>
                    <CheckCircle2 size={11} /> Selected
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
