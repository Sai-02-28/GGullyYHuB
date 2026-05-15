'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import { Logo } from '@/components/ui/Logo';
import { Shield, ArrowRight, Building2, MapPin, Phone, Mail, User } from 'lucide-react';
import Link from 'next/link';

export default function BuyerSignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    company: '',
    phone: '',
    city: '',
    businessType: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast('Passwords do not match', 'error');
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: 'BUYER',
        buyerData: {
          company: form.company,
          phone: form.phone,
          city: form.city,
          businessType: form.businessType,
        }
      });
      toast('Registration successful! Welcome to GullyHub.', 'success');
      router.push('/buyer/dashboard');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 shadow-2xl border border-[#EEF1F6]">
        <div className="text-center">
          <Logo size={48} />
          <h2 className="mt-6 text-3xl font-black text-[#0B1D3A] uppercase tracking-tight">Join as a Buyer</h2>
          <p className="mt-2 text-sm font-bold text-[#9AA3B5] uppercase tracking-wider">Connect with verified manufacturers</p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-[#9AA3B5]" />
                <input
                  type="text"
                  required
                  className="inp pl-10 h-11 text-sm font-bold"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Business Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="email"
                    required
                    className="inp pl-10 h-11 text-sm font-bold"
                    placeholder="john@company.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="tel"
                    required
                    className="inp pl-10 h-11 text-sm font-bold"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Company Name</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-3 w-4 h-4 text-[#9AA3B5]" />
                <input
                  type="text"
                  required
                  className="inp pl-10 h-11 text-sm font-bold"
                  placeholder="Acme Manufacturing"
                  value={form.company}
                  onChange={e => setForm({ ...form, company: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">City</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="text"
                    required
                    className="inp pl-10 h-11 text-sm font-bold"
                    placeholder="Mumbai"
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Business Type</label>
                <select
                  className="inp h-11 text-sm font-bold"
                  value={form.businessType}
                  onChange={e => setForm({ ...form, businessType: e.target.value })}
                  required
                >
                  <option value="">Select Type</option>
                  <option value="OEM">OEM</option>
                  <option value="Trader">Trader</option>
                  <option value="Manufacturer">Manufacturer</option>
                  <option value="Service Provider">Service Provider</option>
                  <option value="Individual">Individual</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Password</label>
                <input
                  type="password"
                  required
                  className="inp h-11 text-sm font-bold"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-1.5 block">Confirm</label>
                <input
                  type="password"
                  required
                  className="inp h-11 text-sm font-bold"
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full h-12 text-sm font-black uppercase tracking-widest"
          >
            {loading ? 'Creating Account...' : <>Register as Buyer <ArrowRight className="ml-2 w-4 h-4" /></>}
          </button>

          <div className="bg-[#F8F9FC] p-4 flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#F5A623] shrink-0" />
            <p className="text-[11px] font-bold text-[#9AA3B5] leading-relaxed">
              Your data is secured with enterprise-grade encryption. We never share your contact details without your permission.
            </p>
          </div>
        </form>

        <p className="text-center text-sm font-bold text-[#0B1D3A]">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-[#F5A623] hover:underline">
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}
