import { Calendar, Download, Play } from 'lucide-react';
import { formatDate, downloadPublicFile } from '../utils/media';

export function MediaList({ items, onOpen, label, apiBaseUrl }) {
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