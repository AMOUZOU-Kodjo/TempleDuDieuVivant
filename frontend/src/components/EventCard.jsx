import { Calendar, Download, Eye, MapPin, Tag } from 'lucide-react';
import { formatDate } from '../utils/media';

export default function EventCard({ item, onDownloadPdf }) {
  return (
    <article className="data-card flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between gap-4">
        <span className="badge-soft capitalize">{item.category || 'nouvelle'}</span>
        <span className="text-xs font-semibold text-slate-500">{formatDate(item.event_date || item.date)}</span>
      </div>

      <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
      <p className="mt-3 line-clamp-4 text-sm leading-7 text-slate-600">{item.summary || item.description}</p>

      <div className="mt-5 space-y-2 text-sm text-slate-500">
        <div className="inline-flex items-center gap-2">
          <Calendar className="h-4 w-4 text-brand-600" />
          <span>{formatDate(item.event_date || item.date)}</span>
        </div>
        {item.location && (
          <div className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-600" />
            <span>{item.location}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-brand-600" />
          <span>{item.views || 0} consultations</span>
        </div>
        {item.tags?.length > 0 && (
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-brand-600" />
            <span>{item.tags.join(', ')}</span>
          </div>
        )}
      </div>

      <div className="mt-auto pt-6">
        <button type="button" onClick={() => onDownloadPdf(item.id)} className="btn-secondary w-full justify-center">
          <Download className="h-4 w-4" />
          Télécharger en PDF A5
        </button>
      </div>
    </article>
  );
}
