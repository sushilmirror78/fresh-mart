import { RotateCcw, SlidersHorizontal } from 'lucide-react';

const ProductFilter = ({
  categories = [],
  selectedCategory,
  minPrice,
  maxPrice,
  inStockOnly,
  onChange,
  onReset,
}) => {
  return (
    <aside className="filter-panel" aria-label="Product filters">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
          <SlidersHorizontal size={17} color="var(--color-primary)" />
          Filters
        </div>
        <button
          type="button"
          onClick={onReset}
          className="btn btn-ghost btn-sm"
          style={{ padding: '4px 10px', fontSize: 12 }}
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      <div>
        <div className="filter-section-title">Categories</div>
        <div className="filter-list">
          <button
            type="button"
            className={`filter-cat-btn ${!selectedCategory ? 'active' : ''}`}
            onClick={() => onChange({ category: '' })}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              className={`filter-cat-btn ${
                selectedCategory === cat.slug || selectedCategory === cat._id ? 'active' : ''
              }`}
              onClick={() => onChange({ category: cat.slug })}
            >
              <span>{cat.name}</span>
              {typeof cat.productCount === 'number' && (
                <span style={{ fontSize: 11.5, opacity: 0.7 }}>{cat.productCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="filter-section-title">Price Range (₹)</div>
        <div className="form-grid-2" style={{ gap: 8 }}>
          <input
            type="number"
            min="0"
            placeholder="Min"
            className="form-control"
            style={{ padding: '8px 10px', fontSize: 13 }}
            value={minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value })}
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            className="form-control"
            style={{ padding: '8px 10px', fontSize: 13 }}
            value={maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value })}
          />
        </div>
      </div>

      <div>
        <div className="filter-section-title">Availability</div>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onChange({ inStock: e.target.checked ? 'true' : '' })}
          />
          <span>In Stock & Priced Only</span>
        </label>
      </div>
    </aside>
  );
};

export default ProductFilter;
