import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import ProductGrid from '../products/ProductGrid';

const FeaturedProducts = ({ products = [], loading = false }) => {
  return (
    <section className="section section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <Star size={14} /> Handpicked
            </span>
            <h2 className="section-title">Featured Products</h2>
            <p className="section-subtitle">
              Popular household staples and customer favourites.
            </p>
          </div>
          <Link to="/shop" className="btn btn-outline btn-sm">
            Explore Shop <ArrowRight size={15} />
          </Link>
        </div>

        <ProductGrid
          products={products}
          loading={loading}
          skeletonCount={4}
          emptyTitle="Featured products coming soon"
          emptyText="Check back soon or visit our full shop catalog."
        />
      </div>
    </section>
  );
};

export default FeaturedProducts;
