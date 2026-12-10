import { categories, emptyFilters, type EventFilters } from "../lib/types";

interface SearchFiltersProps {
  filters: EventFilters;
  onChange: (filters: EventFilters) => void;
}

/**
 * Search and filter controls for the dashboard. Text inputs are debounced
 * by the parent, so every keystroke here only updates local form state.
 */
export function SearchFilters({ filters, onChange }: SearchFiltersProps) {
  const set = (patch: Partial<EventFilters>) => onChange({ ...filters, ...patch });
  const hasActiveFilter = Object.values(filters).some((value) => value !== "");

  const inputClass =
    "w-full rounded-md border border-neutral/30 bg-white px-3 py-2 text-neutral focus:border-accent focus:outline-2 focus:outline-accent";

  return (
    <section
      aria-label="Search and filter events"
      className="rounded-lg border border-neutral/10 bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="filter-name" className="mb-1 block text-sm font-medium text-neutral">
            Event name
          </label>
          <input
            id="filter-name"
            type="text"
            value={filters.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="Search by name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="filter-venue" className="mb-1 block text-sm font-medium text-neutral">
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue}
            onChange={(e) => set({ venue: e.target.value })}
            placeholder="Search by venue"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="filter-category" className="mb-1 block text-sm font-medium text-neutral">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => set({ category: e.target.value })}
            className={inputClass}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-date-from" className="mb-1 block text-sm font-medium text-neutral">
            From date
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => set({ dateFrom: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="filter-date-to" className="mb-1 block text-sm font-medium text-neutral">
            To date
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => set({ dateTo: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="filter-price-min" className="mb-1 block text-sm font-medium text-neutral">
            Min price (Rs)
          </label>
          <input
            id="filter-price-min"
            type="number"
            min={0}
            value={filters.priceMin}
            onChange={(e) => set({ priceMin: e.target.value })}
            placeholder="0"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="filter-price-max" className="mb-1 block text-sm font-medium text-neutral">
            Max price (Rs)
          </label>
          <input
            id="filter-price-max"
            type="number"
            min={0}
            value={filters.priceMax}
            onChange={(e) => set({ priceMax: e.target.value })}
            placeholder="No limit"
            className={inputClass}
          />
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => onChange(emptyFilters)}
            disabled={!hasActiveFilter}
            className="rounded-md border border-neutral/30 px-3 py-2 text-sm font-medium text-neutral hover:bg-neutral/5 focus:outline-2 focus:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear filters
          </button>
        </div>
      </div>
    </section>
  );
}
