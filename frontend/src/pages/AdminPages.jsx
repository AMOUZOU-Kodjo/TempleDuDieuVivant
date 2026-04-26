import { Pencil, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import SectionHeader from '../components/SectionHeader';
import { api, getErrorMessage } from '../lib/api';
import { formatDate } from '../utils/media';

// ================= COMPOSANTS RÉUTILISABLES =================

function DashboardCard({ title, value, help }) {
  return (
    <div className="data-card">
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-black text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{help}</p>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

function ResourceHeader({ title, subtitle, onRefresh }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h3 className="text-2xl font-black text-slate-900">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      <button type="button" onClick={onRefresh} className="btn-secondary">
        <RefreshCw className="h-4 w-4" />
        Actualiser
      </button>
    </div>
  );
}

function ActionButtons({ onEdit, onDelete }) {
  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={onEdit} className="rounded-2xl bg-brand-50 p-2 text-brand-700">
        <Pencil className="h-4 w-4" />
      </button>
      <button type="button" onClick={onDelete} className="rounded-2xl bg-rose-50 p-2 text-rose-600">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

// ================= HOOK CRUD CORRIGÉ AVEC ANTI-DOUBLONS =================

function useCrudResource(endpoint, initialForm, uniqueKeys = []) {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(endpoint);
      setItems(data.items || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de charger les données.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [endpoint]);

  // ✅ Vérification des doublons
  const checkDuplicate = (formData, excludeId = null) => {
    if (uniqueKeys.length === 0) return false;

    return items.some(item => {
      if (excludeId && item.id === excludeId) return false;
      return uniqueKeys.every(key => {
        const formValue = formData[key]?.toString().toLowerCase().trim() || '';
        const itemValue = item[key]?.toString().toLowerCase().trim() || '';
        return formValue === itemValue;
      });
    });
  };

  const save = async () => {
    // ✅ Validation anti-doublon
    if (checkDuplicate(form, editingId)) {
      const duplicateFields = uniqueKeys.join(' et ');
      toast.error(`Un élément avec le même ${duplicateFields} existe déjà.`);
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`${endpoint}/${editingId}`, form);
        toast.success('Mise à jour effectuée.');
      } else {
        await api.post(endpoint, form);
        toast.success('Création effectuée.');
      }
      reset();
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible d’enregistrer.'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Confirmer la suppression ?')) return;
    try {
      await api.delete(`${endpoint}/${id}`);
      toast.success('Suppression effectuée.');
      if (editingId === id) reset();
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de supprimer.'));
    }
  };

  const edit = (item) => {
    setEditingId(item.id);
    setForm({ ...initialForm, ...item });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return { items, form, setForm, editingId, loading, saving, save, remove, edit, reset, load };
}

// ================= PAGE D'ACCUEIL DU DASHBOARD =================

export function DashboardHome() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setSummary(data);
      } catch (error) {
        toast.error(getErrorMessage(error, 'Impossible de charger le tableau de bord.'));
      }
    };
    load();
  }, []);

  return (
    <div>
      <SectionHeader
        badge="Dashboard"
        title="Administration du site Eglise ETDV"
        subtitle="Pilotez les contenus du site, les messages reçus, les abonnements et les paramètres généraux."
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <DashboardCard title="Événements" value={summary?.events ?? '—'} help="Éléments publiés ou brouillons" />
        <DashboardCard title="Programmes" value={summary?.programs ?? '—'} help="Hebdomadaires, mensuels et annuels" />
        <DashboardCard title="Médias" value={summary?.media ?? '—'} help="Photos, vidéos et audios" />
        <DashboardCard title="Messages" value={summary?.messages ?? '—'} help="Messages reçus depuis le site" />
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <DashboardCard title="Abonnés" value={summary?.subscribers ?? '—'} help="Inscriptions via le footer" />
        <DashboardCard title="Témoignages" value={summary?.testimonials ?? '—'} help="Avis affichés sur le site" />
        <DashboardCard title="Statistiques" value={summary?.stats ?? '—'} help="Indicateurs de la communauté" />
        <DashboardCard title="Réseaux sociaux" value={summary?.socials ?? '—'} help="Liens visibles sur le site" />
      </div>
    </div>
  );
}

// ================= GESTION DES ÉVÉNEMENTS =================

export function AdminEventsPage() {
  const resource = useCrudResource('/admin/events', {
    title: '',
    summary: '',
    description: '',
    category: 'news',
    event_date: '',
    location: '',
    image_url: '',
    is_published: true,
  }, ['slug']); // ✅ Évite les doublons par slug

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <div className="data-card">
        <ResourceHeader title={resource.editingId ? 'Modifier un événement' : 'Créer un événement'} subtitle="Tous les événements peuvent être exportés en PDF A5 côté public." onRefresh={resource.load} />
        <div className="space-y-4">
          <Field label="Titre">
            <input 
              className="form-input" 
              value={resource.form.title} 
              onChange={(e) => {
                const title = e.target.value;
                // ✅ Génération automatique du slug
                const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                resource.setForm((prev) => ({ ...prev, title, slug }));
              }} 
            />
          </Field>
          <Field label="Slug (identifiant unique)" hint="Généré automatiquement à partir du titre">
            <input className="form-input bg-slate-50" value={resource.form.slug || ''} readOnly />
          </Field>
          <Field label="Résumé">
            <textarea className="form-textarea" value={resource.form.summary} onChange={(e) => resource.setForm((prev) => ({ ...prev, summary: e.target.value }))} />
          </Field>
          <Field label="Description détaillée">
            <textarea className="form-textarea" value={resource.form.description} onChange={(e) => resource.setForm((prev) => ({ ...prev, description: e.target.value }))} />
          </Field>
          <Field label="Catégorie">
            <select className="form-select" value={resource.form.category} onChange={(e) => resource.setForm((prev) => ({ ...prev, category: e.target.value }))}>
              <option value="news">Nouvelles</option>
              <option value="message">Messages</option>
              <option value="verse">Versets</option>
            </select>
          </Field>
          <Field label="Date de l’événement">
            <input type="date" className="form-input" value={resource.form.event_date || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, event_date: e.target.value }))} />
          </Field>
          <Field label="Lieu">
            <input className="form-input" value={resource.form.location || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, location: e.target.value }))} />
          </Field>
          <Field label="Image (URL)">
            <input className="form-input" value={resource.form.image_url || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, image_url: e.target.value }))} />
          </Field>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={Boolean(resource.form.is_published)} onChange={(e) => resource.setForm((prev) => ({ ...prev, is_published: e.target.checked }))} /> 
            Publier immédiatement
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={resource.save} disabled={resource.saving} className="btn-primary flex-1 justify-center">
              <Save className="h-4 w-4" />
              {resource.saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button type="button" onClick={resource.reset} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Nouveau
            </button>
          </div>
        </div>
      </div>

      <div className="data-card overflow-hidden">
        <ResourceHeader title="Liste des événements" subtitle="Recherche, mise à jour et suppression depuis le dashboard." onRefresh={resource.load} />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4">Titre</th>
                <th className="pb-3 pr-4">Slug</th>
                <th className="pb-3 pr-4">Catégorie</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Statut</th>
                <th className="pb-3 text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resource.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 pr-4 font-semibold text-slate-900">{item.title}</td>
                  <td className="py-4 pr-4 text-xs text-slate-500">{item.slug}</td>
                  <td className="py-4 pr-4 capitalize text-slate-600">{item.category}</td>
                  <td className="py-4 pr-4 text-slate-600">{formatDate(item.event_date)}</td>
                  <td className="py-4 pr-4 text-slate-600">{item.is_published ? 'Publié' : 'Brouillon'}</td>
                  <td className="py-4 text-right">
                    <ActionButtons onEdit={() => resource.edit(item)} onDelete={() => resource.remove(item.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ================= GESTION DES PROGRAMMES =================

export function AdminProgramsPage() {
  const resource = useCrudResource('/admin/programs', {
    title: '',
    description: '',
    frequency: 'weekly',
    start_date: '',
    schedule_time: '',
    location: '',
    is_published: true,
  }, ['slug']); // ✅ Évite les doublons par slug

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <div className="data-card">
        <ResourceHeader title={resource.editingId ? 'Modifier un programme' : 'Créer un programme'} subtitle="Les programmes sont imprimables en PDF A5 depuis la partie publique." onRefresh={resource.load} />
        <div className="space-y-4">
          <Field label="Titre">
            <input 
              className="form-input" 
              value={resource.form.title} 
              onChange={(e) => {
                const title = e.target.value;
                const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                resource.setForm((prev) => ({ ...prev, title, slug }));
              }} 
            />
          </Field>
          <Field label="Slug (identifiant unique)" hint="Généré automatiquement">
            <input className="form-input bg-slate-50" value={resource.form.slug || ''} readOnly />
          </Field>
          <Field label="Description">
            <textarea className="form-textarea" value={resource.form.description} onChange={(e) => resource.setForm((prev) => ({ ...prev, description: e.target.value }))} />
          </Field>
          <Field label="Fréquence">
            <select className="form-select" value={resource.form.frequency} onChange={(e) => resource.setForm((prev) => ({ ...prev, frequency: e.target.value }))}>
              <option value="weekly">Hebdomadaire</option>
              <option value="monthly">Mensuel</option>
              <option value="yearly">Annuel</option>
            </select>
          </Field>
          <Field label="Date">
            <input type="date" className="form-input" value={resource.form.start_date || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, start_date: e.target.value }))} />
          </Field>
          <Field label="Heure">
            <input className="form-input" value={resource.form.schedule_time || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, schedule_time: e.target.value }))} />
          </Field>
          <Field label="Lieu">
            <input className="form-input" value={resource.form.location || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, location: e.target.value }))} />
          </Field>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={Boolean(resource.form.is_published)} onChange={(e) => resource.setForm((prev) => ({ ...prev, is_published: e.target.checked }))} /> 
            Publier immédiatement
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={resource.save} disabled={resource.saving} className="btn-primary flex-1 justify-center">
              <Save className="h-4 w-4" />
              {resource.saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button type="button" onClick={resource.reset} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Nouveau
            </button>
          </div>
        </div>
      </div>

      <div className="data-card overflow-hidden">
        <ResourceHeader title="Liste des programmes" subtitle="Gérez les programmes hebdomadaires, mensuels et annuels." onRefresh={resource.load} />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4">Titre</th>
                <th className="pb-3 pr-4">Fréquence</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Statut</th>
                <th className="pb-3 text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resource.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 pr-4 font-semibold text-slate-900">{item.title}</td>
                  <td className="py-4 pr-4 capitalize text-slate-600">{item.frequency}</td>
                  <td className="py-4 pr-4 text-slate-600">{formatDate(item.start_date)}</td>
                  <td className="py-4 pr-4 text-slate-600">{item.is_published ? 'Publié' : 'Brouillon'}</td>
                  <td className="py-4 text-right">
                    <ActionButtons onEdit={() => resource.edit(item)} onDelete={() => resource.remove(item.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ================= GESTION DE LA GALERIE MÉDIA =================

export function AdminGalleryPage() {
  const resource = useCrudResource('/admin/media', {
    title: '',
    description: '',
    type: 'photo',
    file_url: '',
    thumbnail_url: '',
    is_published: true,
  }, ['title', 'type', 'file_url']); // ✅ Évite les doublons par titre+type+URL

  return (
    <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
      <div className="data-card">
        <ResourceHeader title={resource.editingId ? 'Modifier un média' : 'Ajouter un média'} subtitle="Les médias peuvent être de type photo, vidéo ou audio." onRefresh={resource.load} />
        <div className="space-y-4">
          <Field label="Titre">
            <input className="form-input" value={resource.form.title} onChange={(e) => resource.setForm((prev) => ({ ...prev, title: e.target.value }))} />
          </Field>
          <Field label="Description">
            <textarea className="form-textarea" value={resource.form.description} onChange={(e) => resource.setForm((prev) => ({ ...prev, description: e.target.value }))} />
          </Field>
          <Field label="Type de média">
            <select className="form-select" value={resource.form.type} onChange={(e) => resource.setForm((prev) => ({ ...prev, type: e.target.value }))}>
              <option value="photo">Photo</option>
              <option value="video">Vidéo</option>
              <option value="audio">Audio</option>
            </select>
          </Field>
          <Field label="URL du fichier">
            <input className="form-input" value={resource.form.file_url} onChange={(e) => resource.setForm((prev) => ({ ...prev, file_url: e.target.value }))} />
          </Field>
          <Field label="URL miniature (optionnel)">
            <input className="form-input" value={resource.form.thumbnail_url || ''} onChange={(e) => resource.setForm((prev) => ({ ...prev, thumbnail_url: e.target.value }))} />
          </Field>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={Boolean(resource.form.is_published)} onChange={(e) => resource.setForm((prev) => ({ ...prev, is_published: e.target.checked }))} /> 
            Publier immédiatement
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={resource.save} disabled={resource.saving} className="btn-primary flex-1 justify-center">
              <Save className="h-4 w-4" />
              {resource.saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button type="button" onClick={resource.reset} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Nouveau
            </button>
          </div>
        </div>
      </div>

      <div className="data-card overflow-hidden">
        <ResourceHeader title="Bibliothèque multimédia" subtitle="Les photos apparaissent en grille et les audios/vidéos en liste côté public." onRefresh={resource.load} />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4">Titre</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Téléch.</th>
                <th className="pb-3 pr-4">Statut</th>
                <th className="pb-3 text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resource.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 pr-4 font-semibold text-slate-900">{item.title}</td>
                  <td className="py-4 pr-4 capitalize text-slate-600">{item.type}</td>
                  <td className="py-4 pr-4 text-slate-600">{item.download_count || 0}</td>
                  <td className="py-4 pr-4 text-slate-600">{item.is_published ? 'Publié' : 'Brouillon'}</td>
                  <td className="py-4 text-right">
                    <ActionButtons onEdit={() => resource.edit(item)} onDelete={() => resource.remove(item.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ================= GESTION DES MESSAGES =================

export function AdminMessagesPage() {
  const [items, setItems] = useState([]);
  
  const load = async () => {
    try {
      const { data } = await api.get('/admin/messages');
      setItems(data.items || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de charger les messages.'));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/admin/messages/${id}/read`);
      toast.success('Message marqué comme lu.');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de mettre à jour le message.'));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Supprimer ce message ?')) return;
    try {
      await api.delete(`/admin/messages/${id}`);
      toast.success('Message supprimé.');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de supprimer le message.'));
    }
  };

  return (
    <div className="data-card">
      <ResourceHeader title="Messages reçus" subtitle="Tous les messages envoyés depuis le formulaire de contact." onRefresh={load} />
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="rounded-3xl border border-slate-100 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex-1">
                <p className="text-lg font-bold text-slate-900">{item.subject}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {item.full_name} • {item.email} • {item.phone || '—'} • {formatDate(item.created_at)}
                </p>
                <p className="mt-4 text-sm leading-8 text-slate-600">{item.message}</p>
              </div>
              <div className="flex gap-2">
                {!item.is_read && (
                  <button type="button" onClick={() => markRead(item.id)} className="btn-secondary">
                    Marquer comme lu
                  </button>
                )}
                <button type="button" onClick={() => remove(item.id)} className="btn-secondary text-rose-600">
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            Aucun message reçu pour le moment.
          </div>
        )}
      </div>
    </div>
  );
}

// ================= GESTION DES ABONNÉS =================

export function AdminSubscribersPage() {
  const [items, setItems] = useState([]);
  
  const load = async () => {
    try {
      const { data } = await api.get('/admin/subscribers');
      setItems(data.items || []);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de charger les abonnés.'));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Supprimer cet abonné ?')) return;
    try {
      await api.delete(`/admin/subscribers/${id}`);
      toast.success('Abonné supprimé.');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de supprimer cet abonné.'));
    }
  };

  return (
    <div className="data-card">
      <ResourceHeader title="Liste des abonnés" subtitle="Abonnements collectés depuis le footer du site." onRefresh={load} />
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100 text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="pb-3 pr-4">Nom complet</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Date</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="py-4 pr-4 font-semibold text-slate-900">{item.full_name}</td>
                <td className="py-4 pr-4 text-slate-600">{item.email}</td>
                <td className="py-4 pr-4 text-slate-600">{formatDate(item.created_at)}</td>
                <td className="py-4 text-right">
                  <button type="button" onClick={() => remove(item.id)} className="rounded-2xl bg-rose-50 p-2 text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ================= PARAMÈTRES GÉNÉRAUX =================

export function AdminSettingsPage() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/settings');
      setForm(data.item || {});
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de charger les paramètres.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings', form);
      toast.success('Paramètres sauvegardés.');
      load();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible de sauvegarder les paramètres.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="data-card text-sm text-slate-500">Chargement des paramètres...</div>;

  return (
    <div className="data-card">
      <ResourceHeader title="Paramètres généraux du site" subtitle="Logo, messages d’accueil, sections À propos, contacts et Google Maps." onRefresh={load} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Nom de l’église">
          <input className="form-input" value={form.church_name || ''} onChange={(e) => setForm((prev) => ({ ...prev, church_name: e.target.value }))} />
        </Field>
        <Field label="Logo (URL)">
          <input className="form-input" value={form.logo_url || ''} onChange={(e) => setForm((prev) => ({ ...prev, logo_url: e.target.value }))} />
        </Field>
        <Field label="Email de contact">
          <input className="form-input" value={form.contact_email || ''} onChange={(e) => setForm((prev) => ({ ...prev, contact_email: e.target.value }))} />
        </Field>
        <Field label="Téléphone">
          <input className="form-input" value={form.contact_phone || ''} onChange={(e) => setForm((prev) => ({ ...prev, contact_phone: e.target.value }))} />
        </Field>
        <Field label="Adresse" hint="Adresse cliquable affichée sur la page contact et dans le footer">
          <input className="form-input" value={form.contact_address || ''} onChange={(e) => setForm((prev) => ({ ...prev, contact_address: e.target.value }))} />
        </Field>
        <Field label="Lien Google Maps">
          <input className="form-input" value={form.map_link || ''} onChange={(e) => setForm((prev) => ({ ...prev, map_link: e.target.value }))} />
        </Field>
        <Field label="URL Google Maps Embed" hint="Exemple : https://www.google.com/maps?q=...&amp;output=embed">
          <input className="form-input" value={form.map_embed_url || ''} onChange={(e) => setForm((prev) => ({ ...prev, map_embed_url: e.target.value }))} />
        </Field>
        <Field label="Référence du verset">
          <input className="form-input" value={form.verse_reference || ''} onChange={(e) => setForm((prev) => ({ ...prev, verse_reference: e.target.value }))} />
        </Field>
        <Field label="Message d’accueil">
          <textarea className="form-textarea md:min-h-[140px]" value={form.welcome_message || ''} onChange={(e) => setForm((prev) => ({ ...prev, welcome_message: e.target.value }))} />
        </Field>
        <Field label="Verset principal">
          <textarea className="form-textarea md:min-h-[140px]" value={form.verse_text || ''} onChange={(e) => setForm((prev) => ({ ...prev, verse_text: e.target.value }))} />
        </Field>
        <Field label="Notre histoire">
          <textarea className="form-textarea" value={form.about_history || ''} onChange={(e) => setForm((prev) => ({ ...prev, about_history: e.target.value }))} />
        </Field>
        <Field label="Notre engagement">
          <textarea className="form-textarea" value={form.about_commitment || ''} onChange={(e) => setForm((prev) => ({ ...prev, about_commitment: e.target.value }))} />
        </Field>
        <Field label="Notre mission">
          <textarea className="form-textarea" value={form.about_mission || ''} onChange={(e) => setForm((prev) => ({ ...prev, about_mission: e.target.value }))} />
        </Field>
        <Field label="Notre impact">
          <textarea className="form-textarea" value={form.about_impact || ''} onChange={(e) => setForm((prev) => ({ ...prev, about_impact: e.target.value }))} />
        </Field>
      </div>
      <div className="mt-6 flex justify-end">
        <button type="button" onClick={save} disabled={saving} className="btn-primary">
          <Save className="h-4 w-4" />
          {saving ? 'Sauvegarde...' : 'Enregistrer les paramètres'}
        </button>
      </div>
    </div>
  );
}

// ================= GESTION DES RÉSEAUX SOCIAUX =================

export function AdminSocialsPage() {
  const resource = useCrudResource('/admin/socials', {
    platform: '',
    label: '',
    url: '',
    sort_order: 0,
  }, ['platform']); // ✅ Empêche les doublons de plateforme

  // Liste des plateformes suggérées avec leurs icônes
  const suggestedPlatforms = [
    { name: 'facebook', label: 'Facebook', url: 'https://facebook.com/' },
    { name: 'instagram', label: 'Instagram', url: 'https://instagram.com/' },
    { name: 'youtube', label: 'YouTube', url: 'https://youtube.com/' },
    { name: 'whatsapp', label: 'WhatsApp', url: 'https://wa.me/' },
    { name: 'twitter', label: 'Twitter', url: 'https://twitter.com/' },
    { name: 'linkedin', label: 'LinkedIn', url: 'https://linkedin.com/' },
    { name: 'tiktok', label: 'TikTok', url: 'https://tiktok.com/@' },
    { name: 'telegram', label: 'Telegram', url: 'https://t.me/' },
  ];

  const handlePlatformSelect = (platform) => {
    resource.setForm({
      platform: platform.name,
      label: platform.label,
      url: platform.url,
      sort_order: resource.items.length + 1,
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <div className="data-card">
        <ResourceHeader title={resource.editingId ? 'Modifier un lien' : 'Ajouter un réseau social'} subtitle="Facebook, Instagram, YouTube, WhatsApp ou autre lien utile." onRefresh={resource.load} />
        
        {/* ✅ Suggestions de plateformes */}
        {!resource.editingId && (
          <div className="mb-4">
            <p className="text-xs text-slate-500 mb-2">Suggestions :</p>
            <div className="flex flex-wrap gap-2">
              {suggestedPlatforms.map((platform) => (
                <button
                  key={platform.name}
                  type="button"
                  onClick={() => handlePlatformSelect(platform)}
                  className="px-3 py-1 text-xs rounded-full bg-slate-100 hover:bg-brand-100 text-slate-700 hover:text-brand-700 transition-colors"
                >
                  {platform.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <Field label="Plateforme" hint="Utilisez des noms en minuscules sans espaces">
            <input 
              className="form-input" 
              value={resource.form.platform} 
              onChange={(e) => resource.setForm((prev) => ({ ...prev, platform: e.target.value.toLowerCase() }))} 
              placeholder="ex: whatsapp"
            />
          </Field>
          <Field label="Libellé affiché">
            <input 
              className="form-input" 
              value={resource.form.label} 
              onChange={(e) => resource.setForm((prev) => ({ ...prev, label: e.target.value }))} 
              placeholder="ex: WhatsApp"
            />
          </Field>
          <Field label="URL complète">
            <input 
              className="form-input" 
              value={resource.form.url} 
              onChange={(e) => resource.setForm((prev) => ({ ...prev, url: e.target.value }))} 
              placeholder="https://..."
            />
          </Field>
          <Field label="Ordre d'affichage">
            <input 
              type="number" 
              className="form-input" 
              value={resource.form.sort_order || 0} 
              onChange={(e) => resource.setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) }))} 
            />
          </Field>
          <div className="flex gap-3">
            <button type="button" onClick={resource.save} disabled={resource.saving} className="btn-primary flex-1 justify-center">
              <Save className="h-4 w-4" />
              {resource.saving ? 'Enregistrement...' : 'Enregistrer'}
            </button>
            <button type="button" onClick={resource.reset} className="btn-secondary">
              <Plus className="h-4 w-4" />
              Nouveau
            </button>
          </div>
        </div>
      </div>

      <div className="data-card overflow-hidden">
        <ResourceHeader title="Liens sociaux" subtitle="Ordonnés et visibles sur l’accueil et le footer." onRefresh={resource.load} />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="pb-3 pr-4">Plateforme</th>
                <th className="pb-3 pr-4">Libellé</th>
                <th className="pb-3 pr-4">URL</th>
                <th className="pb-3 pr-4">Ordre</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resource.items
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
                .map((item) => (
                  <tr key={item.id}>
                    <td className="py-4 pr-4 capitalize font-semibold text-slate-900">
                      {item.platform}
                    </td>
                    <td className="py-4 pr-4 text-slate-600">{item.label}</td>
                    <td className="py-4 pr-4 text-slate-600">
                      <a href={item.url} target="_blank" rel="noreferrer" className="text-brand-700 underline text-xs">
                        Ouvrir
                      </a>
                    </td>
                    <td className="py-4 pr-4 text-slate-600">{item.sort_order || 0}</td>
                    <td className="py-4 text-right">
                      <ActionButtons onEdit={() => resource.edit(item)} onDelete={() => resource.remove(item.id)} />
                    </td>
                  </tr>
                ))}
              {resource.items.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-500">
                    Aucun lien social. Ajoutez-en un !
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ================= GESTION DE LA COMMUNAUTÉ (STATS + TÉMOIGNAGES) =================

export function AdminCommunityPage() {
  // ✅ Statistiques : unicité par label
  const statsResource = useCrudResource('/admin/stats', 
    { label: '', value: '', description: '', sort_order: 0 },
    ['label']
  );
  
  // ✅ Témoignages : unicité par auteur + contenu
  const testimonialsResource = useCrudResource('/admin/testimonials', 
    { author_name: '', role: '', content: '', is_published: true },
    ['author_name', 'content']
  );

  return (
    <div className="space-y-6">
      {/* Section Statistiques */}
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <div className="data-card">
          <ResourceHeader 
            title={statsResource.editingId ? 'Modifier une statistique' : 'Ajouter une statistique'} 
            subtitle="Visible sur l’accueil et la page À propos." 
            onRefresh={statsResource.load} 
          />
          <div className="space-y-4">
            <Field label="Libellé" hint="Ex: Membres actifs, Programmes annuels...">
              <input 
                className="form-input" 
                value={statsResource.form.label} 
                onChange={(e) => statsResource.setForm((prev) => ({ ...prev, label: e.target.value }))} 
              />
            </Field>
            <Field label="Valeur" hint="Ex: +850, 52, 18...">
              <input 
                className="form-input" 
                value={statsResource.form.value} 
                onChange={(e) => statsResource.setForm((prev) => ({ ...prev, value: e.target.value }))} 
              />
            </Field>
            <Field label="Description (optionnel)">
              <textarea 
                className="form-textarea" 
                value={statsResource.form.description || ''} 
                onChange={(e) => statsResource.setForm((prev) => ({ ...prev, description: e.target.value }))} 
                rows="2"
              />
            </Field>
            <Field label="Ordre d'affichage">
              <input 
                type="number" 
                className="form-input" 
                value={statsResource.form.sort_order || 0} 
                onChange={(e) => statsResource.setForm((prev) => ({ ...prev, sort_order: Number(e.target.value) }))} 
              />
            </Field>
            <div className="flex gap-3">
              <button type="button" onClick={statsResource.save} disabled={statsResource.saving} className="btn-primary flex-1 justify-center">
                <Save className="h-4 w-4" />
                {statsResource.saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button type="button" onClick={statsResource.reset} className="btn-secondary">
                <Plus className="h-4 w-4" />
                Nouveau
              </button>
            </div>
          </div>
        </div>
        
        <div className="data-card overflow-hidden">
          <ResourceHeader title="Statistiques de la communauté" subtitle="Indicateurs clés affichés sur le site." onRefresh={statsResource.load} />
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="pb-3 pr-4">Libellé</th>
                  <th className="pb-3 pr-4">Valeur</th>
                  <th className="pb-3 pr-4">Ordre</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statsResource.items
                  .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
                  .map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 pr-4 font-semibold text-slate-900">{item.label}</td>
                      <td className="py-4 pr-4 text-slate-600">{item.value}</td>
                      <td className="py-4 pr-4 text-slate-600">{item.sort_order || 0}</td>
                      <td className="py-4 text-right">
                        <ActionButtons onEdit={() => statsResource.edit(item)} onDelete={() => statsResource.remove(item.id)} />
                      </td>
                    </tr>
                  ))}
                {statsResource.items.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-500">
                      Aucune statistique. Ajoutez-en une !
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Section Témoignages */}
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <div className="data-card">
          <ResourceHeader 
            title={testimonialsResource.editingId ? 'Modifier un témoignage' : 'Ajouter un témoignage'} 
            subtitle="Affiché sur la page À propos." 
            onRefresh={testimonialsResource.load} 
          />
          <div className="space-y-4">
            <Field label="Nom de l'auteur">
              <input 
                className="form-input" 
                value={testimonialsResource.form.author_name} 
                onChange={(e) => testimonialsResource.setForm((prev) => ({ ...prev, author_name: e.target.value }))} 
              />
            </Field>
            <Field label="Rôle / fonction">
              <input 
                className="form-input" 
                value={testimonialsResource.form.role || ''} 
                onChange={(e) => testimonialsResource.setForm((prev) => ({ ...prev, role: e.target.value }))} 
                placeholder="Ex: Fidèle, Jeune engagé, Diacre..."
              />
            </Field>
            <Field label="Témoignage">
              <textarea 
                className="form-textarea" 
                value={testimonialsResource.form.content} 
                onChange={(e) => testimonialsResource.setForm((prev) => ({ ...prev, content: e.target.value }))} 
                rows="4"
              />
            </Field>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
              <input 
                type="checkbox" 
                checked={Boolean(testimonialsResource.form.is_published)} 
                onChange={(e) => testimonialsResource.setForm((prev) => ({ ...prev, is_published: e.target.checked }))} 
              /> 
              Publier immédiatement sur le site
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={testimonialsResource.save} disabled={testimonialsResource.saving} className="btn-primary flex-1 justify-center">
                <Save className="h-4 w-4" />
                {testimonialsResource.saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button type="button" onClick={testimonialsResource.reset} className="btn-secondary">
                <Plus className="h-4 w-4" />
                Nouveau
              </button>
            </div>
          </div>
        </div>
        
        <div className="data-card overflow-hidden">
          <ResourceHeader title="Témoignages des fidèles" subtitle="Témoignages visibles publiquement sur la page À propos." onRefresh={testimonialsResource.load} />
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {testimonialsResource.items.map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-100 p-5 bg-white">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-slate-900">{item.author_name}</p>
                      {item.role && (
                        <span className="text-xs text-slate-400">• {item.role}</span>
                      )}
                      {!item.is_published && (
                        <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">Brouillon</span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-600 italic">"{item.content}"</p>
                  </div>
                  <ActionButtons 
                    onEdit={() => testimonialsResource.edit(item)} 
                    onDelete={() => testimonialsResource.remove(item.id)} 
                  />
                </div>
              </div>
            ))}
            {testimonialsResource.items.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                Aucun témoignage. Ajoutez-en un !
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}