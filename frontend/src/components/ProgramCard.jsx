import { CalendarDays, Clock3, Download } from 'lucide-react';
import { formatDate } from '../utils/media';

export default function ProgramCard({ item, onDownloadPdf }) {
  return (
    <article className="data-card flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <span className="badge-soft capitalize">{item.frequency || 'hebdomadaire'}</span>
        <span className="text-xs font-semibold text-slate-500">{formatDate(item.start_date || item.date)}</span>
      </div>
      <h3 className="text-xl font-bold text-slate-900">{item.title}</h3>
      <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
      <div className="mt-5 space-y-2 text-sm text-slate-500">
        <div className="inline-flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-brand-600" />
          <span>{formatDate(item.start_date || item.date)}</span>
        </div>
        {item.schedule_time && (
          <div className="inline-flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-brand-600" />
            <span>{item.schedule_time}</span>
          </div>
        )}
      </div>
      <div className="mt-auto pt-6">
        <button type="button" onClick={() => onDownloadPdf(item.id)} className="btn-secondary w-full justify-center">
          <Download className="h-4 w-4" />
          Imprimer / PDF A5
        </button>
      </div>
    </article>
  );
}
