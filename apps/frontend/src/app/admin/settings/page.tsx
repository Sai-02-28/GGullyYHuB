'use client';
import { useState } from 'react';
import { User, Bell, Shield, Server, HelpCircle, Save, Check } from 'lucide-react';
import { useAuth } from '@/store/auth';
import { useUpdateProfile, useUpdatePassword } from '@/hooks/useApi';
import { useToast } from '@/components/ui/Toast';

function SectionCard({ icon: Icon, iconColor, title, subtitle, children }: any) {
  return (
    <div className="admin-card space-y-5">
      <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid #EEF1F6' }}>
        <div className="w-9 h-9 rounded-none flex items-center justify-center flex-shrink-0"
          style={{ background: `${iconColor}15`, border: `1px solid ${iconColor}25` }}>
          <Icon className="w-4 h-4" style={{ color: iconColor }} />
        </div>
        <div><h2 className="font-bold text-sm" style={{ color: '#0B1D3A' }}>{title}</h2>
          <p className="text-xs" style={{ color: '#9AA3B5' }}>{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label, desc }: any) {
  return (
    <div className="flex items-center justify-between py-3" style={{ borderBottom: '1px solid #EEF1F6' }}>
      <div><p className="text-sm font-semibold" style={{ color: '#0B1D3A' }}>{label}</p>
        {desc && <p className="text-xs mt-0.5" style={{ color: '#9AA3B5' }}>{desc}</p>}
      </div>
      <div className={`tog ${checked?'on':''}`} onClick={() => onChange(!checked)} />
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  const updProfile = useUpdateProfile();
  const updPw = useUpdatePassword();
  const { toast } = useToast();

  const [profile, setProfile] = useState({ name: user?.name??'', email: user?.email??'' });
  const [notifs, setNotifs] = useState({ newMfg: true, newEnq: true, email: false, sys: false });
  const [pw, setPw] = useState({ current: '', newPw: '', confirm: '' });

  const saveProfile = async () => {
    if (!profile.name.trim()||!profile.email.trim()) { toast('Name and email are required', 'warning'); return; }
    try { await updProfile.mutateAsync(profile); toast('Profile updated successfully!', 'success'); }
    catch (e:any) { toast(e?.response?.data?.message??'Failed to update', 'error'); }
  };

  const changePw = async () => {
    if (!pw.current||!pw.newPw||!pw.confirm) { toast('All fields are required', 'warning'); return; }
    if (pw.newPw !== pw.confirm) { toast('New passwords do not match', 'error'); return; }
    if (pw.newPw.length < 6) { toast('Password must be at least 6 characters', 'warning'); return; }
    try {
      await updPw.mutateAsync({ currentPassword: pw.current, newPassword: pw.newPw });
      toast('Password changed successfully!', 'success');
      setPw({ current: '', newPw: '', confirm: '' });
    } catch (e:any) { toast(e?.response?.data?.message??'Failed to change password', 'error'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#0B1D3A' }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: '#9AA3B5' }}>Manage your platform settings and preferences</p>
      </div>

      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 space-y-5">
          {/* Profile */}
          <SectionCard icon={User} iconColor="#F5A623" title="Profile Settings" subtitle="Update your admin profile information">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="lbl lbl-req">Full Name</label>
                <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className="inp" placeholder="Admin User" />
              </div>
              <div>
                <label className="lbl lbl-req">Email Address</label>
                <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} className="inp" placeholder="admin@gullyhub.com" />
              </div>
            </div>
            <div>
              <label className="lbl">Role</label>
              <input value={user?.role??'ADMIN'} readOnly className="inp" style={{ background: '#F8F9FC', cursor: 'not-allowed', opacity: .7 }} />
            </div>
            <button onClick={saveProfile} disabled={updProfile.isPending} className="btn btn-primary">
              {updProfile.isPending
                ? <><div className="w-4 h-4 rounded-none animate-spin" style={{ border: '2px solid rgba(11,29,58,.3)', borderTopColor: '#0B1D3A' }} />Saving...</>
                : <><Save className="w-4 h-4" />Save Changes</>}
            </button>
          </SectionCard>

          {/* Notifications */}
          <SectionCard icon={Bell} iconColor="#00BCD4" title="Notification Preferences" subtitle="Configure how you receive notifications">
            <div>
              <Toggle checked={notifs.newMfg} onChange={(v:boolean) => setNotifs(n => ({ ...n, newMfg: v }))}
                label="New Manufacturer Registrations" desc="Get notified when a new manufacturer registers" />
              <Toggle checked={notifs.newEnq} onChange={(v:boolean) => setNotifs(n => ({ ...n, newEnq: v }))}
                label="New Enquiries" desc="Receive alerts for new buyer enquiries" />
              <Toggle checked={notifs.email} onChange={(v:boolean) => setNotifs(n => ({ ...n, email: v }))}
                label="Email Notifications" desc="Receive email summaries of platform activity" />
              <Toggle checked={notifs.sys} onChange={(v:boolean) => setNotifs(n => ({ ...n, sys: v }))}
                label="System Updates" desc="Get notified about system updates and maintenance" />
            </div>
          </SectionCard>

          {/* Security */}
          <SectionCard icon={Shield} iconColor="#2ECC71" title="Security" subtitle="Manage your security preferences">
            <div className="space-y-3">
              <div>
                <label className="lbl lbl-req">Current Password</label>
                <input type="password" value={pw.current} onChange={e => setPw(p => ({ ...p, current: e.target.value }))}
                  className="inp" placeholder="Enter current password" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="lbl lbl-req">New Password</label>
                  <input type="password" value={pw.newPw} onChange={e => setPw(p => ({ ...p, newPw: e.target.value }))}
                    className="inp" placeholder="At least 6 characters" />
                </div>
                <div>
                  <label className="lbl lbl-req">Confirm New Password</label>
                  <input type="password" value={pw.confirm} onChange={e => setPw(p => ({ ...p, confirm: e.target.value }))}
                    className="inp" placeholder="Confirm password" />
                </div>
              </div>
              <button onClick={changePw} disabled={updPw.isPending} className="btn btn-success">
                {updPw.isPending ? 'Updating...' : <><Shield className="w-4 h-4" />Update Password</>}
              </button>
            </div>
            <div className="pt-4" style={{ borderTop: '1px solid #EEF1F6' }}>
              <p className="text-sm font-bold mb-1" style={{ color: '#0B1D3A' }}>Two-Factor Authentication</p>
              <p className="text-xs mb-3" style={{ color: '#9AA3B5' }}>Add an extra layer of security to your account</p>
              <button className="btn btn-outline-navy btn-sm" onClick={() => alert('2FA setup coming soon')}>Enable 2FA</button>
            </div>
          </SectionCard>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          {/* Quick Settings */}
          <div className="admin-card space-y-2">
            <h3 className="font-bold text-sm mb-3" style={{ color: '#0B1D3A' }}>Quick Settings</h3>
            {['Email Templates','Platform Configuration','Data Export','Access Control'].map(item => (
              <button key={item} onClick={() => toast(`${item} — Coming soon`, 'info')}
                className="w-full text-left px-4 py-2.5 text-sm rounded-none transition-all hover:bg-orange-50 font-medium"
                style={{ border: '1px solid #EEF1F6', color: '#5A6680' }}>
                {item}
              </button>
            ))}
          </div>

          {/* System Info */}
          <div className="admin-card space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2" style={{ color: '#0B1D3A' }}>
              <Server className="w-4 h-4" style={{ color: '#F5A623' }} />System Information
            </h3>
            {[
              { label:'Version', value:'v2.4.1' },
              { label:'Last Updated', value:'March 20, 2026' },
              { label:'Environment', value:'Production' },
              { label:'Server Status', value:'Operational', green: true },
            ].map(({ label, value, green }) => (
              <div key={label} className="flex items-center justify-between pb-2" style={{ borderBottom: '1px solid #EEF1F6' }}>
                <span className="text-xs font-medium" style={{ color: '#9AA3B5' }}>{label}</span>
                <span className="text-xs font-bold flex items-center gap-1" style={{ color: green?'#16A34A':'#0B1D3A' }}>
                  {green && <span className="w-2 h-2 rounded-none bg-green-500 animate-pulse" />}{value}
                </span>
              </div>
            ))}
          </div>

          {/* Support */}
          <div className="admin-card space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2" style={{ color: '#0B1D3A' }}>
              <HelpCircle className="w-4 h-4" style={{ color: '#00BCD4' }} />Support
            </h3>
            <p className="text-xs" style={{ color: '#9AA3B5' }}>Need help? Our team is available 24/7.</p>
            <p className="text-xs font-semibold" style={{ color: '#0B1D3A' }}>📧 hello@gullysales.com</p>
            <p className="text-xs font-semibold" style={{ color: '#0B1D3A' }}>📞 +91-8095858589</p>
            <button className="btn btn-navy w-full btn-sm">Contact Support</button>
          </div>
        </div>
      </div>
    </div>
  );
}
