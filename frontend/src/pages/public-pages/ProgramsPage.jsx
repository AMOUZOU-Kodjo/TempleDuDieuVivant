import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import FiltersBar from '../../components/FiltersBar';
import ProgramCard from '../../components/ProgramCard';
import SectionHeader from '../../components/SectionHeader';
import { api } from '../../lib/api';
import { downloadPublicFile } from '../../utils/media';

export function ProgramsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [frequency, setFrequency] = useState('all');

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/public/programs', {
          params: { search, frequency: frequency === 'all' ? undefined : frequency },
        });
        setItems(data.items || []);
      } catch {
        toast.error('Impossible de charger les programmes.');
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search, frequency]);

  const handleDownloadPdf = (id) => {
    downloadPublicFile(`${api.defaults.baseURL}/public/programs/${id}/pdf`, `programme-${id}.pdf`);
  };

  return (
    <main className="container-shell py-16">
      <SectionHeader
        badge="Programmes"
        title="Programmes hebdomadaires, mensuels et annuels"
        subtitle="Consultez et imprimez facilement chaque programme depuis le site."
      />

      <FiltersBar
        search={search}
        onSearchChange={setSearch}
        activeFilter={frequency}
        onFilterChange={setFrequency}
        searchPlaceholder="Rechercher un programme..."
        filters={[
          { label: 'Tous', value: 'all' },
          { label: 'Hebdomadaires', value: 'weekly' },
          { label: 'Mensuels', value: 'monthly' },
          { label: 'Annuels', value: 'yearly' },
        ]}
      />

      {loading ? (
        <div className="data-card text-center text-sm text-slate-500">Chargement des programmes...</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <ProgramCard key={item.id} item={item} onDownloadPdf={handleDownloadPdf} />
          ))}
        </div>
      )}
    </main>
  );
}
