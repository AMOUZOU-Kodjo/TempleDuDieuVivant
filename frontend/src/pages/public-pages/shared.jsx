import { Calendar, Download, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { downloadPublicFile, formatDate } from '../../utils/media';

export function MetricsGrid({ stats }) {
  if (!stats?.length) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {stats.map((item, index) => (
        <motion.div
          key={item.id || item.label}
          className="data-card text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
        >
          <p className="text-3xl font-black text-brand-700">{item.value}</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">{item.label}</p>
          <p className="mt-1 text-sm text-slate-500">{item.description}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function FeatureCard({ Icon, text, index }) {
  return (
    <motion.div
      className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white p-3 shadow-soft"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.05, transition: { duration: 0.2 } }}
    >
      <div className="rounded-full bg-brand-100 p-2">
        <Icon className="text-xl text-brand-600" />
      </div>
      <span className="font-medium text-slate-700">{text}</span>
    </motion.div>
  );
}

export function SocialIcon({ Icon, url, label, color }) {
  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`
        group relative rounded-full border-2 border-brand-600 p-3 text-xl
        text-brand-600 transition-all duration-300 hover:text-white
        hover:shadow-lg hover:-translate-y-1 ${color}
      `}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Icon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />

      <span
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-800
        px-2 py-1 text-xs text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        {label}
      </span>
    </motion.a>
  );
}

export function PhotoGrid({ items, onOpen }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onOpen(item)}
          className="group overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-soft"
        >
          <div className="h-48 overflow-hidden">
            <img
              src={item.thumbnail_url || item.file_url || item.url}
              alt={item.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
          <div className="p-4 text-left">
            <p className="truncate font-semibold text-slate-900">{item.title}</p>
            <p className="mt-1 text-xs text-slate-500">{formatDate(item.created_at || item.date)}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

export function MediaList({ items, onOpen, label }) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <article key={item.id} className="data-card flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-lg font-bold text-slate-900">{item.title}</p>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-brand-600" />
                {formatDate(item.created_at || item.date)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Download className="h-4 w-4 text-brand-600" />
                {item.download_count || 0} téléchargements
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => onOpen(item)} className="btn-primary">
              <Play className="h-4 w-4" />
              Lire le {label}
            </button>
            <button
              type="button"
              onClick={() => downloadPublicFile(item.file_url || item.url, `${item.title}.media`)}
              className="btn-secondary"
            >
              <Download className="h-4 w-4" />
              Télécharger
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
