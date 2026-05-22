import useStore from '../store/useStore';
import { ALL_CATEGORIES } from '../utils/cesiumHelpers';
import './FilterBar.css';

export default function FilterBar() {
  const { filters, setFilters } = useStore();

  function toggleCategory(cat) {
    const current = filters.categories;
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    setFilters({ categories: next });
  }

  function clearCategories() {
    setFilters({ categories: [] });
  }

  return (
    <div className="filterbar glass animate-fade-in" id="filter-bar">
      <div className="filterbar-inner">
        {/* Date range */}
        <div className="filter-group">
          <label className="filter-label">FROM</label>
          <input
            type="date"
            value={filters.dateFrom}
            max={filters.dateTo}
            onChange={(e) => setFilters({ dateFrom: e.target.value })}
            id="filter-date-from"
          />
        </div>

        <div className="filter-group">
          <label className="filter-label">TO</label>
          <input
            type="date"
            value={filters.dateTo}
            min={filters.dateFrom}
            onChange={(e) => setFilters({ dateTo: e.target.value })}
            id="filter-date-to"
          />
        </div>

        {/* Status */}
        <div className="filter-group">
          <label className="filter-label">STATUS</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ status: e.target.value })}
            id="filter-status"
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* Category chips */}
        <div className="filter-group filter-categories">
          <label className="filter-label">
            CATEGORIES
            {filters.categories.length > 0 && (
              <button
                className="filter-clear-btn"
                onClick={clearCategories}
                id="filter-clear-categories"
              >
                clear
              </button>
            )}
          </label>
          <div className="category-chips">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`chip ${filters.categories.includes(cat) ? 'chip-active' : ''}`}
                onClick={() => toggleCategory(cat)}
                id={`filter-cat-${cat.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
