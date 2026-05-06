'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supplierApi, categoriesApi, capabilitiesApi } from '@/lib/api';
import { Save, Building2, MapPin, Phone, Mail, Award } from 'lucide-react';

export default function SupplierProfile() {
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState<any>({});
  const qc = useQueryClient();

  const { data: dashData } = useQuery({ queryKey: ['supplier-dashboard'], queryFn: () => supplierApi.dashboard() });
  const { data: categories = [] } = useQuery({ queryKey: ['all-categories'], queryFn: () => categoriesApi.getAll() });
  const mfg = dashData?.manufacturer || {};
  // Sync form when mfg loads
  useState(() => { if (mfg?.id && !form.id) setForm(mfg); });

  // Sync form when dashboard data arrives
  if (mfg?.id && !form.id) setForm(mfg);

  const handleSave = async () => {
    setSaving(true);
    try {
      await supplierApi.updateProfile(form);
      qc.invalidateQueries({ queryKey: ['supplier-dashboard'] });
      setMsg('Profile saved successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch { setMsg('Failed to save.'); }
    finally { setSaving(false); }
  };

  if (!mfg?.id) return <div style={{ padding:80, textAlign:'center', color:'#9AA3B5' }}>Loading profile...</div>;

  const fields = [
    { key:'companyName',   label:'Company Name',   type:'text', icon:Building2 },
    { key:'contactPerson', label:'Contact Person',  type:'text', icon:null },
    { key:'email',         label:'Email',           type:'email', icon:Mail },
    { key:'phone',         label:'Phone',           type:'tel',  icon:Phone },
    { key:'location',      label:'Location / City', type:'text', icon:MapPin },
    { key:'gstNumber',     label:'GST Number',      type:'text', icon:null },
    { key:'website',       label:'Website',         type:'url',  icon:null },
  ];

  return (
    <div style={{ maxWidth:780 }}>
      <div style={{ marginBottom:24, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#0B1D3A', marginBottom:4 }}>Supplier Profile</h1>
          <p style={{ color:'#9AA3B5', fontSize:14 }}>Your profile determines which enquiries you get matched to</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary" style={{ gap:8 }}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {msg && (
        <div style={{ background:'#ECFDF5', border:'1px solid #10B981', borderRadius:8, padding:'10px 16px', fontSize:14, color:'#065F46', marginBottom:16 }}>{msg}</div>
      )}

      {/* Status banner */}
      <div style={{ background: mfg.status==='APPROVED'?'#ECFDF5':'#FFF4DC', border:`1px solid ${mfg.status==='APPROVED'?'#10B981':'#F5A623'}`, borderRadius:10, padding:'12px 16px', marginBottom:24, display:'flex', alignItems:'center', gap:10 }}>
        <Award size={18} color={mfg.status==='APPROVED'?'#10B981':'#F5A623'} />
        <div>
          <div style={{ fontWeight:700, fontSize:14, color:'#0B1D3A' }}>Profile Status: {mfg.status}</div>
          <div style={{ fontSize:12, color:'#9AA3B5' }}>
            {mfg.status==='APPROVED' ? 'Your profile is live. You receive matched enquiries.' : 'Pending admin review. You will be notified once approved.'}
          </div>
        </div>
      </div>

      {/* Basic info */}
      <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:24, marginBottom:20 }}>
        <h2 style={{ fontSize:16, fontWeight:700, color:'#0B1D3A', marginBottom:20 }}>Basic Information</h2>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          {fields.map(({ key, label, type }) => (
            <div key={key}>
              <label className="lbl">{label}</label>
              <input className="inp" type={type} value={form[key]||''} onChange={e=>setForm((f:any)=>({...f,[key]:e.target.value}))} />
            </div>
          ))}
          <div>
            <label className="lbl">Year Established</label>
            <input className="inp" type="number" min="1900" max={new Date().getFullYear()} value={form.yearEstablished||''} onChange={e=>setForm((f:any)=>({...f,yearEstablished:parseInt(e.target.value)}))} />
          </div>
          <div>
            <label className="lbl">Employee Count</label>
            <select className="inp" value={form.employeeCount||''} onChange={e=>setForm((f:any)=>({...f,employeeCount:e.target.value}))}>
              <option value="">Select range</option>
              {['1-10','11-50','51-200','201-500','500+'].map(v=><option key={v}>{v}</option>)}
            </select>
          </div>
        </div>
        <div style={{ marginTop:16 }}>
          <label className="lbl">Company Description</label>
          <textarea className="inp inp-area" rows={4} value={form.description||''} onChange={e=>setForm((f:any)=>({...f,description:e.target.value}))} placeholder="Describe your manufacturing capabilities, specialisations, processes..." />
        </div>
      </div>

      {/* Stats */}
      <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:24 }}>
        <h2 style={{ fontSize:16, fontWeight:700, color:'#0B1D3A', marginBottom:16 }}>Performance Stats</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
          {[['Rating', mfg.rating?.toFixed(1)||'0.0'],['Total Orders',mfg.totalOrders||0],['Trust Seal',mfg.hasTrustSeal?'Yes':'No']].map(([k,v])=>(
            <div key={k} style={{ background:'#F8F9FC', borderRadius:10, padding:'14px 16px', textAlign:'center' }}>
              <div style={{ fontSize:22, fontWeight:800, color:'#0B1D3A' }}>{v}</div>
              <div style={{ fontSize:12, color:'#9AA3B5', marginTop:2 }}>{k}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
