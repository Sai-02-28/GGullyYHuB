'use client';
import { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  TrendingUp, TrendingDown, AlertCircle, Zap, Users, FileText, 
  DollarSign, Search, RefreshCw, Plus, Clock, LayoutGrid, List, Target,
  Activity, BarChart3, PieChart, ShieldCheck, Info
} from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { analyticsApi } from '@/lib/api';
import { AssignmentModal } from '@/components/admin/AssignmentModal';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { BrandedLoader } from '@/components/ui/BrandedLoader';

const NAV_BG   = '#0B1D3A';
const ACCENT   = '#F5A623'; // Amber
const CYAN     = '#00BCD4';
const BORDER   = '#EEF1F6';
const SURFACE  = '#fff';
const MUTED    = '#9AA3B5';
const TEXT     = '#0B1D3A';

const FILTERS = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '6m', label: '6M' },
  { id: '1y', label: '1Y' },
];

export default function MarketplaceIntelligencePage() {
  const [filter, setFilter] = useState('30d');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const queryClient = useQueryClient();

  const { data: performance, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-analytics', filter],
    queryFn: () => analyticsApi.getCategoryPerformance(filter),
    refetchInterval: 60000,
    retry: 2,
  });

  const { data: stats } = useQuery({
    queryKey: ['admin-stats', filter],
    queryFn: () => analyticsApi.getPlatformStats(filter),
    retry: 2,
  });

  const filteredData = useMemo(() => {
    if (!performance) return [];
    if (!search.trim()) return performance;
    return performance.filter((cat: any) => 
      cat.categoryName.toLowerCase().includes(search.toLowerCase())
    );
  }, [performance, search]);

  const formatCurrency = (val: number) => {
    if (!val || isNaN(val)) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(0)}K`;
    return `₹${val.toLocaleString()}`;
  };

  const formatGrowth = (val: number) => {
    if (val > 0) return `+${val}%`;
    return `${val}%`;
  };

  if (isLoading && !performance) return <BrandedLoader message="SYNCHRONIZING MARKET DATA MATRIX..." />;

  if (isError) return (
    <div style={{ padding: '32px 24px' }}>
      <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 80, textAlign: 'center' }}>
        <AlertCircle size={48} color="#EF4444" style={{ margin: '0 auto 24px' }} />
        <h2 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, marginBottom: 12 }}>Intelligence Synchronization Failed</h2>
        <p style={{ color: MUTED, fontSize: 15, marginBottom: 32 }}>Unable to connect to the tactical analytics engine. Please verify backend status.</p>
        <button 
          onClick={() => refetch()} 
          style={{ background: NAV_BG, color: SURFACE, border: 'none', padding: '12px 24px', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, margin: '0 auto' }}
        >
          <RefreshCw size={16} /> RETRY SYNCHRONIZATION
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '32px 24px' }}>
      <Breadcrumbs 
        items={[{ label: 'Marketplace Intelligence', href: '/admin/marketplace-intelligence' }]} 
        customRoot={{ label: 'Admin', href: '/admin/dashboard' }} 
      />
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Marketplace Intelligence</h1>
          <p style={{ color: MUTED, fontSize: 15 }}>Strategic category analytics, demand-supply velocity, and assignment matrix.</p>
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, display: 'flex', padding: '4px' }}>
            {FILTERS.map(f => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                style={{
                  padding: '8px 16px', fontSize: 11, fontWeight: 900, cursor: 'pointer', transition: 'all 0.2s', border: 'none',
                  background: filter === f.id ? NAV_BG : SURFACE,
                  color: filter === f.id ? SURFACE : MUTED,
                  letterSpacing: '0.05em'
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button 
            onClick={() => refetch()}
            style={{ background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED, padding: '12px', cursor: 'pointer' }}
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </div>

      {/* Tactical KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard label="Market Demand" value={stats?.enquiries ?? 0} sub="Active Inquiries" icon={FileText} color={NAV_BG} bg="#E8EDF4" />
        <KPICard label="Partner Density" value={stats?.manufacturers ?? 0} sub="Approved Suppliers" icon={Users} color="#16A34A" bg="#EDFAF4" />
        <KPICard label="Response Velocity" value={stats?.quotes ?? 0} sub="Sent Bids" icon={Zap} color="#7C3AED" bg="#F5F3FF" />
        <KPICard label="Platform Pipeline" value={formatCurrency(stats?.totalPipeline ?? 0)} sub="Est. Value" icon={DollarSign} color={ACCENT} bg={`${ACCENT}10`} />
      </div>

      {performance && performance.length > 0 ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Main Visualizer */}
            <div className="lg:col-span-2 admin-card" style={{ padding: 32 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
                <h3 style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Activity size={18} color={CYAN} /> Demand vs Supply Velocity
                </h3>
                <div style={{ display: 'flex', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, background: NAV_BG }} />
                    <span style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase' }}>Inquiries</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 10, height: 10, background: ACCENT }} />
                    <span style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase' }}>Suppliers</span>
                  </div>
                </div>
              </div>
              <div style={{ height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performance}>
                    <defs>
                      <linearGradient id="colorEnq" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={NAV_BG} stopOpacity={0.1}/>
                        <stop offset="95%" stopColor={NAV_BG} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
                    <XAxis dataKey="categoryName" stroke={MUTED} fontSize={10} fontWeight="900" tickLine={false} axisLine={false} dy={10} />
                    <YAxis stroke={MUTED} fontSize={10} fontWeight="900" tickLine={false} axisLine={false} dx={-10} />
                    <Tooltip 
                      contentStyle={{ background: NAV_BG, border: 'none', color: SURFACE, fontSize: '12px', fontWeight: '800' }}
                      itemStyle={{ color: SURFACE }}
                    />
                    <Area type="monotone" dataKey="totalEnquiries" name="Enquiries" stroke={NAV_BG} strokeWidth={4} fillOpacity={1} fill="url(#colorEnq)" />
                    <Area type="monotone" dataKey="activeManufacturers" name="Suppliers" stroke={ACCENT} strokeWidth={3} fill="transparent" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Strategic Insights */}
            <div className="admin-card" style={{ display: 'flex', flexDirection: 'column', padding: 32 }}>
              <h3 style={{ fontSize: 13, fontWeight: 900, color: NAV_BG, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Target size={18} color={ACCENT} /> Strategic Intelligence
              </h3>
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {performance.slice(0, 7).map((cat: any) => (
                    <div key={cat.id} style={{ padding: 20, background: '#F8F9FC', borderLeft: `4px solid ${getHealthColor(cat.categoryHealth)}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <span style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{cat.categoryName}</span>
                        <HealthBadge health={cat.categoryHealth} />
                      </div>
                      <p style={{ fontSize: 13, fontWeight: 700, color: NAV_BG, lineHeight: 1.5, margin: 0 }}>{cat.recommendation}</p>
                      <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                        <div style={{ fontSize: 9, fontWeight: 900, color: MUTED, textTransform: 'uppercase' }}>D/S: <span style={{ color: NAV_BG }}>{cat.demandSupplyRatio}</span></div>
                        <div style={{ fontSize: 9, fontWeight: 900, color: cat.monthlyGrowthPercentage >= 0 ? '#10B981' : '#EF4444', textTransform: 'uppercase' }}>
                          {formatGrowth(cat.monthlyGrowthPercentage)} GROWTH
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Opportunity Matrix */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <h2 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG }}>Opportunity Matrix</h2>
                <div style={{ display: 'flex', background: BORDER, padding: '4px' }}>
                  <button onClick={() => setViewMode('grid')} style={{ padding: '8px', border: 'none', background: viewMode === 'grid' ? SURFACE : 'transparent', cursor: 'pointer' }}>
                    <LayoutGrid size={16} color={viewMode === 'grid' ? NAV_BG : MUTED} />
                  </button>
                  <button onClick={() => setViewMode('list')} style={{ padding: '8px', border: 'none', background: viewMode === 'list' ? SURFACE : 'transparent', cursor: 'pointer' }}>
                    <List size={16} color={viewMode === 'list' ? NAV_BG : MUTED} />
                  </button>
                </div>
              </div>
              <div style={{ position: 'relative', width: 400 }}>
                <Search size={18} color={BORDER} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
                <input 
                  placeholder="Search Industrial Sectors..."
                  style={{ width: '100%', padding: '14px 20px 14px 48px', border: `1px solid ${BORDER}`, fontSize: 13, fontWeight: 700, color: NAV_BG }}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredData.map((cat: any) => (
                  <CategoryOpsCard 
                    key={cat.id} 
                    category={cat} 
                    onAssign={() => setSelectedCategory(cat)}
                    formatCurrency={formatCurrency}
                    formatGrowth={formatGrowth}
                  />
                ))}
              </div>
            ) : (
              <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th style={{ paddingLeft: 32 }}>INDUSTRIAL SECTOR</th>
                      <th>MARKET HEALTH</th>
                      <th className="text-right">DEMAND</th>
                      <th className="text-right">SUPPLY</th>
                      <th className="text-right">D/S RATIO</th>
                      <th className="text-right">VALUATION</th>
                      <th>OWNERSHIP</th>
                      <th className="text-right" style={{ paddingRight: 32 }}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((cat: any) => (
                      <tr key={cat.id} className="hover:bg-[#F8F9FC]">
                        <td style={{ paddingLeft: 32, fontSize: 14, fontWeight: 800, color: NAV_BG }}>{cat.categoryName}</td>
                        <td><HealthBadge health={cat.categoryHealth} /></td>
                        <td className="text-right font-black">{cat.totalEnquiries}</td>
                        <td className="text-right font-black">{cat.activeManufacturers}</td>
                        <td className="text-right font-black" style={{ color: cat.demandSupplyRatio > 4 ? ACCENT : NAV_BG }}>{cat.demandSupplyRatio}</td>
                        <td className="text-right font-black" style={{ color: ACCENT }}>{formatCurrency(cat.marketPipelineValue)}</td>
                        <td>
                          {cat.activeAssignment 
                            ? <span style={{ fontSize: 10, fontWeight: 900, color: NAV_BG, background: '#E8EDF4', padding: '4px 10px' }}>{cat.activeAssignment.assignee}</span>
                            : <span style={{ fontSize: 10, color: MUTED, fontWeight: 700, fontStyle: 'italic' }}>UNASSIGNED</span>
                          }
                        </td>
                        <td className="text-right" style={{ paddingRight: 32 }}>
                          <button onClick={() => setSelectedCategory(cat)} style={{ background: 'none', border: 'none', color: MUTED, cursor: 'pointer' }} className="hover:text-[#F5A623]">
                            <Plus size={20} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 120, textAlign: 'center' }}>
          <BarChart3 size={48} style={{ margin: '0 auto 24px', opacity: 0.1 }} />
          <h3 style={{ fontSize: 20, fontWeight: 900, color: NAV_BG, marginBottom: 8 }}>Intelligence Matrix Offline</h3>
          <p style={{ color: MUTED, fontSize: 15 }}>No categorical data recorded. Matrix will activate upon platform enquiry volume.</p>
        </div>
      )}

      {selectedCategory && (
        <AssignmentModal 
          isOpen={!!selectedCategory}
          onClose={() => setSelectedCategory(null)}
          category={{ id: selectedCategory.id, name: selectedCategory.categoryName }}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
            setSelectedCategory(null);
          }}
        />
      )}
    </div>
  );
}

function KPICard({ label, value, sub, icon: Icon, color, bg }: any) {
  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: '24px 32px', display: 'flex', alignItems: 'center', gap: 20 }}>
      <div style={{ width: 56, height: 56, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={24} color={color} />
      </div>
      <div>
        <p style={{ fontSize: 10, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 28, fontWeight: 900, color: NAV_BG, margin: 0, lineHeight: 1 }}>{value}</p>
        <p style={{ fontSize: 12, color: MUTED, fontWeight: 700, marginTop: 6, margin: 0 }}>{sub}</p>
      </div>
    </div>
  );
}

function CategoryOpsCard({ category: cat, onAssign, formatCurrency, formatGrowth }: any) {
  const isPositiveTrend = cat.monthlyGrowthPercentage >= 0;

  return (
    <div style={{ background: SURFACE, border: `1px solid ${BORDER}`, padding: 32, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div style={{ flex: 1, minWidth: 0, paddingRight: 16 }}>
          <h4 style={{ fontSize: 16, fontWeight: 900, color: NAV_BG, marginBottom: 8 }} className="truncate">{cat.categoryName}</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <HealthBadge health={cat.categoryHealth} />
            <span style={{ fontSize: 10, fontWeight: 900, color: isPositiveTrend ? '#10B981' : '#EF4444', display: 'flex', alignItems: 'center', gap: 4 }}>
              {isPositiveTrend ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
              {formatGrowth(cat.monthlyGrowthPercentage)}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: 9, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Valuation</p>
          <p style={{ fontSize: 16, fontWeight: 900, color: ACCENT }}>{formatCurrency(cat.marketPipelineValue)}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
        <MetricBox label="Enquiries" value={cat.totalEnquiries} />
        <MetricBox label="Suppliers" value={cat.activeManufacturers} />
        <MetricBox label="D/S Ratio" value={`${cat.demandSupplyRatio}:1`} highlight={cat.demandSupplyRatio > 4} />
        <MetricBox label="Response Velocity" value={cat.avgQuotesPerEnquiry} />
      </div>

      <div style={{ marginTop: 'auto', paddingTop: 24, borderTop: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {cat.activeAssignment ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: '#E8EDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, color: NAV_BG }}>
              {(cat.activeAssignment.assignee ?? '?')[0].toUpperCase()}
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 900, color: NAV_BG, margin: 0 }}>{cat.activeAssignment.assignee}</p>
              <p style={{ fontSize: 9, fontWeight: 800, color: ACCENT, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <Clock size={10} /> {(cat.activeAssignment.status ?? '').replace('_', ' ')}
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={14} color={ACCENT} />
            <span style={{ fontSize: 10, fontWeight: 700, color: MUTED, fontStyle: 'italic' }}>UNASSIGNED SECTOR</span>
          </div>
        )}
        <button 
          onClick={onAssign}
          style={{ background: 'none', border: `1.5px solid ${BORDER}`, padding: '8px 16px', fontSize: 10, fontWeight: 900, color: NAV_BG, cursor: 'pointer' }}
          className="hover:border-[#F5A623] hover:text-[#F5A623] transition-all"
        >
          {cat.activeAssignment ? 'UPDATE' : 'ASSIGN SALES'}
        </button>
      </div>
    </div>
  );
}

function MetricBox({ label, value, highlight }: any) {
  return (
    <div style={{ background: '#F8F9FC', padding: 16, border: `1px solid ${BORDER}` }}>
      <p style={{ fontSize: 9, fontWeight: 900, color: MUTED, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 18, fontWeight: 900, color: highlight ? ACCENT : NAV_BG, margin: 0 }}>{value}</p>
    </div>
  );
}

function HealthBadge({ health }: any) {
  const map: any = {
    HIGH_DEMAND:   { bg: '#FEF2F2', color: '#EF4444', label: 'HIGH DEMAND' },
    OVERSATURATED: { bg: '#EFF6FF', color: '#3B82F6', label: 'OVERSATURATED' },
    HEALTHY:       { bg: '#ECFDF5', color: '#10B981', label: 'HEALTHY' },
    LOW_ACTIVITY:  { bg: '#F8F9FC', color: MUTED,   label: 'LOW ACTIVITY' },
  };
  const { bg, color, label } = map[health] ?? { bg: '#F8F9FC', color: MUTED, label: health ?? 'UNKNOWN' };
  return <span style={{ fontSize: 9, fontWeight: 900, background: bg, color: color, padding: '4px 10px', letterSpacing: '0.05em' }}>{label}</span>;
}

function getHealthColor(health: string) {
  const c: any = {
    HIGH_DEMAND: '#EF4444',
    OVERSATURATED: '#3B82F6',
    HEALTHY: '#10B981',
    LOW_ACTIVITY: '#9AA3B5',
  };
  return c[health] ?? '#9AA3B5';
}
