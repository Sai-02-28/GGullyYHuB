'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useToast } from '@/components/ui/Toast';
import { Logo } from '@/components/ui/Logo';
import { Shield, ArrowRight, Building2, MapPin, Phone, Mail, User, CheckCircle2, Lock, FileText, BarChart2, Zap } from 'lucide-react';
import Link from 'next/link';

export default function JoinBuyerPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { setAuthUser } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    company: '',
    phone: '',
    city: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    try {
      // 1. Register
      await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: 'BUYER',
        buyerData: {
          company: form.company,
          phone: form.phone,
          city: form.city,
        }
      });
      
      // 2. Auto login
      const loginData = await authApi.login(form.email, form.password);
      setAuthUser(loginData.accessToken, loginData.user);
      
      toast('Registration successful! Welcome to GullyHub.', 'success');
      
      // 3. Redirect to dashboard
      router.push('/buyer/dashboard');
    } catch (err: any) {
      toast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8F9FC]">
      
      {/* LEFT SIDE: Information & Trust */}
      <div className="w-full md:w-5/12 bg-[#0B1D3A] text-white p-10 lg:p-16 flex flex-col relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
          <div className="absolute top-[10%] left-[5%] w-[150%] h-[150%] border border-white transform rotate-12" />
          <div className="absolute top-[20%] left-[15%] w-[150%] h-[150%] border border-white transform rotate-12" />
        </div>

        <div className="relative z-10 flex-1">
          <Link href="/" className="inline-block mb-16">
            <Logo size="xl" light />
          </Link>
          
          <h1 className="text-4xl lg:text-5xl font-black leading-tight mb-6 tracking-tight uppercase">
            Get Quotes from India's <span style={{ color: '#F5A623' }}>Best</span> Manufacturers
          </h1>
          
          <p className="text-base lg:text-lg text-white/70 font-medium mb-12 max-w-md">
            Join GullyHub and connect with verified suppliers for faster procurement.
          </p>
          
          <div className="flex gap-4 mb-16">
            <button onClick={() => router.push('/rfq')} className="px-6 py-3 bg-[#F5A623] text-[#0B1D3A] font-black text-xs uppercase tracking-widest hover:bg-[#d9921e] transition-colors flex items-center gap-2">
              Post Requirement <ArrowRight size={16} />
            </button>
          </div>

          <div className="space-y-8 mb-16">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#F5A623] mb-6">Platform Benefits</h3>
            
            {[
              { icon: Shield, title: 'Verified Manufacturers', desc: 'All suppliers pass strict quality checks' },
              { icon: Zap, title: 'Fast RFQ Matching', desc: 'Receive competitive quotes within 24 hours' },
              { icon: Lock, title: 'Secure Communication', desc: 'End-to-end protected messaging' },
              { icon: MapPin, title: 'Location-Based Discovery', desc: 'Find local suppliers for faster logistics' },
              { icon: BarChart2, title: 'Multiple Quote Comparison', desc: 'Compare quotes side-by-side to get the best deal' },
            ].map((item, i) => (
              <div key={i} className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-white/5 flex items-center justify-center shrink-0">
                  <item.icon size={20} className="text-[#F5A623]" />
                </div>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-wider mb-1">{item.title}</h4>
                  <p className="text-xs text-white/50 font-semibold">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white/5 p-6 border border-white/10">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#F5A623] mb-6">How It Works</h3>
            <div className="flex justify-between relative">
              <div className="absolute top-4 left-4 right-4 h-[2px] bg-white/10 z-0" />
              {[
                { num: '1', title: 'Create account' },
                { num: '2', title: 'Post requirement' },
                { num: '3', title: 'Receive quotes' },
                { num: '4', title: 'Compare & finalize' }
              ].map((step, i) => (
                <div key={i} className="relative z-10 flex flex-col items-center gap-3 text-center w-1/4">
                  <div className="w-8 h-8 bg-[#0B1D3A] border-2 border-[#F5A623] rounded-full flex items-center justify-center text-xs font-black text-[#F5A623]">
                    {step.num}
                  </div>
                  <span className="text-[10px] font-bold uppercase text-white/70 leading-tight px-1">{step.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Signup Form */}
      <div className="w-full md:w-7/12 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-xl bg-white p-10 border border-[#EEF1F6] shadow-xl">
          
          <div className="mb-8">
            <h2 className="text-2xl font-black text-[#0B1D3A] uppercase tracking-tight mb-2">Create Buyer Account</h2>
            <p className="text-sm font-bold text-[#9AA3B5]">Sign up to start receiving quotes from verified manufacturers.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-2 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="text"
                    required
                    className="w-full bg-[#F8F9FC] border border-[#EEF1F6] pl-12 pr-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F5A623] transition-colors"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-2 block">Business Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="email"
                    required
                    className="w-full bg-[#F8F9FC] border border-[#EEF1F6] pl-12 pr-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F5A623] transition-colors"
                    placeholder="john@company.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-2 block">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="tel"
                    required
                    className="w-full bg-[#F8F9FC] border border-[#EEF1F6] pl-12 pr-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F5A623] transition-colors"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-2 block">Company Name</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="text"
                    className="w-full bg-[#F8F9FC] border border-[#EEF1F6] pl-12 pr-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F5A623] transition-colors"
                    placeholder="Acme Manufacturing"
                    value={form.company}
                    onChange={e => setForm({ ...form, company: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-2 block">City</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="text"
                    required
                    className="w-full bg-[#F8F9FC] border border-[#EEF1F6] pl-12 pr-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F5A623] transition-colors"
                    placeholder="Mumbai"
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                  />
                </div>
              </div>



              <div className="md:col-span-2">
                <label className="text-[10px] font-black text-[#0B1D3A] uppercase tracking-widest mb-2 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9AA3B5]" />
                  <input
                    type="password"
                    required
                    className="w-full bg-[#F8F9FC] border border-[#EEF1F6] pl-12 pr-4 py-3 text-sm font-bold text-[#0B1D3A] focus:outline-none focus:border-[#F5A623] transition-colors"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#0B1D3A] text-white font-black text-sm uppercase tracking-widest hover:bg-[#1A3157] transition-colors flex items-center justify-center gap-2 mt-4"
            >
              {loading ? 'Initializing...' : <>Create Account & Continue <ArrowRight size={18} className="text-[#F5A623]" /></>}
            </button>

            <p className="text-center text-xs font-bold text-[#9AA3B5] mt-6">
              Already have an account?{' '}
              <Link href="/auth/login" className="text-[#F5A623] hover:underline">
                Sign in here
              </Link>
            </p>
          </form>
        </div>
      </div>

    </div>
  );
}
