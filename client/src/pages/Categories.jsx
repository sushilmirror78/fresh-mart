import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { categoryService } from '../services/categoryService';
import { resolveAssetUrl } from '../utils/formatPrice';
import Loader from '../components/common/Loader';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    categoryService
      .getCategories()
      .then((res) => setCategories(res.data || []))
      .catch((err) => setError(err.message || 'Unable to load categories.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ paddingBottom: 60 }}>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Categories</span>
          </div>
          <h1>Shop by Categories</h1>
          <p>Explore every grocery & snack aisle available at Fresh Mart.</p>
        </div>
      </div>

      <div className="container">
        {loading ? (
          <Loader text="Loading categories..." />
        ) : error ? (
          <div className="alert alert-danger">{error}</div>
        ) : categories.length === 0 ? (
          <div className="state-box">
            <h3>No categories available yet</h3>
            <p style={{ color: 'var(--color-text-muted)' }}>
              Please check back shortly or contact Savariya Kirana Store.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 20,
            }}
          >
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/shop?category=${cat.slug}`}
                className="card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  transition: 'all 0.2s ease',
                }}
              >
                <div className="category-card-img" style={{ width: 76, height: 76, flexShrink: 0 }}>
                  <img src={resolveAssetUrl(cat.image)} alt={cat.name} loading="lazy" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: 17, marginBottom: 4 }}>{cat.name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                    {cat.description || 'Quality everyday essentials'}
                  </p>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: 'var(--color-primary)',
                    }}
                  >
                    {cat.productCount || 0} item{cat.productCount === 1 ? '' : 's'}
                    <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;
