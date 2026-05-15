'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { MapPin, X } from 'lucide-react';

const INDIAN_CITIES = [
  'Ahmedabad', 'Amritsar', 'Aurangabad', 'Bengaluru', 'Bhopal', 'Bhubaneswar', 'Chandigarh',
  'Chennai', 'Coimbatore', 'Dehradun', 'Delhi', 'Faridabad', 'Ghaziabad', 'Gurgaon',
  'Guwahati', 'Hyderabad', 'Indore', 'Jaipur', 'Jalandhar', 'Jammu', 'Jodhpur',
  'Kanpur', 'Kochi', 'Kolkata', 'Lucknow', 'Ludhiana', 'Madurai', 'Mangaluru',
  'Mumbai', 'Mysuru', 'Nagpur', 'Nashik', 'Noida', 'Patna', 'Pune', 'Raipur',
  'Rajkot', 'Ranchi', 'Surat', 'Thane', 'Thiruvananthapuram', 'Vadodara', 'Varanasi',
  'Vijayawada', 'Visakhapatnam', 'Agra', 'Aligarh', 'Allahabad', 'Asansol', 'Bareilly',
  'Bhilai', 'Bhiwandi', 'Bikaner', 'Bokaro', 'Cuttack', 'Dhanbad', 'Durgapur',
  'Gorakhpur', 'Guntur', 'Gwalior', 'Hubli', 'Jabalpur', 'Jamshedpur', 'Kalyan',
  'Kota', 'Meerut', 'Moradabad', 'Navi Mumbai', 'Nellore', 'Salem', 'Siliguri',
  'Solapur', 'Tiruchirappalli', 'Tirunelveli', 'Ujjain', 'Vasai', 'Warangal',
];

interface Props {
  value: string;
  onChange: (city: string) => void;
  className?: string;
  variant?: 'default' | 'ghost';
}

export function LocationSearch({ value, onChange, className = '', variant = 'default' }: Props) {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<any>(null);
  // Starts as TRUE — skips the very first useEffect run on mount
  // so pre-filled values (e.g. "Bengaluru") never auto-open the dropdown
  const justSelectedRef = useRef(true);
  const isSelectingRef = useRef(false);

  const filterCities = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!q.trim()) { setSuggestions([]); setOpen(false); return; }
      const q2 = q.toLowerCase();
      const matches = INDIAN_CITIES
        .filter(c => c.toLowerCase().startsWith(q2))
        .concat(INDIAN_CITIES.filter(c => c.toLowerCase().includes(q2) && !c.toLowerCase().startsWith(q2)))
        .slice(0, 7);
      
      // Don't show suggestion if it's exactly what's already in the box
      const filtered = matches.filter(m => m.toLowerCase() !== q2);
      
      setSuggestions(filtered);
      // Only auto-open if the user is actively typing and we have a partial match
      // If the query exactly matches a city (filtered is empty), we don't open.
      setOpen(filtered.length > 0 && focused && q.length > 0);
    }, 150);
  }, [focused]);

  // Sync query with external value (hydration)
  useEffect(() => {
    if (value !== query) {
      justSelectedRef.current = true;
      setQuery(value || '');
      setOpen(false);
      setSuggestions([]);
    }
  }, [value]);

  useEffect(() => {
    if (justSelectedRef.current) {
      justSelectedRef.current = false;
      return;
    }
    filterCities(query);
  }, [query, filterCities]);


  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    justSelectedRef.current = false; // user is typing — allow filtering
    setQuery(e.target.value);
  };

  const select = (city: string) => {
    isSelectingRef.current = false;
    justSelectedRef.current = true; // suppress re-filter after setQuery
    setQuery(city);
    onChange(city);
    setSuggestions([]);
    setOpen(false);
    setFocused(false);
  };

  const clear = () => {
    justSelectedRef.current = false;
    setQuery('');
    onChange('');
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', height: '100%' }} className={className}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        background: variant === 'ghost' ? 'transparent' : (focused ? '#fff' : '#F8F9FC'),
        border: variant === 'ghost' ? 'none' : `1.5px solid ${focused ? '#F5A623' : '#EEF1F6'}`,
        borderRadius: 0, padding: variant === 'ghost' ? '0 10px' : '7px 10px', transition: 'all .15s',
        minWidth: variant === 'ghost' ? 120 : 160,
        height: '100%',
      }}>
        <MapPin size={13} color="#F5A623" style={{ flexShrink: 0 }} />
        <input
          value={query}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            if (!isSelectingRef.current) {
              setTimeout(() => { setFocused(false); setOpen(false); }, 150);
            }
          }}
          placeholder="City / Location"
          style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: 12, fontWeight: 600, color: '#0B1D3A', fontFamily: 'inherit', minWidth: 80 }}
        />
        {query && (
          <button onClick={clear} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#9AA3B5', display: 'flex' }}>
            <X size={12} />
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: '#fff', borderRadius: 0, border: '1px solid #EEF1F6',
          boxShadow: '0 8px 32px rgba(11,29,58,.16)', zIndex: 1000,
          overflow: 'hidden',
        }}>
          {suggestions.map((city, i) => (
            <button
              key={city}
              onMouseDown={() => { isSelectingRef.current = true; select(city); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 12px',
                background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left',
                borderBottom: i < suggestions.length - 1 ? '1px solid #F8F9FC' : 'none',
                transition: 'background .1s', fontFamily: 'inherit',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = '#FFF9EE')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <MapPin size={12} color="#D8DDE8" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: '#0B1D3A', fontWeight: 500 }}>
                <strong style={{ color: '#F5A623' }}>{city.slice(0, query.length)}</strong>
                {city.slice(query.length)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}