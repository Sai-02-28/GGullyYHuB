'use client';
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { logisticsApi } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { Save, Truck, FileText, Upload, CheckCircle2, AlertCircle } from 'lucide-react';

const SERVICE_TYPES = ['Full Truck Load', 'Part Truck Load', 'Parcel Delivery', 'Container Movement', 'Cold Storage', 'Warehousing', 'Express Delivery', 'Over Dimensional Cargo'];

const DOCS = [
  { id: 'gst',     label: 'GST Certificate',     status: 'Verified' },
  { id: 'pan',     label: 'PAN Card',             status: 'Verified' },
  { id: 'vehicle', label: 'Vehicle List (Excel)', status: 'Review Required' },
];

export default function LogisticsProfilePage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({
    companyName: '', contactPerson: '', location: '', gstNumber: '',
    phone: '', vehicleTypes: [], serviceAreas: [], experience: '', fleetSize: '',
  });

  const { data: dashData, isLoading } = useQuery({
    queryKey: ['logistics-dashboard'],
    queryFn: logisticsApi.dashboard,
    retry: 1,
  });

  const provider = dashData?.provider || {};

  useEffect(() => {
    if (provider?.id) {
      setForm({
        companyName:   provider.companyName   || '',
        contactPerson: provider.contactPerson || '',
        location:      provider.location      || '',
        gstNumber:     provider.gstNumber     || '',
        phone:         provider.phone         || '',
        vehicleTypes:  provider.vehicleTypes  || [],
        serviceAreas:  provider.serviceAreas  || [],
        experience:    provider.experience    || '',
        fleetSize:     provider.fleetSize     || '',
      });
    }
  }, [provider?.id]);

  const toggleService = (svc: string) => {
    setForm((f: any) => ({
      ...f,
      vehicleTypes: f.vehicleTypes.includes(svc)
        ? f.vehicleTypes.filter((v: string) => v !== svc)
        : [...f.vehicleTypes, svc],
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await logisticsApi.updateProfile(form);
      qc.invalidateQueries({ queryKey: ['logistics-dashboard'] });
      toast('Profile saved successfully!', 'success');
    } catch {
      toast('Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:320 }}>
      <div style={{ width:36, height:36, border:'3px solid #00BCD4', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 1s linear infinite' }} />
    </div>
  );

  return (
    <div style={{ maxWidth:1000 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#0B2A4A' }}>Transporter Profile</h1>
          <p style={{ color:'#9AA3B5', fontSize:14, marginTop:2 }}>Manage your fleet details and service areas.</p>
        </div>
        <button onClick={handleSave} disabled={saving}
          className="btn" style={{ background:'#0B2A4A', color:'#fff', border:'none', gap:8 }}>
          <Save size={15} /> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      {/* Logistics Score */}
      <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:'16px 20px', marginBottom:20 }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
          <span style={{ fontSize:12, fontWeight:700, color:'#9AA3B5', letterSpacing:'.05em', textTransform:'uppercase' }}>Logistics Score</span>
          <span style={{ fontSize:14, fontWeight:800, color:'#0B2A4A' }}>{provider.rating ? Math.round(provider.rating * 17) : 85}%</span>
        </div>
        <div style={{ height:6, background:'#F8F9FC', borderRadius:3 }}>
          <div style={{ width:`${provider.rating ? Math.round(provider.rating * 17) : 85}%`, height:'100%', background:'#00BCD4', borderRadius:3 }} />
        </div>
        <div style={{ display:'flex', gap:16, marginTop:12, fontSize:12, color:'#5A6680' }}>
          <span>Total Shipments: <strong>{provider.totalShipments || 0}</strong></span>
          <span>Rating: <strong>{provider.rating?.toFixed(1) || '—'}</strong></span>
          <span>Status: <strong style={{ color: provider.status==='APPROVED' ? '#10B981' : '#F5A623' }}>{provider.status || 'Pending'}</strong></span>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:20, alignItems:'start' }}>
        <div>
          {/* Professional Details */}
          <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:24, marginBottom:20 }}>
            <h2 style={{ fontSize:16, fontWeight:700, color:'#0B2A4A', marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
              <Truck size={18} color="#00BCD4" /> Professional Details
            </h2>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {[
                { key:'companyName',   label:'COMPANY NAME',        placeholder:'Express Logistics India' },
                { key:'contactPerson', label:'CONTACT PERSON',      placeholder:'Rahul Sharma' },
                { key:'location',      label:'OPERATIONAL CITY',    placeholder:'Mumbai, Maharashtra' },
                { key:'experience',    label:'EXPERIENCE (YEARS)',   placeholder:'12 Years' },
                { key:'fleetSize',     label:'FLEET SIZE',           placeholder:'15 Vehicles' },
                { key:'phone',         label:'CONTACT NUMBER',       placeholder:'+91 99887 76655' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label style={{ display:'block', fontSize:11, fontWeight:700, letterSpacing:'.06em', color:'#9AA3B5', textTransform:'uppercase', marginBottom:6 }}>{label}</label>
                  <input className="inp" value={form[key] || ''} onChange={e => setForm((f: any) => ({ ...f, [key]: e.target.value }))} placeholder={placeholder} />
                </div>
              ))}
            </div>
          </div>

          {/* Services Offered */}
          <div style={{ background:'#fff', borderRadius:12, border:'1px solid #EEF1F6', padding:24 }}>
            <h2 style={{ fontSize:16, fontWeight:700, color:'#0B2A4A', marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
              <FileText size={18} color="#00BCD4" /> Services Offered
            </h2>
            <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
              {SERVICE_TYPES.map(svc => {
                const active = form.vehicleTypes.includes(svc);
                return (
                  <button key={svc} onClick={() => toggleService(svc)}
                    style={{ padding:'7px 14px', borderRadius:20, fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:'inherit', transition:'all .15s',
                      background: active ? '#E0F7FA' : '#F8F9FC',
                      border: `1.5px solid ${active ? '#00BCD4' : '#EEF1F6'}`,
                      color: active ? '#0B2A4A' : '#9AA3B5' }}>
                    {active && '✓ '}{svc}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Account Documents panel */}
        <div style={{ width:240 }}>
          <div style={{ background:'#0B2A4A', borderRadius:12, padding:20 }}>
            <h3 style={{ fontSize:14, fontWeight:700, color:'#fff', marginBottom:16 }}>Account Documents</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {DOCS.map(doc => (
                <div key={doc.id} style={{ background:'rgba(255,255,255,.07)', borderRadius:8, padding:'10px 12px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <p style={{ fontSize:13, fontWeight:600, color:'#fff' }}>{doc.label}</p>
                    <p style={{ fontSize:11, color: doc.status === 'Verified' ? '#2ECC71' : '#F5A623', marginTop:2 }}>{doc.status}</p>
                  </div>
                  <button style={{ background:'rgba(255,255,255,.1)', border:'none', borderRadius:6, padding:'4px 10px', fontSize:11, fontWeight:700, color:'#fff', cursor:'pointer' }}>
                    View
                  </button>
                </div>
              ))}
            </div>
            <button style={{ width:'100%', marginTop:14, background:'#00BCD4', border:'none', borderRadius:8, padding:'10px', fontSize:13, fontWeight:700, color:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontFamily:'inherit' }}>
              <Upload size={14} /> Upload New Document
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
