'use client';
import { useAllCategories, useCapabilities, useMyManufacturerProfile, useUpdateMyManufacturerProfile } from '@/hooks/useApi';
import { Building2, Save, MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';
import { manufacturersApi } from '@/lib/api';

export default function ManufacturerProfilePage() {
  const { data: mfg, isLoading } = useMyManufacturerProfile();
  const { data: categories = [] } = useAllCategories();
  const { data: allCaps = [] } = useCapabilities();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    phone: '',
    location: '',
    description: '',
    categoryIds: [] as string[],
    capabilityIds: [] as string[],
  });

  useEffect(() => {
    if (mfg) {
      setForm({
        companyName: mfg.companyName || '',
        contactPerson: mfg.contactPerson || '',
        phone: mfg.phone || '',
        location: mfg.location || '',
        description: mfg.description || '',
        categoryIds: mfg.categories?.map((c: any) => c.categoryId) || [],
        capabilityIds: mfg.capabilities?.map((c: any) => c.capabilityId) || [],
      });
    }
  }, [mfg]);

  const toggle = (id: string, key: 'categoryIds' | 'capabilityIds') => {
    setForm(f => {
      const exists = f[key].includes(id);
      return { ...f, [key]: exists ? f[key].filter(i => i !== id) : [...f[key], id] };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await manufacturersApi.updateMyProfile(form);
      toast('✅ Profile updated successfully!', 'success');
    } catch (err: any) {
      toast(err?.response?.data?.message ?? 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return (
    <div className="p-10 text-center">
      <div className="inline-block w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-none animate-spin mb-3" />
      <p className="font-bold text-gray-400">Loading your manufacturing profile...</p>
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black" style={{ color: '#0B1D3A' }}>Seller Profile Settings</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage your business identity and manufacturing capabilities.</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn btn-primary shadow-lg shadow-orange-500/20">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Business Info */}
          <div className="bg-white rounded-none p-7 border border-gray-100 shadow-sm">
            <h2 className="font-bold text-lg mb-6 flex items-center gap-2" style={{ color: '#0B1D3A' }}>
              <Building2 className="w-5 h-5 text-orange-500" /> Business Information
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="lbl">Company Name</label>
                  <input value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))} className="inp" />
                </div>
                <div>
                  <label className="lbl">Contact Person</label>
                  <input value={form.contactPerson} onChange={e => setForm(f => ({ ...f, contactPerson: e.target.value }))} className="inp" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="lbl">Mobile Number</label>
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="inp" />
                </div>
                <div>
                  <label className="lbl">Factory Location</label>
                  <input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} className="inp" />
                </div>
              </div>
              <div>
                <label className="lbl">About Your Company</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="inp inp-area" rows={4} placeholder="Describe your manufacturing experience, machinery, and expertise..." />
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="bg-white rounded-none p-7 border border-gray-100 shadow-sm">
            <h2 className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>Manufacturing Categories</h2>
            <p className="text-xs text-gray-400 mb-6">Select the categories for which you wish to receive buyer enquiries.</p>
            <div className="flex flex-wrap gap-2">
              {(categories as any[]).map(cat => (
                <button
                  key={cat.id}
                  onClick={() => toggle(cat.id, 'categoryIds')}
                  className={`px-3 py-2 rounded-none text-xs font-bold border transition-all ${form.categoryIds.includes(cat.id) ? 'bg-[#0B1D3A] text-white border-[#0B1D3A]' : 'bg-gray-50 text-gray-500 border-gray-100 hover:border-gray-300'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Capabilities */}
          <div className="bg-white rounded-none p-7 border border-gray-100 shadow-sm">
            <h2 className="font-bold text-lg mb-2" style={{ color: '#0B1D3A' }}>Machine Capabilities</h2>
            <p className="text-xs text-gray-400 mb-6">Specify your machinery and specialized services to improve match accuracy.</p>
            <div className="flex flex-wrap gap-2">
              {(allCaps as any[]).map(cap => (
                <button
                  key={cap.id}
                  onClick={() => toggle(cap.id, 'capabilityIds')}
                  className={`px-3 py-2 rounded-none text-xs font-bold border transition-all ${form.capabilityIds.includes(cap.id) ? 'bg-orange-500 text-white border-orange-500' : 'bg-orange-50 text-orange-600 border-orange-100 hover:border-orange-200'}`}
                >
                  {cap.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-[#0B1D3A] rounded-none p-6 text-white text-center">
            <div className="w-20 h-20 rounded-none bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/10">
              <Building2 className="w-10 h-10 text-orange-400" />
            </div>
            <h3 className="font-bold mb-1">{form.companyName || 'Your Company'}</h3>
            <p className="text-[10px] text-orange-400 font-bold uppercase tracking-widest mb-4">Silver Badge Seller</p>
            <div className="bg-white/5 rounded-none p-4 text-left">
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
                <span className="text-[10px] text-gray-300">Identity Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-green-400" />
                <span className="text-[10px] text-gray-300">Location Verified</span>
              </div>
            </div>
          </div>

          <div className="bg-orange-50 rounded-none p-6 border border-orange-100">
            <p className="text-[10px] font-black text-orange-800 uppercase mb-3">Profile Strength</p>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-orange-800">
                {Math.min(100, [form.companyName, form.contactPerson, form.phone, form.location, form.description].filter(Boolean).length * 20)}% Complete
              </span>
            </div>
            <div className="h-2 bg-white rounded-none overflow-hidden border border-orange-200">
              <div className="h-full bg-orange-500 transition-all"
                style={{ width: `${Math.min(100, [form.companyName, form.contactPerson, form.phone, form.location, form.description].filter(Boolean).length * 20)}%` }} />
            </div>
            <p className="text-[10px] mt-4 leading-relaxed text-orange-700">
              Complete all fields and add capabilities to get <strong>more visibility</strong> and 2x more matched enquiries.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
