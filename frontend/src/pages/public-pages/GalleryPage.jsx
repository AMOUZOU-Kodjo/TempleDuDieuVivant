import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import FiltersBar from '../../components/FiltersBar';
import MediaModal from '../../components/MediaModal';
import SectionHeader from '../../components/SectionHeader';
import { api } from '../../lib/api';
import { MediaList, PhotoGrid } from './shared';

export function GalleryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/public/media', {
          params: { search, type: type === 'all' ? undefined : type },
        });
        setItems(data.items || []);
      } catch {
        toast.error('Impossible de charger la galerie.');
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search, type]);

  const photos = useMemo(() => items.filter((item) => item.type === 'photo'), [items]);
  const videos = useMemo(() => items.filter((item) => item.type === 'video'), [items]);
  const audios = useMemo(() => items.filter((item) => item.type === 'audio'), [items]);

  return (
    <main className="container-shell py-16">
      <SectionHeader
        badge="Galerie"
        title="Photos, vidéos et audios de la communauté"
        subtitle="Des médias filtrables, téléchargeables et jouables en un clic."
      />

      <FiltersBar
        search={search}
        onSearchChange={setSearch}
        activeFilter={type}
        onFilterChange={setType}
        searchPlaceholder="Rechercher un média..."
        filters={[
          { label: 'Tous', value: 'all' },
          { label: 'Photos', value: 'photo' },
          { label: 'Vidéos', value: 'video' },
          { label: 'Audios', value: 'audio' },
        ]}
      />

      {loading ? (
        <div className="data-card text-center text-sm text-slate-500">Chargement des médias...</div>
      ) : (
        <div className="space-y-12">
          {(type === 'all' || type === 'photo') && photos.length > 0 && (
            <section>
              <SectionHeader badge="Photos" title="Moments en images" subtitle="Les photos restent compactes et s’ouvrent en grand uniquement au clic." />
              <PhotoGrid items={photos} onOpen={setSelectedMedia} />
            </section>
          )}

          {(type === 'all' || type === 'video') && videos.length > 0 && (
            <section>
              <SectionHeader badge="Vidéos" title="Liste des vidéos" subtitle="Les vidéos s’affichent en liste pour une consultation claire et rapide." />
              <MediaList items={videos} onOpen={setSelectedMedia} label="vidéo" />
            </section>
          )}

          {(type === 'all' || type === 'audio') && audios.length > 0 && (
            <section>
              <SectionHeader badge="Audios" title="Liste des audios" subtitle="Les audios sont lisibles, téléchargeables et adaptés à une utilisation mobile ou desktop." />
              <MediaList items={audios} onOpen={setSelectedMedia} label="audio" />
            </section>
          )}
        </div>
      )}

      <MediaModal open={Boolean(selectedMedia)} media={selectedMedia} onClose={() => setSelectedMedia(null)} />
    </main>
  );
}
