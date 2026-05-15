'use client';
import { useState, useEffect } from 'react';
import { BuyerLayout } from '@/components/layout/BuyerLayout';
import { useBuyerProfile, useUpdateBuyerProfile, useBuyerNotifSettings, useUpdateBuyerNotifSettings } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/store/auth';
import { User, Building2, MapPin, Bell, Save, CheckCircle2 } from 'lucide-react';

function Toggle({ checked, onChange, label, desc }: any) {
  return (
    <div className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
      <div>
        <p className="text-sm font-semibold" style={{ color: '#0B1D3A' }}>{label}</p>
        {desc && <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{desc}</p>}
      </div>
      <div className={`tog ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)} />
    </div>
  );
}

export default function BuyerProfilePage() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useBuyerProfile();
  const { data: notifSettings } = useBuyerNotifSettings();
  const updateProfile = useUpdateBuyerProfile();
  const updateNotif = useUpdateBuyerNotifSettings();
  const { toast } = useToast();

  const [form, setForm] = useState({ name: '', phone: '', company: '', gstin: '', address: '', city: '', state: '', pincode: '', businessType: '', annualPurchase: '', website: '' });
  const [notifs, setNotifs] = useState({ email: true, sms: false, app: true, enquiryUpdates: true, quoteReceived: true, ticketUpdates: true });

  // Calculate profile strength
  const fieldsFilled = Object.values(form).filter(v => v && v.trim()).length;
  const strength = Math.round((fieldsFilled / 11) * 100);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || '',
        phone: profile.phone || '',
        company: profile.buyer?.company || '',
        gstin: profile.buyer?.gstin || '',
        address: profile.buyer?.address || '',
        city: profile.buyer?.city || '',
        state: profile.buyer?.state || '',
        pincode: profile.buyer?.pincode || '',
        businessType: profile.buyer?.businessType || '',
        annualPurchase: profile.buyer?.annualPurchase || '',
        website: profile.buyer?.website || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (notifSettings) setNotifs({ email: notifSettings.email, sms: notifSettings.sms, app: notifSettings.app, enquiryUpdates: notifSettings.enquiryUpdates, quoteReceived: notifSettings.quoteReceived, ticketUpdates: notifSettings.ticketUpdates });
  }, [notifSettings]);

  const saveProfile = async () => {
    try { await updateProfile.mutateAsync(form); toast('Profile updated!', 'success'); }
    catch { toast('Failed to update profile', 'error'); }
  };

  const saveNotifs = async () => {
    try { await updateNotif.mutateAsync(notifs); toast('Notification settings saved!', 'success'); }
    catch { toast('Failed to save settings', 'error'); }
  };

  if (isLoading) return <BuyerLayout><div className="space-y-4">{Array(3).fill(0).map((_,i) => <div key={i} className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}><div className="shim h-40" /></div>)}</div></BuyerLayout>;

  return (
    <BuyerLayout>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>My Profile</h1>
          <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage your buyer profile and preferences</p>
        </div>

        {/* Profile Strength */}
        <div className="bg-white rounded-none p-5" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-bold text-sm" style={{ color: '#0B1D3A' }}>Profile Strength</p>
              <p className="text-xs" style={{ color: '#9AA3B5' }}>Complete your profile to get better matches</p>
            </div>
            <div className="text-2xl font-black" style={{ color: strength > 60 ? '#16A34A' : strength > 30 ? '#F5A623' : '#DC2626' }}>
              {strength}%
            </div>
          </div>
          <div className="w-full h-3 rounded-none" style={{ background: '#EEF1F6' }}>
            <div className="h-3 rounded-none transition-all duration-500"
              style={{ width: `${strength}%`, background: strength > 60 ? '#16A34A' : strength > 30 ? '#F5A623' : '#DC2626' }} />
          </div>
          {strength < 100 && <p className="text-xs mt-2" style={{ color: '#9AA3B5' }}>Fill {11 - fieldsFilled} more fields to complete your profile</p>}
        </div>

        {/* Primary Details */}
        <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center gap-2 pb-4 mb-5" style={{ borderBottom: '1px solid #EEF1F6' }}>
            <User className="w-4 h-4" style={{ color: '#F5A623' }} />
            <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Primary Details</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="lbl lbl-req">Full Name</label><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="inp" placeholder="Your full name" /></div>
            <div><label className="lbl">Phone Number</label><input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="inp" placeholder="+91 98765 43210" /></div>
            <div><label className="lbl">Email</label><input value={user?.email || ''} readOnly className="inp" style={{ background: '#F8F9FC', cursor: 'not-allowed' }} /></div>
            <div><label className="lbl">Website</label><input value={form.website} onChange={e => setForm(f => ({ ...f, website: e.target.value }))} className="inp" placeholder="https://company.com" /></div>
          </div>
        </div>

        {/* Address */}
        <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center gap-2 pb-4 mb-5" style={{ borderBottom: '1px solid #EEF1F6' }}>
            <MapPin className="w-4 h-4" style={{ color: '#F5A623' }} />
            <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Address</h2>
          </div>
          <div className="space-y-4">
            <div><label className="lbl">Street Address</label><input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} className="inp" placeholder="Building, Street, Area" /></div>
            <div className="grid grid-cols-3 gap-4">
              <div><label className="lbl">City</label><input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} className="inp" placeholder="Bengaluru" /></div>
              <div><label className="lbl">State</label><input value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))} className="inp" placeholder="Karnataka" /></div>
              <div><label className="lbl">Pincode</label><input value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} className="inp" placeholder="560001" /></div>
            </div>
          </div>
        </div>

        {/* Business Details */}
        <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center gap-2 pb-4 mb-5" style={{ borderBottom: '1px solid #EEF1F6' }}>
            <Building2 className="w-4 h-4" style={{ color: '#F5A623' }} />
            <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Business Details</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="lbl">Company Name</label><input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} className="inp" placeholder="Your company" /></div>
            <div><label className="lbl">GST/GSTIN</label><input value={form.gstin} onChange={e => setForm(f => ({ ...f, gstin: e.target.value }))} className="inp" placeholder="29AABCA1234B1ZP" /></div>
            <div><label className="lbl">Business Type</label>
              <select value={form.businessType} onChange={e => setForm(f => ({ ...f, businessType: e.target.value }))} className="inp">
                <option value="">Select type</option>
                {['Manufacturer', 'Trader', 'Retailer', 'Distributor', 'Service Provider', 'Individual'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div><label className="lbl">Annual Purchase Volume</label>
              <select value={form.annualPurchase} onChange={e => setForm(f => ({ ...f, annualPurchase: e.target.value }))} className="inp">
                <option value="">Select range</option>
                {['< ₹10L', '₹10L-50L', '₹50L-1Cr', '₹1Cr-5Cr', '₹5Cr-10Cr', '> ₹10Cr'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <button onClick={saveProfile} disabled={updateProfile.isPending} className="btn btn-primary mt-5">
            {updateProfile.isPending ? 'Saving...' : <><Save className="w-4 h-4" />Save Profile</>}
          </button>
        </div>

        {/* Notification Settings */}
        <div className="bg-white rounded-none p-6" style={{ border: '1px solid #EEF1F6' }}>
          <div className="flex items-center gap-2 pb-4 mb-5" style={{ borderBottom: '1px solid #EEF1F6' }}>
            <Bell className="w-4 h-4" style={{ color: '#F5A623' }} />
            <h2 className="font-bold" style={{ color: '#0B1D3A' }}>Notification Settings</h2>
          </div>
          <div className="space-y-1">
            <Toggle checked={notifs.email} onChange={(v: boolean) => setNotifs(n => ({ ...n, email: v }))} label="Email Notifications" desc="Receive updates via email" />
            <Toggle checked={notifs.sms} onChange={(v: boolean) => setNotifs(n => ({ ...n, sms: v }))} label="SMS Notifications" desc="Receive SMS alerts" />
            <Toggle checked={notifs.app} onChange={(v: boolean) => setNotifs(n => ({ ...n, app: v }))} label="In-App Notifications" desc="Notifications in the platform" />
            <Toggle checked={notifs.enquiryUpdates} onChange={(v: boolean) => setNotifs(n => ({ ...n, enquiryUpdates: v }))} label="Enquiry Updates" desc="When your RFQ status changes" />
            <Toggle checked={notifs.quoteReceived} onChange={(v: boolean) => setNotifs(n => ({ ...n, quoteReceived: v }))} label="Quote Received" desc="When a manufacturer sends a quote" />
            <Toggle checked={notifs.ticketUpdates} onChange={(v: boolean) => setNotifs(n => ({ ...n, ticketUpdates: v }))} label="Support Ticket Updates" desc="When your support ticket is updated" />
          </div>
          <button onClick={saveNotifs} disabled={updateNotif.isPending} className="btn btn-primary mt-5">
            {updateNotif.isPending ? 'Saving...' : <><Save className="w-4 h-4" />Save Settings</>}
          </button>
        </div>
      </div>
    </BuyerLayout>
  );
}
