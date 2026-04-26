import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

export const defaultSiteData = {
  settings: {
    church_name: 'Eglise ETDV',
    logo_url: '/logo-etdv.svg',
    welcome_message: 'Nous sommes heureux de vous accueillir...',
    // ... tes autres réglages par défaut
  },
  socials: [],
  stats: [],
  testimonials: [],
};

// ASTUCE : On crée une variable CACHE à l'extérieur pour stocker les données une fois chargées
let cachedData = null;

export function useSiteData() {
  const [data, setData] = useState(cachedData || defaultSiteData);
  const [loading, setLoading] = useState(!cachedData);

  useEffect(() => {
    // Si on a déjà les données, on ne refait pas l'appel API
    if (cachedData) {
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const response = await api.get('/public/site-data');
        const newData = {
          settings: { ...defaultSiteData.settings, ...(response.data.settings || {}) },
          socials: response.data.socials || [],
          stats: response.data.stats || [],
          testimonials: response.data.testimonials || [],
        };
        
        cachedData = newData; // On remplit le cache
        setData(newData);
      } catch (error) {
        console.error("Erreur chargement site data:", error);
        setData(defaultSiteData);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return { ...data, loading };
}