import {
  Facebook,
  Instagram,
  Youtube,
  Send,
  Mail,
  Phone,
  MapPin,
  Clock,
  ChevronUp,
  Loader2,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import { api, getErrorMessage } from '../lib/api';
import { FaFacebook, FaInstagram, FaYoutube, FaWhatsapp } from 'react-icons/fa';

// ==================== CONFIGURATION ====================
const SOCIAL_ICON_MAP = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  youtube: FaYoutube,
  whatsapp: FaWhatsapp,
};

const DEFAULT_SETTINGS = {
  church_name: 'Eglise ETDV',
  footer_tagline: 'Une présence digitale moderne au service de la foi.',
  contact_email: 'phypsipy@gmail.com',
  contact_phone: '+000 00 00 00 00',
  contact_address: 'Adresse de l’église',
  map_link: 'https://maps.google.com',
  logo_url: '/logo-etdv.svg',
  founded_year: 2000,
  newsletter_title: 'Recevez les nouvelles de la communauté',
  newsletter_description:
    'Enregistrez votre nom complet et votre email pour recevoir les annonces importantes et les prochains programmes.',
  copyright_text: 'Tous droits réservés.',
};

const DEFAULT_NAV_LINKS = [
  { id: 'nav-home', name: 'Accueil', path: '/' },
  { id: 'nav-about', name: 'À propos', path: '/a-propos' },
  { id: 'nav-events', name: 'Événements', path: '/evenements' },
  { id: 'nav-gallery', name: 'Galerie', path: '/galerie' },
  { id: 'nav-contact', name: 'Contact', path: '/contact' },
];

const DEFAULT_QUICK_LINKS = [
  { id: 'quick-contact', name: 'Contact', path: '/contact' },
  { id: 'quick-gallery', name: 'Galerie', path: '/galerie' },
  { id: 'quick-events', name: 'Événements', path: '/evenements' },
];

const DEFAULT_LEGAL_LINKS = [
  { id: 'legal-terms', name: 'Mentions légales', path: '/legal' },
  { id: 'legal-privacy', name: 'Confidentialité', path: '/privacy' },
  { id: 'legal-cookies', name: 'Cookies', path: '/cookies' },
];

const DEFAULT_OPENING_HOURS = [];

const INITIAL_STATE = {
  settings: DEFAULT_SETTINGS,
  socials: [],
  navigationLinks: DEFAULT_NAV_LINKS,
  quickLinks: DEFAULT_QUICK_LINKS,
  legalLinks: DEFAULT_LEGAL_LINKS,
  openingHours: DEFAULT_OPENING_HOURS,
  stats: {
    subscribers: 0,
    yearFounded: DEFAULT_SETTINGS.founded_year,
  },
};

// ==================== HELPERS ====================
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function isExternalUrl(value) {
  return /^https?:\/\//i.test(String(value || ''));
}

function normalizeLinks(items, fallback = []) {
  if (!Array.isArray(items) || items.length === 0) return fallback;

  return items
    .filter(Boolean)
    .map((item, index) => {
      const name = item.name || item.label || item.title || '';
      const path = item.path || item.url || item.href || '';

      if (!name || !path) return null;

      return {
        id: item.id ?? `${name}-${index}`,
        name,
        path,
        external: Boolean(item.external) || isExternalUrl(path),
      };
    })
    .filter(Boolean);
}
function normalizeSocials(items) {
  if (!Array.isArray(items)) return [];

  const uniquePlatforms = new Map();

  items.forEach((item) => {
    if (item?.platform && item?.url && item.is_active !== false) {
      // On utilise le nom de la plateforme comme clé unique
      // Si "facebook" existe déjà, il ne sera pas ajouté une seconde fois
      if (!uniquePlatforms.has(item.platform.toLowerCase())) {
        uniquePlatforms.set(item.platform.toLowerCase(), {
          id: item.id,
          platform: item.platform,
          url: item.url,
        });
      }
    }
  });

  return Array.from(uniquePlatforms.values());
}
// function normalizeSocials(items) {
//   if (!Array.isArray(items)) return [];

//   return items
//     .filter((item) => item?.platform && item?.url)
//     .filter((item) => item.is_active !== false)
//     .map((item, index) => ({
//       id: item.id ?? `social-${index}`,
//       platform: String(item.platform),
//       url: String(item.url),
//     }));
// }

function normalizeOpeningHours(items) {
  if (!Array.isArray(items)) return [];

  return items
    .filter(Boolean)
    .map((item, index) => {
      const day = item.day || item.label || '';
      const hours = item.hours || item.value || '';

      if (!day || !hours) return null;

      return {
        id: item.id ?? `hours-${index}`,
        day,
        hours,
      };
    })
    .filter(Boolean);
}

function normalizeSiteData(payload = {}) {
  const settings = {
    ...DEFAULT_SETTINGS,
    ...(payload.settings || {}),
  };

  const subscribers =
    Number(
      payload?.stats?.subscribers ??
        payload?.stats?.subscriber_count ??
        payload?.subscribers_count ??
        payload?.subscribersCount ??
        0,
    ) || 0;

  const yearFounded =
    Number(
      payload?.stats?.yearFounded ??
        payload?.stats?.year_founded ??
        settings.founded_year ??
        DEFAULT_SETTINGS.founded_year,
    ) || DEFAULT_SETTINGS.founded_year;

  return {
    settings,
    socials: normalizeSocials(payload.socials || payload.social_links || []),
    navigationLinks: normalizeLinks(
      payload.navigationLinks || payload.navigation_links,
      DEFAULT_NAV_LINKS,
    ),
    quickLinks: normalizeLinks(
      payload.quickLinks || payload.quick_links,
      DEFAULT_QUICK_LINKS,
    ),
    legalLinks: normalizeLinks(
      payload.legalLinks || payload.legal_links,
      DEFAULT_LEGAL_LINKS,
    ),
    openingHours: normalizeOpeningHours(
      payload.openingHours || payload.opening_hours || DEFAULT_OPENING_HOURS,
    ),
    stats: {
      subscribers,
      yearFounded,
    },
  };
}

// ==================== SOUS-COMPOSANTS ====================
function SectionTitle({ children }) {
  return (
    <h3 className="mb-4 flex items-center gap-3 text-lg font-bold text-white">
      <span>{children}</span>
      <span className="h-px flex-1 bg-gradient-to-r from-brand-400/60 to-transparent" />
    </h3>
  );
}

function FooterLinkItem({ item, className = '', activeClassName = '', isActive = false }) {
  if (!item?.path) return null;

  const finalClassName = `${className} ${isActive ? activeClassName : ''}`.trim();

  if (item.external) {
    return (
      <a href={item.path} target="_blank" rel="noreferrer" className={finalClassName}>
        {item.name}
      </a>
    );
  }

  return (
    <Link to={item.path} className={finalClassName}>
      {item.name}
    </Link>
  );
}

function ContactRow({ icon: Icon, href, children, external = false }) {
  const inner = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
        <Icon className="h-4 w-4 text-brand-400" />
      </span>
      <span className="text-sm font-bold text-white transition group-hover:text-brand-300">{children}</span>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
        className="group inline-flex items-center gap-3"
      >
        {inner}
      </a>
    );
  }

  return <div className="inline-flex items-center gap-3">{inner}</div>;
}

function NewsletterCard({ title, description, loading, onSubmit }) {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
    };

    if (!payload.fullName) {
      setError('Veuillez renseigner votre nom complet.');
      return;
    }

    if (!isValidEmail(payload.email)) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }

    try {
      await onSubmit(payload);
      setSuccess(true);
      setForm({ fullName: '', email: '' });

      window.setTimeout(() => {
        setSuccess(false);
      }, 3000);
    } catch {
      // Le toast d'erreur est géré dans le composant parent
    }
  };

  return (
    <div className="rounded-3xl bg-base-200 text-base-content border p-6">
      <span className="badge-soft">S’abonner</span>

      <h3 className="mt-4 text-2xl font-bold text-white">{title}</h3>

      <p className="mt-2 text-sm leading-7 text-slate-300">{description}</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          type="text"
          placeholder="Nom complet"
          className="form-input bg-white/95"
          value={form.fullName}
          onChange={updateField('fullName')}
          required
        />

        <input
          type="email"
          placeholder="Adresse email"
          className="form-input bg-white/95"
          value={form.email}
          onChange={updateField('email')}
          required
        />

        {error ? (
          <p className="flex items-center gap-2 text-sm text-red-300">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading || success}
          className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Envoi en cours...</span>
            </>
          ) : success ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Inscription enregistrée</span>
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              <span>S’abonner</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 280);
    };

    window.addEventListener('scroll', onScroll);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const handleClick = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Retour en haut"
      className="fixed bottom-6 right-6 z-50 rounded-full bg-brand-600 p-3 text-white shadow-lg transition hover:bg-brand-700"
    >
      <ChevronUp className="h-5 w-5" />
    </button>
  );
}

// ==================== COMPOSANT PRINCIPAL ====================
export default function Footer() {
  const location = useLocation();

  const [footerData, setFooterData] = useState(INITIAL_STATE);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingSubscribe, setLoadingSubscribe] = useState(false);
  const [showExtraLinks, setShowExtraLinks] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadFooterData = async () => {
      setLoadingData(true);

      try {
        const response = await api.get('/public/site-data');
        const payload = response?.data?.data ?? response?.data ?? {};

        if (!mounted) return;

        setFooterData(normalizeSiteData(payload));
        setLoadError('');
      } catch (error) {
        if (!mounted) return;

        setLoadError(
          getErrorMessage(
            error,
            'Impossible de charger certaines informations du pied de page.',
          ),
        );
      } finally {
        if (mounted) {
          setLoadingData(false);
        }
      }
    };

    loadFooterData();

    return () => {
      mounted = false;
    };
  }, []);

  const handleSubscribe = useCallback(async (payload) => {
    setLoadingSubscribe(true);

    try {
      await api.post('/public/subscribe', payload);

      setFooterData((prev) => ({
        ...prev,
        stats: {
          ...prev.stats,
          subscribers: Number(prev.stats.subscribers || 0) + 1,
        },
      }));

      toast.success('Inscription enregistrée avec succès.');
    } catch (error) {
      toast.error(
        getErrorMessage(error, 'Impossible d’enregistrer votre abonnement.'),
      );
      throw error;
    } finally {
      setLoadingSubscribe(false);
    }
  }, []);

  const yearsActive = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const foundedYear = Number(
      footerData?.stats?.yearFounded || DEFAULT_SETTINGS.founded_year,
    );

    if (!foundedYear || foundedYear > currentYear) return 0;

    return currentYear - foundedYear;
  }, [footerData?.stats?.yearFounded]);

  const {
    settings,
    socials,
    navigationLinks,
    quickLinks,
    legalLinks,
    openingHours,
    stats,
  } = footerData;

  return (
    <>
      <footer className="mt-20 border-t border-slate-200 bg-gray-900 text-white">
        <div className="container-shell py-14">
          {loadError ? (
            <div className="mb-8 rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
              {loadError}
            </div>
          ) : null}

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr_0.9fr_1fr]">
            {/* Identité */}
            <div>
              <div className="flex items-center gap-3">
                <img
                  src={settings.logo_url || DEFAULT_SETTINGS.logo_url}
                  alt={`Logo ${settings.church_name || DEFAULT_SETTINGS.church_name}`}
                  className="h-14 w-14 rounded-full bg-white/10 p-1 object-cover"
                />

                <div>
                  <p className="text-lg font-bold">
                    {settings.church_name || DEFAULT_SETTINGS.church_name}
                  </p>
                  <p className="text-sm text-slate-300">
                    {settings.footer_tagline || DEFAULT_SETTINGS.footer_tagline}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                  <p className="text-2xl font-bold text-brand-400">{yearsActive}+</p>
                  <p className="mt-1 text-xs text-slate-300">Années de service</p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                  <p className="text-2xl font-bold text-brand-400">
                    {loadingData ? '...' : `${stats.subscribers}+`}
                  </p>
                  <p className="mt-1 text-xs text-slate-300">Abonnés</p>
                </div>
              </div>

              {socials.length > 0 ? (
                <div className="mt-6">
                  <p className="mb-3 text-sm font-semibold text-white">Suivez-nous</p>

                  <div className="flex flex-wrap items-center gap-3">
                    {socials.map((social) => {
                      const Icon =
                        SOCIAL_ICON_MAP[String(social.platform || '').toLowerCase()] || Send;

                      return (
                        <a
                          key={social.id}
                          href={social.url}
                          target="_blank"
                          rel="noreferrer"
                          title={social.platform}
                          className="rounded-2xl border border-white/10 bg-white/5 p-3 text-slate-200 transition hover:bg-brand-600 hover:text-white"
                        >
                          <Icon className="h-5 w-5" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Navigation */}
            <div>
              <SectionTitle>Navigation</SectionTitle>

              <ul className="space-y-3">
                {navigationLinks.map((item) => {
                  const isActive = !item.external && location.pathname === item.path;

                  return (
                    <li key={item.id}>
                      <FooterLinkItem
                        item={item}
                        isActive={isActive}
                        className="text-sm text-slate-300 transition hover:text-brand-300"
                        activeClassName="font-semibold text-white"
                      />
                    </li>
                  );
                })}
              </ul>

              {quickLinks.length > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowExtraLinks((prev) => !prev)}
                    className="mt-5 inline-flex items-center gap-2 text-sm text-brand-300 transition hover:text-white"
                  >
                    <span>{showExtraLinks ? 'Voir moins' : 'Plus de liens'}</span>
                    <ChevronUp
                      className={`h-4 w-4 transition-transform ${
                        showExtraLinks ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showExtraLinks ? (
                    <ul className="mt-3 space-y-2 border-l border-white/10 pl-4">
                      {quickLinks.map((item) => (
                        <li key={item.id}>
                          <FooterLinkItem
                            item={item}
                            className="text-sm text-slate-300 transition hover:text-brand-300"
                          />
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : null}
            </div>

            {/* Contact */}
            <div>
              <SectionTitle>Contact</SectionTitle>

              <div className="space-y-4">
                <ContactRow icon={Mail} href={`mailto:${settings.contact_email}`}>
                  {settings.contact_email}
                </ContactRow>

                <ContactRow icon={Phone} href={`tel:${settings.contact_phone}`}>
                  {settings.contact_phone}
                </ContactRow>

                <ContactRow
                  icon={MapPin}
                  href={settings.map_link || DEFAULT_SETTINGS.map_link}
                  external
                >
                  {settings.contact_address}
                </ContactRow>
              </div>

              {openingHours.length > 0 ? (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                    <Clock className="h-4 w-4 text-brand-400" />
                    <span>Horaires</span>
                  </div>

                  <ul className="space-y-2 text-sm text-slate-300">
                    {openingHours.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-4">
                        <span>{item.day}</span>
                        <span className="font-medium text-white">{item.hours}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* Newsletter */}
            <div>
              <NewsletterCard
                // title={settings.newsletter_title || DEFAULT_SETTINGS.newsletter_title}
                // description={
                //   settings.newsletter_description ||
                //   DEFAULT_SETTINGS.newsletter_description
                // }
                loading={loadingSubscribe}
                onSubmit={handleSubscribe}
              />
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container-shell flex flex-col items-center justify-between gap-4 py-5 text-center text-sm text-slate-400 md:flex-row md:text-left">
            <p>
              © {new Date().getFullYear()} {settings.church_name || DEFAULT_SETTINGS.church_name}.{' '}
              {settings.copyright_text || DEFAULT_SETTINGS.copyright_text}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              {legalLinks.map((item) => (
                <FooterLinkItem
                  key={item.id}
                  item={item}
                  className="transition hover:text-brand-300"
                />
              ))}
            </div>
          </div>
        </div>
      </footer>

      <BackToTopButton />
    </>
  );
}
