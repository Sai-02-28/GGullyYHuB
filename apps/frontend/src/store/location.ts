'use client';
import { useState, useEffect } from 'react';

// Simple location store without zustand dependency
// Persists to localStorage
const STORAGE_KEY = 'gh_location';
const INTERACTED_KEY = 'gh_location_interacted';

let globalLocation = (typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null) || 'Bengaluru';
let globalInteracted = (typeof window !== 'undefined' ? localStorage.getItem(INTERACTED_KEY) === 'true' : false);
const listeners: Set<() => void> = new Set();


function getStored(): string {
  if (typeof window === 'undefined') return 'Bengaluru';
  return localStorage.getItem(STORAGE_KEY) || 'Bengaluru';
}

function setStored(loc: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, loc);
    localStorage.setItem(INTERACTED_KEY, 'true');
  }
  globalLocation = loc;
  globalInteracted = true;
  listeners.forEach(fn => fn());
}

// Hook - replaces zustand's create/persist
export function useLocation() {
  const [location, setLocationState] = useState<string>(globalLocation);
  const [hasInteracted, setHasInteracted] = useState<boolean>(globalInteracted);

  useEffect(() => {
    // Hydrate from storage on mount
    const stored = getStored();
    const interacted = typeof window !== 'undefined' ? localStorage.getItem(INTERACTED_KEY) === 'true' : false;
    
    setLocationState(stored);
    setHasInteracted(interacted);
    globalLocation = stored;
    globalInteracted = interacted;

    const update = () => {
      setLocationState(globalLocation);
      setHasInteracted(globalInteracted);
    };
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

  const setLocation = (loc: string) => {
    setStored(loc);
    setLocationState(loc);
    setHasInteracted(true);
  };

  return { location, setLocation, hasInteracted };
}
