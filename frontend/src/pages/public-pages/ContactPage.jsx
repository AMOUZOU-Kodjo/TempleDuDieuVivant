import { Mail, MapPin, MessageSquareQuote, Phone, Send } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import SectionHeader from '../../components/SectionHeader';
import { api, getErrorMessage } from '../../lib/api';
import { useSiteData } from './useSiteData';

export function ContactPage() {
  const { settings } = useSiteData();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    website: '',
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post('/public/contact', form);
      toast.success('Votre message a été envoyé avec succès.');
      setForm({ fullName: '', email: '', phone: '', subject: '', message: '', website: '' });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Impossible d’envoyer le message.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container-shell py-16">
      <SectionHeader
        badge="Contact"
        title="Restons en lien"
        subtitle="Envoyez un message, obtenez nos coordonnées et localisez facilement l’église."
      />

      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <a href={`mailto:${settings.contact_email}`} className="data-card flex items-start gap-4 hover:border-brand-200">
            <Mail className="mt-1 h-6 w-6 text-brand-600" />
            <div>
              <p className="font-bold text-slate-900">Adresse email</p>
              <p className="mt-1 text-sm text-slate-600">{settings.contact_email}</p>
            </div>
          </a>
          <a href={`tel:${settings.contact_phone}`} className="data-card flex items-start gap-4 hover:border-brand-200">
            <Phone className="mt-1 h-6 w-6 text-brand-600" />
            <div>
              <p className="font-bold text-slate-900">Téléphone</p>
              <p className="mt-1 text-sm text-slate-600">{settings.contact_phone}</p>
            </div>
          </a>
          <a href={settings.map_link} target="_blank" rel="noreferrer" className="data-card flex items-start gap-4 hover:border-brand-200">
            <MapPin className="mt-1 h-6 w-6 text-brand-600" />
            <div>
              <p className="font-bold text-slate-900">Adresse</p>
              <p className="mt-1 text-sm text-slate-600">{settings.contact_address}</p>
            </div>
          </a>
          <div className="overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-soft">
            <iframe
              title="Localisation Eglise ETDV"
              src={settings.map_embed_url || 'https://www.google.com/maps?q=Porto-Novo&output=embed'}
              className="h-[320px] w-full"
              loading="lazy"
            />
          </div>
        </div>

        <div className="data-card">
          <div className="flex items-center gap-3">
            <MessageSquareQuote className="h-7 w-7 text-brand-600" />
            <div>
              <h3 className="text-2xl font-black text-slate-900">Envoyez-nous un message</h3>
              <p className="text-sm text-slate-500">Les messages seront transmis par email à l’administration.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
            <input className="form-input md:col-span-2" placeholder="Nom complet" value={form.fullName} onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))} required />
            <input className="form-input" type="email" placeholder="Adresse email" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} required />
            <input className="form-input" placeholder="Téléphone" value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))} />
            <input className="form-input md:col-span-2" placeholder="Sujet" value={form.subject} onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))} required />
            <textarea className="form-textarea md:col-span-2" placeholder="Votre message" value={form.message} onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))} required />
            <input type="text" className="hidden" tabIndex="-1" autoComplete="off" value={form.website} onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))} />
            <button type="submit" disabled={loading} className="btn-primary md:col-span-2 justify-center">
              <Send className="h-4 w-4" />
              {loading ? 'Envoi en cours...' : 'Envoyer le message'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
