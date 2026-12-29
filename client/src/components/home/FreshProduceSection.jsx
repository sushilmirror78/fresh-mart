import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Leaf, ArrowRight } from 'lucide-react';
import ProductGrid from '../products/ProductGrid';
import ProductQuickView from '../common/ProductQuickView';

const FreshProduceSection = ({ products = [], loading = false }) => {
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [tab, setTab] = useState('all');

  const filtered =
    tab === 'all'
      ? products
      : products.filter((p) => p.category?.slug === tab);

  return (
    <section className="section produce-section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <Leaf size={14} /> Farm to Doorstep
            </span>
            <h2 className="section-title">Fresh Fruits & Vegetables</h2>
            <p className="section-subtitle">
              Morning-harvested produce, hand-sorted for crispness, flavor, and nutrition.
            </p>
          </div>
          <Link to="/shop?category=fresh-fruits" className="btn btn-outline btn-sm">
            Shop All Produce <ArrowRight size={15} />
          </Link>
        </div>

        <div className="filter-pill-row" role="tablist" aria-label="Filter fresh produce">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`filter-pill ${tab === 'all' ? 'active' : ''}`}
            onClick={() => setTab('all')}
          >
            All Fresh Produce
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fresh-fruits'}
            className={`filter-pill ${tab === 'fresh-fruits' ? 'active' : ''}`}
            onClick={() => setTab('fresh-fruits')}
          >
            Orchard Fruits
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fresh-vegetables'}
            className={`filter-pill ${tab === 'fresh-vegetables' ? 'active' : ''}`}
            onClick={() => setTab('fresh-vegetables')}
          >
            Farm Vegetables
          </button>
        </div>

        <ProductGrid
          products={filtered.slice(0, 8)}
          loading={loading}
          skeletonCount={4}
          onQuickView={setQuickViewProduct}
          emptyTitle="Fresh produce arriving soon"
          emptyText="Check back shortly for today's harvest."
        />

        {quickViewProduct && (
          <ProductQuickView
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
          />
        )}
      </div>
    </section>
  );
};

export default FreshProduceSection;
