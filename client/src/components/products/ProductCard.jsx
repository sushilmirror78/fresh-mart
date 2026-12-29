import { Link } from 'react-router-dom';
import { ShoppingCart, Eye, MessageCircle, Heart, Star, Plus, Minus } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../context/WishlistContext';
import { useStore } from '../../context/StoreContext';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

const ProductCard = ({ product, onQuickView }) => {
  const { items, addToCart, updateQuantity } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { settings } = useStore();

  const imgUrl = resolveAssetUrl(product.images?.[0]?.url);
  const priceConfigured = product.priceConfigured && Number(product.sellingPrice) > 0;
  const inStock = priceConfigured && Number(product.stockQuantity) > 0;
  const wishlisted = isWishlisted(product._id);
  const cartItem = items.find((i) => i.productId === product._id);

  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}, please confirm price & availability for "${product.name}".`
  );

  return (
    <article className="product-card">
      <div className="product-card-media">
        <div className="product-card-badges">
          {product.discountPercent > 0 && (
            <span className="badge badge-red">{product.discountPercent}% OFF</span>
          )}
          {product.isBestSeller && <span className="badge badge-dark">Best Seller</span>}
          {!priceConfigured && product.isDemoData && (
            <span className="badge badge-amber">Demo Item</span>
          )}
          {priceConfigured && product.stockQuantity === 0 && (
            <span className="badge badge-red">Out of Stock</span>
          )}
        </div>

        <div className="product-card-action-stack">
          <button
            type="button"
            className={`product-icon-btn ${wishlisted ? 'wishlisted' : ''}`}
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            title={wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
          >
            <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>

          {onQuickView && (
            <button
              type="button"
              className="product-icon-btn"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              title="Quick View"
            >
              <Eye size={15} />
            </button>
          )}
        </div>

        <Link
          to={`/product/${product.slug || product._id}`}
          style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <img src={imgUrl} alt={product.name} loading="lazy" />
        </Link>
      </div>

      <div className="product-card-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
          <span className="product-card-category">{product.category?.name || 'Groceries'}</span>
          {product.rating && (
            <span className="product-rating-row">
              <Star size={12} fill="#f59e0b" color="#f59e0b" />
              {product.rating}
            </span>
          )}
        </div>

        <Link to={`/product/${product.slug || product._id}`} className="product-card-title">
          {product.name}
        </Link>

        <div className="product-card-meta">
          {[product.brand, product.unit].filter(Boolean).join(' • ') || 'Fresh Mart Selection'}
        </div>

        <div className="product-card-price-row">
          {priceConfigured ? (
            <>
              <span className="price-current">{formatPrice(product.sellingPrice)}</span>
              {product.mrp > product.sellingPrice && (
                <span className="price-mrp">{formatPrice(product.mrp)}</span>
              )}
            </>
          ) : (
            <span className="price-unconfigured">Price on request</span>
          )}
        </div>
      </div>

      <div className="product-card-footer">
        {inStock ? (
          cartItem ? (
            <div className="product-inline-qty" role="group" aria-label={`Quantity for ${product.name}`}>
              <button
                type="button"
                onClick={() => updateQuantity(product._id, cartItem.quantity - 1)}
                aria-label={`Decrease quantity of ${product.name}`}
              >
                <Minus size={15} />
              </button>
              <span>{cartItem.quantity} in cart</span>
              <button
                type="button"
                onClick={() => updateQuantity(product._id, cartItem.quantity + 1)}
                aria-label={`Increase quantity of ${product.name}`}
              >
                <Plus size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-block btn-sm"
              onClick={() => addToCart(product, 1)}
            >
              <ShoppingCart size={15} />
              Add to Cart
            </button>
          )
        ) : priceConfigured ? (
          <button type="button" className="btn btn-ghost btn-block btn-sm" disabled>
            Out of Stock
          </button>
        ) : (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-block btn-sm"
          >
            <MessageCircle size={15} />
            Enquire Price
          </a>
        )}
      </div>
    </article>
  );
};

export default ProductCard;
