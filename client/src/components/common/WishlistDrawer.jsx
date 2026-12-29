import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../hooks/useCart';
import { useStore } from '../../context/StoreContext';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';

const WishlistDrawer = () => {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { isWishlistOpen, setIsWishlistOpen } = useStore();

  useEffect(() => {
    if (!isWishlistOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsWishlistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWishlistOpen, setIsWishlistOpen]);

  if (!isWishlistOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={() => setIsWishlistOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Heart size={20} color="#dc2626" fill="#dc2626" />
            <h3 style={{ fontSize: 18, margin: 0 }}>Saved Wishlist ({items.length})</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <Heart size={44} style={{ margin: '0 auto 14px', color: 'var(--color-text-muted)' }} />
              <h4 style={{ fontSize: 17, marginBottom: 6 }}>No saved items yet</h4>
              <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 20 }}>
                Tap the heart icon on any product to save it here for quick reordering.
              </p>
              <Link
                to="/shop"
                className="btn btn-primary"
                onClick={() => setIsWishlistOpen(false)}
              >
                Explore Catalog
              </Link>
            </div>
          ) : (
            items.map((product) => (
              <div key={product._id} className="drawer-item">
                <img
                  src={resolveAssetUrl(product.images?.[0]?.url)}
                  alt={product.name}
                  className="drawer-item-img"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/product/${product.slug || product._id}`}
                    onClick={() => setIsWishlistOpen(false)}
                    style={{
                      fontWeight: 600,
                      fontSize: 14,
                      display: 'block',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {product.name}
                  </Link>
                  <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginBottom: 8 }}>
                    {product.unit || 'Standard'} •{' '}
                    <strong style={{ color: 'var(--color-secondary)' }}>
                      {formatPrice(product.sellingPrice)}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => addToCart(product, 1)}
                  >
                    <ShoppingCart size={14} /> Add to Cart
                  </button>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeFromWishlist(product._id)}
                  aria-label={`Remove ${product.name} from wishlist`}
                  style={{ color: 'var(--color-danger)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistDrawer;
