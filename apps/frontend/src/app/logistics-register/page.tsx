'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, apiClient } from '@/lib/api';
import { Truck, CheckCircle2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const VEHICLE_TYPES = ['Mini Truck (< 1 ton)','Light Commercial (1–3.5 ton)','Medium Truck (3.5–10 ton)','Heavy Truck (10–40 ton)','Trailer/HCV','Courier/Last Mile','Refrigerated','Tanker/Liquid'];
const STATES = ['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];

export default function LogisticsRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'account'|'company'|'done'>('account');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');

  const [account, setAccount] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [company, setCompany] = useState({
    companyName: '', contactPerson: '', phone: '', location: '',
    vehicleTypes: [] as string[], serviceAreas: [] as string[], gstNumber: '',
  });

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (account.password !== account.confirmPassword) { setError('Passwords do not match'); return; }
    setError(''); setLoading(true);
    try {
      const res = await authApi.register({ name: account.name, email: account.email, password: account.password, role: 'LOGISTICS' });
      setToken(res.accessToken);
      setStep('company');
    } catch (err: any) { setError(err?.response?.data?.message ?? 'Registration failed'); }
    finally { setLoading(false); }
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.companyName || !company.phone || !company.location) { setError('Please fill required fields'); return; }
    if (company.vehicleTypes.length === 0) { setError('Select at least one vehicle type'); return; }
    setError(''); setLoading(true);
    try {
      await apiClient.post('/logistics/register', company, { headers: { Authorization: `Bearer ${token}` } });
      setStep('done');
    } catch (err: any) { setError(err?.response?.data?.message ?? 'Profile creation failed'); }
    finally { setLoading(false); }
  };

  const toggleVehicle = (v: string) => setCompany(f => ({
    ...f, vehicleTypes: f.vehicleTypes.includes(v) ? f.vehicleTypes.filter(x => x !== v) : [...f.vehicleTypes, v]
  }));
  const toggleState = (s: string) => setCompany(f => ({
    ...f, serviceAreas: f.serviceAreas.includes(s) ? f.serviceAreas.filter(x => x !== s) : [...f.serviceAreas, s]
  }));

  if (step === 'done') return (
    <div style={{ minHeight:'100vh', background:'#F8F9FC', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ background:'#fff', borderRadius:20, padding:'48px 40px', maxWidth:480, textAlign:'center', boxShadow:'0 12px 48px rgba(11,29,58,.12)' }}>
        <div style={{ width:72, height:72, borderRadius:'50%', background:'#ECFDF5', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
          <CheckCircle2 size={36} color="#10B981" />
        </div>
        <h2 style={{ fontSize:24, fontWeight:900, color:'#0B1D3A', marginBottom:8 }}>Registration Submitted!</h2>
        <p style={{ fontSize:14, color:'#9AA3B5', lineHeight:1.7, marginBottom:24 }}>
          Your logistics partner profile has been submitted for admin review. You'll receive an email once approved. Typically takes 1–2 business days.
        </p>
        <Link href="/auth/login" style={{ display:'inline-block', padding:'12px 28px', background:'#0B1D3A', color:'#F5A623', borderRadius:10, fontWeight:700, fontSize:14, textDecoration:'none' }}>
          Sign In →
        </Link>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'#F8F9FC' }}>
      <nav style={{ background:'#0B2A4A', padding:'0 40px', height:60, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <Link href="/" style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none' }}>
          <div style={{ width:32, height:32, borderRadius:8, background:'#00BCD4', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <Truck size={16} color="#fff" />
          </div>
          <span style={{ color:'#fff', fontWeight:800, fontSize:16 }}>GullyHub Logistics</span>
        </Link>
        <Link href="/auth/login" style={{ color:'rgba(255,255,255,.7)', fontSize:13 }}>Already registered? Sign In</Link>
      </nav>

      <div style={{ maxWidth:600, margin:'40px auto', padding:'0 20px' }}>
        {/* Stepper */}
        <div style={{ display:'flex', alignItems:'center', gap:0, marginBottom:32, justifyContent:'center' }}>
          {[{ n:1, label:'Account' },{ n:2, label:'Company Profile' }].map((s, i) => (
            <div key={s.n} style={{ display:'flex', alignItems:'center' }}>
              <div style={{ textAlign:'center' }}>
                <div style={{ width:36, height:36, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:14, margin:'0 auto',
                  background: step==='company'&&s.n===1?'#10B981':step==='account'&&s.n===1?'#00BCD4':'#F0F2F5',
                  color: s.n===1||(step==='company'&&s.n===2)?'#fff':'#9AA3B5' }}>
                  {step==='company'&&s.n===1?'✓':s.n}
                </div>
                <p style={{ fontSize:11, color: (step==='account'&&s.n===1)||(step==='company'&&s.n===2)?'#00BCD4':'#9AA3B5', fontWeight:700, marginTop:4 }}>{s.label}</p>
              </div>
              {i===0 && <div style={{ width:80, height:2, background:step==='company'?'#10B981':'#EEF1F6', margin:'0 12px', marginBottom:24 }} />}
            </div>
          ))}
        </div>

        <div style={{ background:'#fff', borderRadius:16, border:'1px solid #EEF1F6', padding:32, boxShadow:'0 4px 20px rgba(11,29,58,.08)' }}>
          <h1 style={{ fontSize:22, fontWeight:900, color:'#0B2A4A', marginBottom:4 }}>
            {step==='account' ? 'Create Your Account' : 'Your Company Details'}
          </h1>
          <p style={{ fontSize:13, color:'#9AA3B5', marginBottom:24 }}>
            {step==='account' ? 'Register as a Logistics Partner on GullyHub' : 'Tell us about your fleet and service areas'}
          </p>

          {error && (
            <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#DC2626', marginBottom:16 }}>{error}</div>
          )}

          {step === 'account' && (
            <form onSubmit={handleAccountSubmit}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                {[['name','Full Name','text',true],['email','Email Address','email',true],['password','Password','password',true],['confirmPassword','Confirm Password','password',true]].map(([k,l,t,r]: [string,string,string,boolean]) => (
                  <div key={String(k)}>
                    <label className="lbl">{l} {r&&<span style={{ color:'#EF4444' }}>*</span>}</label>
                    <input type={t as string} value={(account as any)[k]} onChange={e => setAccount(a=>({...a,[k]:e.target.value}))} className="inp" required={!!r} />
                  </div>
                ))}
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary w-full" style={{ padding:13, fontSize:15 }}>
                {loading ? 'Creating Account...' : <>Next: Company Details <ArrowRight size={15}/></>}
              </button>
            </form>
          )}

          {step === 'company' && (
            <form onSubmit={handleCompanySubmit}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
                {[['companyName','Company Name',true],['contactPerson','Contact Person',true],['phone','Phone Number',true],['location','Base City/Location',true],['gstNumber','GST Number (optional)',false]].map(([k,l,r]: [string,string,boolean]) => (
                  <div key={String(k)}>
                    <label className="lbl">{l} {r&&<span style={{ color:'#EF4444' }}>*</span>}</label>
                    <input type="text" value={(company as any)[k]} onChange={e => setCompany(f=>({...f,[k]:e.target.value}))} className="inp" />
                  </div>
                ))}
              </div>

              <div style={{ marginBottom:20 }}>
                <label className="lbl">Vehicle Types <span style={{ color:'#EF4444' }}>*</span></label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:6 }}>
                  {VEHICLE_TYPES.map(v => {
                    const active = company.vehicleTypes.includes(v);
                    return <button key={v} type="button" onClick={() => toggleVehicle(v)} style={{ padding:'5px 12px', borderRadius:20, fontSize:12, fontWeight:600, cursor:'pointer', fontFamily:'inherit', background:active?'#0B2A4A':'#F8F9FC', border:`1.5px solid ${active?'#00BCD4':'#EEF1F6'}`, color:active?'#00BCD4':'#9AA3B5' }}>{v}</button>;
                  })}
                </div>
              </div>

              <div style={{ marginBottom:24 }}>
                <label className="lbl">Service Areas (States)</label>
                <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginTop:6, maxHeight:160, overflowY:'auto' }}>
                  {STATES.map(s => {
                    const active = company.serviceAreas.includes(s);
                    return <button key={s} type="button" onClick={() => toggleState(s)} style={{ padding:'3px 10px', borderRadius:16, fontSize:11, fontWeight:600, cursor:'pointer', fontFamily:'inherit', background:active?'#E0F7FA':'#F8F9FC', border:`1.5px solid ${active?'#00BCD4':'#EEF1F6'}`, color:active?'#0B2A4A':'#9AA3B5' }}>{s}</button>;
                  })}
                </div>
              </div>

              <div style={{ display:'flex', gap:12 }}>
                <button type="button" onClick={() => setStep('account')} className="btn btn-ghost" style={{ flex:1 }}>← Back</button>
                <button type="submit" disabled={loading} className="btn" style={{ flex:2, background:'#00BCD4', color:'#fff', border:'none', padding:13, fontSize:15 }}>
                  {loading ? 'Submitting...' : 'Submit for Approval →'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
