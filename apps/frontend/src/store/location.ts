'use client';
import { useState, useEffect } from 'react';

// Simple location store without zustand dependency
// Persists to localStorage
const STORAGE_KEY = 'gh_location';

let globalLocation = 'Bengaluru';
const listeners: Set<() => void> = new Set();

function getStored(): string {
  if (typeof window === 'undefined') return 'Bengaluru';
  return localStorage.getItem(STORAGE_KEY) || 'Bengaluru';
}

function setStored(loc: string) {
  if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, loc);
  globalLocation = loc;
  listeners.forEach(fn => fn());
}

// Hook - replaces zustand's create/persist
export function useLocation() {
  const [location, setLocationState] = useState<string>(globalLocation);

  useEffect(() => {
    // Hydrate from storage on mount
    const stored = getStored();
    setLocationState(stored);
    globalLocation = stored;

    const update = () => setLocationState(globalLocation);
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

  const setLocation = (loc: string) => {
    setStored(loc);
    setLocationState(loc);
  };

  return { location, setLocation };
}
