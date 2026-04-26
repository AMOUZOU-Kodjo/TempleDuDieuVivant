import { formatDate } from '../utils/media';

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
