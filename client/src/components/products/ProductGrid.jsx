import { useState } from 'react';
import { PackageOpen } from 'lucide-react';
import ProductCard from './ProductCard';
import ProductQuickView from '../common/ProductQuickView';
import { ProductSkeleton } from '../common/Loader';

const ProductGrid = ({
  products = [],
  loading = false,
  skeletonCount = 8,
  emptyTitle = 'No products found',
  emptyText = 'Try adjusting your search or filter criteria.',
}) => {
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  if (loading) {
    return <ProductSkeleton count={skeletonCount} />;
  }

  if (!products.length) {
    return (
      <div className="state-box">
        <div className="state-icon">
          <PackageOpen size={28} />
        </div>
        <h3>{emptyTitle}</h3>
        <p style={{ color: 'var(--color-text-muted)', maxWidth: 420 }}>{emptyText}</p>
      </div>
    );
  }

  return (
    <>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onQuickView={setQuickViewProduct}
          />
        ))}
      </div>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </>
  );
};

export default ProductGrid;
