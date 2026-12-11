import React from 'react';
import { Clock, Star, Search, ChefHat } from 'lucide-react';

const DIETS = ['All', 'Vegetarian', 'Vegan', 'High-Protein', 'Gluten-Free'];
const TIMES = [
  { value: 'All', label: 'Any Time' },
  { value: '20', label: '<= 20 min' },
  { value: '30', label: '<= 30 min' },
  { value: '45', label: '<= 45 min' }
];

export default function CatalogRail({
  recipes,
  selectedId,
  onSelect,
  filters,
  onFilterChange,
  loading
}) {
  return (
    <aside className="catalog-rail" aria-label="Recipe catalog">
      <div className="catalog-controls">
        <div className="search-wrap">
          <Search size={15} className="search-ico" aria-hidden="true" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onFilterChange('search', e.target.value)}
            placeholder="Search recipes or ingredients..."
            aria-label="Search recipes"
          />
        </div>

        <div className="diet-pills">
          {DIETS.map((diet) => (
            <button
              key={diet}
              type="button"
              className={`pill-btn ${filters.diet === diet ? 'active' : ''}`}
              onClick={() => onFilterChange('diet', diet)}
            >
              {diet}
            </button>
          ))}
        </div>

        <div className="filter-select-row">
          <select
            value={filters.cuisine}
            onChange={(e) => onFilterChange('cuisine', e.target.value)}
            aria-label="Filter by cuisine"
          >
            <option value="All">All Cuisines</option>
            <option value="Mediterranean">Mediterranean</option>
            <option value="Asian">Asian</option>
            <option value="Indian">Indian</option>
            <option value="Mexican">Mexican</option>
          </select>

          <select
            value={filters.maxTime}
            onChange={(e) => onFilterChange('maxTime', e.target.value)}
            aria-label="Filter by prep time"
          >
            {TIMES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="catalog-list">
        {loading ? (
          <div className="status-card">Loading recipes...</div>
        ) : recipes.length === 0 ? (
          <div className="status-card">No recipes match your filters.</div>
        ) : (
          recipes.map((rec) => {
            const active = rec.id === selectedId;
            return (
              <article
                key={rec.id}
                className={`catalog-item ${active ? 'selected' : ''}`}
                onClick={() => onSelect(rec)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(rec);
                  }
                }}
              >
                <div className="catalog-accent" style={{ background: rec.accentColor }} />
                <div className="catalog-item-body">
                  <div className="catalog-meta-top">
                    <span className="tag-soft">{rec.cuisine}</span>
                    <span className="tag-diet">{rec.diet}</span>
                  </div>
                  <h3>{rec.name}</h3>
                  <p>{rec.tagline}</p>
                  <div className="catalog-meta-foot">
                    <span><Clock size={12} /> {rec.prepMinutes}m</span>
                    <span><ChefHat size={12} /> {rec.difficulty}</span>
                    <span>
                      <Star size={12} fill={rec.averageRating > 0 ? 'currentColor' : 'none'} />{' '}
                      {rec.averageRating > 0 ? rec.averageRating : 'New'}
                    </span>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
