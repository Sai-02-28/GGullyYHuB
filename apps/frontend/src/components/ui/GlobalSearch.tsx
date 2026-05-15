'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Building2, Cpu, LayoutGrid, FileText, Globe, Loader2, X, ArrowRight, Truck } from 'lucide-react';
import { searchApi } from '@/lib/api';

const TYPE_META: Record<string, { icon: any; label: string; color: string; bg: string }> = {
  industry:     { icon: Globe,      label: 'Industry',    color: '#7C3AED', bg: '#F5F3FF' },
  category:     { icon: LayoutGrid, label: 'Category',    color: '#0B1D3A', bg: '#EFF6FF' },
  capability:   { icon: Cpu,        label: 'Capability',  color: '#059669', bg: '#ECFDF5' },
  manufacturer: { icon: Building2,  label: 'Manufacturer',color: '#D97706', bg: '#FFFBEB' },
  rfq:          { icon: FileText,   label: 'RFQ',         color: '#DC2626', bg: '#FEF2F2' },
  logistics:    { icon: Truck,      label: 'Logistics',   color: '#00BCD4', bg: '#E0F7FA' },
};

const TRENDING = [
  { type: 'capability',   name: 'CNC Machining' },
  { type: 'capability',   name: 'Laser Cutting' },
  { type: 'capability',   name: 'Injection Molding' },
  { type: 'category',     name: 'Metal Fabrication' },
  { type: 'industry',     name: 'Automotive' },
  { type: 'capability',   name: 'Sheet Metal' },
];

interface GlobalSearchProps {
  location?: string;
  compact?: boolean;
  onNavigate?: () => void;
  placeholder?: string;
}

export function GlobalSearch({ location = 'All India', compact = false, onNavigate, placeholder }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Debounced suggestions
  useEffect(() => {
    clearTimeout(debounceRef.current);
    if (query.length < 2) {
      setSuggestions([]);
      setOpen(query.length > 0 ? false : open);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await searchApi.getSuggestions(query);
        setSuggestions(data || []);
        setOpen(true);
        setActiveIdx(-1);
      } catch { setSuggestions([]); }
      finally { setLoading(false); }
    }, 280);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const navigateToSearch = useCallback((q: string) => {
    if (!q.trim()) return;
    const params = new URLSearchParams({ q: q.trim() });
    if (location && location !== 'All India') params.set('location', location);
    router.push(`/search?${params}`);
    setOpen(false);
    setQuery('');
    onNavigate?.();
  }, [router, location, onNavigate]);

  const handleSelect = useCallback((s: any) => {
    navigateToSearch(s.name);
  }, [navigateToSearch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const items = suggestions.length > 0 ? suggestions : TRENDING;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIdx >= 0 && activeIdx < items.length) navigateToSearch(items[activeIdx].name);
      else navigateToSearch(query);
    }
    else if (e.key === 'Escape') { setOpen(false); inputRef.current?.blur(); }
  };

  const showTrending = open && query.length < 2;
  const showSuggestions = open && query.length >= 2;
  const displayItems = showSuggestions ? suggestions : (showTrending ? TRENDING : []);
  const isDropdownOpen = showTrending || (showSuggestions && (loading || suggestions.length > 0));

  return (
    <div ref={containerRef} style={{ position: 'relative', flex: 1, height: '100%' }}>
      {/* Input row */}
      <div style={{ display: 'flex', alignItems: 'center', height: '100%', width: '100%' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 12px', gap: 8, height: '100%' }}>
          {loading
            ? <Loader2 size={15} style={{ color: '#9AA3B5', flexShrink: 0, animation: 'spin 1s linear infinite' }} />
            : <Search size={15} style={{ color: '#9AA3B5', flexShrink: 0 }} />
          }
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); if (!open) setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || "Search products, capabilities, manufacturers..."}
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              fontSize: compact ? '13px' : '14px', fontWeight: 500,
              color: '#0B1D3A', fontFamily: 'inherit',
            }}
          />
          {query && (
            <button onClick={() => { setQuery(''); setSuggestions([]); inputRef.current?.focus(); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: '#9AA3B5', display: 'flex' }}>
              <X size={13} />
            </button>
          )}
        </div>
        <button
          onClick={() => navigateToSearch(query)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: compact ? '0 20px' : '0 24px',
            height: 'calc(100% + 3px)', flexShrink: 0,
            marginRight: '-1.5px',
            background: '#F5A623', color: '#0B1D3A',
            border: 'none', cursor: 'pointer',
            fontSize: compact ? '12px' : '13px', fontWeight: 800,
            fontFamily: 'inherit',
          }}
        >
          <Search size={compact ? 13 : 15} />
          {!compact && <span className="hidden lg:inline">Search</span>}
        </button>
      </div>

      {/* Dropdown */}
      {isDropdownOpen && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          background: '#fff', border: '1.5px solid #EEF1F6',
          boxShadow: '0 16px 48px rgba(11,29,58,.18)',
          zIndex: 9999, maxHeight: 380, overflowY: 'auto',
        }}>
          {/* Trending header */}
          {showTrending && (
            <div style={{ padding: '10px 16px 6px', borderBottom: '1px solid #F8F9FC' }}>
              <span style={{ fontSize: 10, fontWeight: 800, color: '#9AA3B5', textTransform: 'uppercase', letterSpacing: '.08em' }}>
                🔥 Trending Searches
              </span>
            </div>
          )}
          {showSuggestions && suggestions.length === 0 && !loading && (
            <div style={{ padding: '20px 16px', textAlign: 'center', color: '#9AA3B5', fontSize: 13 }}>
              No results for "<strong style={{ color: '#0B1D3A' }}>{query}</strong>" — press Enter to search all
            </div>
          )}

          {/* Items */}
          {displayItems.map((s, i) => {
            const meta = TYPE_META[s.type] || TYPE_META.category;
            const Icon = meta.icon;
            const isActive = i === activeIdx;
            return (
              <button
                key={`${s.type}-${s.id || s.name}`}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => handleSelect(s)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 16px', border: 'none', borderBottom: '1px solid #F8F9FC',
                  background: isActive ? '#FFF9F0' : 'transparent',
                  cursor: 'pointer', textAlign: 'left', transition: 'background .1s',
                }}
              >
                <div style={{
                  width: 30, height: 30, borderRadius: 0, flexShrink: 0,
                  background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={14} style={{ color: meta.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0B1D3A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {s.name}
                  </div>
                  <div style={{ fontSize: 11, color: '#9AA3B5', marginTop: 1 }}>{meta.label}</div>
                </div>
                <ArrowRight size={13} style={{ color: '#D8DDE8', flexShrink: 0 }} />
              </button>
            );
          })}

          {/* Footer CTA */}
          {query.length >= 2 && (
            <button
              onClick={() => navigateToSearch(query)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '12px 16px', border: 'none', borderTop: '1px solid #EEF1F6',
                background: '#F8F9FC', cursor: 'pointer', color: '#F5A623',
                fontSize: 12, fontWeight: 800, fontFamily: 'inherit',
              }}
            >
              <Search size={13} />
              Search all results for "{query}" <ArrowRight size={13} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
