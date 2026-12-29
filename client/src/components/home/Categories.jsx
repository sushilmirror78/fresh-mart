import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/formatPrice';

const HomeCategories = ({ categories = [], loading = false }) => {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <LayoutGrid size={14} /> Browse Aisles
            </span>
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">
              Handpicked everyday snack & grocery categories from Savariya Kirana Store.
            </p>
          </div>
          <Link to="/categories" className="btn btn-outline btn-sm">
            View All Categories <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="category-grid">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="category-card">
                <div className="skeleton" style={{ width: 82, height: 82, borderRadius: '50%' }} />
                <div className="skeleton" style={{ width: '70%', height: 15 }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="category-grid">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="category-card"
              >
                <div className="category-card-img">
                  <img
                    src={resolveAssetUrl(cat.image)}
                    alt={cat.name}
                    loading="lazy"
                  />
                </div>
                <div>
                  <div className="category-card-name">{cat.name}</div>
                  {typeof cat.productCount === 'number' && (
                    <div className="category-card-count">
                      {cat.productCount} item{cat.productCount === 1 ? '' : 's'}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default HomeCategories;
