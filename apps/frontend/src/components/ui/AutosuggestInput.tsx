import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Plus } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface Suggestion {
  id: string;
  name: string;
  slug: string;
}

interface AutosuggestInputProps {
  categoryId?: string;
  onSelect: (name: string) => void;
  placeholder?: string;
}

export function AutosuggestInput({ categoryId, onSelect, placeholder }: AutosuggestInputProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (q: string) => {
    if (!q.trim()) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await apiClient.get('/capabilities/suggest', {
        params: { q, categoryId }
      });
      setSuggestions(data);
      setIsOpen(true);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) fetchSuggestions(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (name: string) => {
    setQuery('');
    setSuggestions([]);
    setIsOpen(false);
    onSelect(name);
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative">
        <input
          type="text"
          className="inp inp-icon-both w-full"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setIsOpen(true)}
          placeholder={placeholder || "Type capability..."}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              handleSelect(query.trim());
            }
          }}
        />
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        {loading ? (
          <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-gray-400" />
        ) : query.trim() && (
          <button 
            onClick={() => handleSelect(query.trim())}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 hover:bg-orange-50 text-orange-500 rounded-none transition-colors"
            title="Add as new"
          >
            <Plus className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (suggestions.length > 0 || (query.trim() && !loading)) && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 shadow-xl overflow-hidden rounded-none">
          {suggestions.map((s) => (
            <button
              key={s.id}
              className="w-full text-left px-4 py-2.5 text-sm hover:bg-orange-50 flex items-center justify-between group transition-colors"
              onClick={() => handleSelect(s.name)}
            >
              <span className="font-medium text-gray-700">{s.name}</span>
              <span className="text-xs text-gray-400 group-hover:text-orange-300">Existing</span>
            </button>
          ))}
          {query.trim() && !suggestions.some(s => s.name.toLowerCase() === query.toLowerCase()) && (
            <button
              className="w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 flex items-center justify-between group border-t border-gray-50"
              onClick={() => handleSelect(query.trim())}
            >
              <span className="font-bold text-blue-600">Add "{query}"</span>
              <span className="text-xs text-blue-400 uppercase font-black">New Capability</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
