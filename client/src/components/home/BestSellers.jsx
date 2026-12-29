import { Link } from 'react-router-dom';
import { ArrowRight, Flame } from 'lucide-react';
import ProductGrid from '../products/ProductGrid';

const BestSellers = ({ products = [], loading = false }) => {
  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <Flame size={14} /> Most Loved
            </span>
            <h2 className="section-title">Best Sellers</h2>
            <p className="section-subtitle">
              Top picks loved by families across Ratlam.
            </p>
          </div>
          <Link to="/shop?sort=best_selling" className="btn btn-outline btn-sm">
            See All Best Sellers <ArrowRight size={15} />
          </Link>
        </div>

        <ProductGrid
          products={products}
          loading={loading}
          skeletonCount={4}
          emptyTitle="Best sellers updating"
          emptyText="Browse our shop for all available categories."
        />
      </div>
    </section>
  );
};

export default BestSellers;
