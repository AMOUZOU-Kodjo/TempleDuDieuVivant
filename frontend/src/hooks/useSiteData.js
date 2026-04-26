// hooks/useSiteData.js
import { useState, useEffect, useRef } from 'react';

export function useSiteData() {
  const [data, setData] = useState({ 
    settings: null, 
    socials: [],
    stats: [], 
    testimonials: [] 
  });
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  useEffect(() => {
    // ✅ Éviter les appels multiples
    if (hasFetched.current) return;
    hasFetched.current = true;
    
    const fetchData = async () => {
      try {
        const response = await fetch('/api/site-data');
        const result = await response.json();
        
        // ✅ Dédoublonner une dernière fois côté frontend
        setData({
          settings: result.settings,
          socials: result.socials || [],
          stats: Array.from(new Map((result.stats || []).map(s => [s.label, s])).values()),
          testimonials: Array.from(new Map((result.testimonials || []).map(t => [t.id, t])).values())
        });
      } catch (error) {
        console.error('Erreur:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  return { ...data, loading };
}