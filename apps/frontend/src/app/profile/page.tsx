'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAllCategories } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { apiClient } from '@/lib/api';
import { Navbar } from '@/components/layout/Navbar';

export default function ProfilePage() {
  const { data: cats = [] } = useAllCategories();
  const { toast } = useToast();
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: '', contactPerson: '', email: '', phone: '', location: '',
    password: '',
    gstNumber: '', yearEstablished: '', employeeCount: '',
    description: '', certifications: '', categoryIds: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName || !form.email || !form.phone || !form.location || !form.password) { toast('Please fill all required fields', 'warning'); return; }
    setLoading(true);
    try {
      await apiClient.post('/auth/register', {
        email: form.email,
        password: form.password,
        name: form.contactPerson || form.companyName,
        role: 'MANUFACTURER',
        manufacturerData: {
          ...form,
          yearEstablished: form.yearEstablished ? +form.yearEstablished : undefined,
          certifications: form.certifications ? form.certifications.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        }
      });
      setDone(true);
      toast('🎉 Profile submitted! Our team will review and approve within 24 hours.', 'success');
    } catch (e: any) {
      toast(e?.response?.data?.message ?? 'Failed to submit. Please try again.', 'error');
    } finally { setLoading(false); }
  };

  const toggleCat = (id: string) => setForm(f => ({
    ...f, categoryIds: f.categoryIds.includes(id) ? f.categoryIds.filter(x => x !== id) : [...f.categoryIds, id],
  }));

  return (
    <div style={{ background: '#F8F9FC', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ background: '#0B1D3A', padding: '48px 0 32px' }}>
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 hover:text-orange-400 transition-colors" style={{ color: 'rgba(255,255,255,.6)' }}>
            <ArrowLeft className="w-4 h-4" />Back to Home
          </Link>
          <h1 className="text-3xl font-black text-white mb-2">List Your Manufacturing Business</h1>
          <p style={{ color: 'rgba(255,255,255,.6)' }}>Join 5,000+ verified manufacturers. Start receiving buyer enquiries today.</p>
        </div>
      </div>

      <div className="container py-10">
        {done ? (
          <div className="max-w-lg mx-auto bg-white rounded-none p-12 text-center" style={{ border: '1px solid #EEF1F6', boxShadow: '0 8px 32px rgba(11,29,58,.1)' }}>
            <div className="w-20 h-20 rounded-none flex items-center justify-center mx-auto mb-5" style={{ background: '#EDFAF4' }}>
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-black mb-3" style={{ color: '#0B1D3A' }}>Application Submitted!</h2>
            <p className="mb-6" style={{ color: '#9AA3B5' }}>Our team will review your profile and approve it within 24 hours. You will receive an email confirmation.</p>
            <Link href="/" className="btn btn-primary">Back to Home</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Left: illustration & benefits */}
            <div className="lg:col-span-1 space-y-5">
              <div className="rounded-none overflow-hidden float" style={{ border: '2px solid rgba(245,166,35,.3)', boxShadow: '0 8px 32px rgba(11,29,58,.12)' }}>
                <img src="/mfg-grow.jpg" alt="Grow your manufacturing business" className="w-full object-cover" style={{ height: '200px' }} />
              </div>
              <div className="bg-white rounded-none p-5" style={{ border: '1px solid #EEF1F6' }}>
                <h3 className="font-bold mb-4" style={{ color: '#0B1D3A' }}>Why List on GullyHub?</h3>
                <div className="space-y-3">
                  {[
                    { icon: '📥', title: 'Receive Enquiries', desc: 'Get matched with active buyers' },
                    { icon: '🌐', title: 'Increase Visibility', desc: 'Showcase to 1000s of businesses' },
                    { icon: '📈', title: 'Grow Revenue', desc: 'Average 40% increase in leads' },
                    { icon: '✅', title: 'Get Verified Badge', desc: 'Build buyer trust & credibility' },
                  ].map(b => (
                    <div key={b.title} className="flex items-start gap-3">
                      <span className="text-xl flex-shrink-0">{b.icon}</span>
                      <div>
                        <p className="text-sm font-bold" style={{ color: '#0B1D3A' }}>{b.title}</p>
                        <p className="text-xs" style={{ color: '#9AA3B5' }}>{b.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: form */}
            <div className="lg:col-span-2 bg-white rounded-none p-8" style={{ border: '1px solid #EEF1F6', boxShadow: '0 8px 32px rgba(11,29,58,.08)' }}>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl lbl-req">Company Name</label><input value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))} className="inp" required placeholder="Your company name" /></div>
                  <div><label className="lbl">Contact Person</label><input value={form.contactPerson} onChange={e => setForm(f => ({ ...f, contactPerson: e.target.value }))} className="inp" placeholder="Full name" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl lbl-req">Email Address</label><input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="inp" required placeholder="company@email.com" /></div>
                  <div><label className="lbl lbl-req">Phone Number</label><input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="inp" required placeholder="+91 98765 43210" /></div>
                </div>
                <div><label className="lbl lbl-req">Location / City</label><input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="inp" required placeholder="City, State" /></div>
                <div><label className="lbl lbl-req">Set Password</label><input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="inp" required placeholder="Min 6 characters" minLength={6} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl">GST Number</label><input value={form.gstNumber} onChange={e => setForm(f => ({ ...f, gstNumber: e.target.value }))} className="inp" placeholder="29AABCA1234B1ZP" /></div>
                  <div><label className="lbl">Year Established</label><input type="number" value={form.yearEstablished} onChange={e => setForm(f => ({ ...f, yearEstablished: e.target.value }))} className="inp" placeholder="2010" min="1900" max={new Date().getFullYear()} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="lbl">Employee Count</label>
                    <select value={form.employeeCount} onChange={e => setForm(f => ({ ...f, employeeCount: e.target.value }))} className="inp">
                      <option value="">Select range</option>
                      {['1-10', '10-20', '20-50', '50-100', '100-200', '200-500', '500+'].map(r => <option key={r} value={r}>{r} employees</option>)}
                    </select>
                  </div>
                  <div><label className="lbl">Certifications</label><input value={form.certifications} onChange={e => setForm(f => ({ ...f, certifications: e.target.value }))} className="inp" placeholder="ISO 9001, AS9100 (comma-separated)" /></div>
                </div>

                <div>
                  <label className="lbl mb-2">Manufacturing Categories</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(cats as any[]).slice(0, 15).map((c: any) => (
                      <label key={c.id} className="flex items-center gap-2 cursor-pointer p-2 rounded-none transition-all"
                        style={{ border: '1.5px solid', borderColor: form.categoryIds.includes(c.id) ? '#F5A623' : '#EEF1F6', background: form.categoryIds.includes(c.id) ? '#FFF4DC' : 'white' }}>
                        <input type="checkbox" className="accent-orange-500" checked={form.categoryIds.includes(c.id)} onChange={() => toggleCat(c.id)} />
                        <span className="text-xs font-medium" style={{ color: '#0B1D3A' }}>{c.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div><label className="lbl">Company Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={3} placeholder="Brief description of your manufacturing capabilities and experience..." />
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
                  {loading ? 'Submitting...' : "Submit Your Profile — It's Free!"}
                </button>
                <p className="text-xs text-center" style={{ color: '#9AA3B5' }}>🔒 Secure. Our team reviews all applications before approval.</p>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
