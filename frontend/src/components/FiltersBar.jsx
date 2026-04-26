import { Search } from 'lucide-react';

export default function FiltersBar({ search, onSearchChange, filters = [], activeFilter, onFilterChange, searchPlaceholder = 'Rechercher...' }) {
  return (
    <div className="glass-card mb-8 p-4 md:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => onFilterChange(filter.value)}
              className={`rounded-2xl px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter.value
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <label className="relative block w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="form-input pl-11"
            placeholder={searchPlaceholder}
          />
        </label>
      </div>
    </div>
  );
}
