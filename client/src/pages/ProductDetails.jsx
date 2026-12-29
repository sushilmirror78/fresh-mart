import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ProductDetailsView from '../components/products/ProductDetails';
import ProductGrid from '../components/products/ProductGrid';
import Loader from '../components/common/Loader';
import { productService } from '../services/productService';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await productService.getProductById(id);
        if (!active) return;
        setProduct(res.data?.product || null);
        setRelated(res.data?.related || []);
      } catch (err) {
        if (active) setError(err.message || 'Product not found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <Loader text="Loading product details..." fullScreen />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '60px 20px' }}>
        <div className="state-box">
          <h2>Product Not Found</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>{error}</p>
          <Link to="/shop" className="btn btn-primary">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: 60 }}>
      <div style={{ background: '#fff', borderBottom: '1px solid var(--color-border)', padding: '14px 0', marginBottom: 28 }}>
        <div className="container">
          <div className="breadcrumb" style={{ color: 'var(--color-text-muted)', marginBottom: 0 }}>
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <Link to="/shop">Shop</Link>
            {product.category && (
              <>
                <ChevronRight size={14} />
                <Link to={`/shop?category=${product.category.slug}`}>
                  {product.category.name}
                </Link>
              </>
            )}
            <ChevronRight size={14} />
            <span style={{ color: 'var(--color-text)', fontWeight: 600 }}>{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container">
        <ProductDetailsView product={product} />

        {related.length > 0 && (
          <section style={{ marginTop: 52 }}>
            <div className="section-header">
              <div>
                <h2 className="section-title">Related Products</h2>
                <p className="section-subtitle">More items you may like from this category.</p>
              </div>
              {product.category && (
                <Link to={`/shop?category=${product.category.slug}`} className="btn btn-outline btn-sm">
                  View Category
                </Link>
              )}
            </div>
            <ProductGrid products={related} skeletonCount={4} />
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailsPage;
