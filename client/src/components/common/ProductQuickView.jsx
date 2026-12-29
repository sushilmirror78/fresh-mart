import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingCart, Plus, Minus, ExternalLink, MessageCircle } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useStore } from '../../context/StoreContext';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

const ProductQuickView = ({ product, onClose }) => {
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { settings } = useStore();

  if (!product) return null;

  const isOrderable =
    product.priceConfigured && product.sellingPrice > 0 && product.stockQuantity > 0;
  const imgUrl = resolveAssetUrl(product.images?.[0]?.url);
  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}, please share price & availability for "${product.name}".`
  );

  const handleAdd = () => {
    const added = addToCart(product, qty);
    if (added) onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Close quick view"
        >
          <X size={20} />
        </button>

        <div className="form-grid-2" style={{ gap: 28, alignItems: 'center' }}>
          <div className="pd-gallery-main" style={{ aspectRatio: '4 / 3' }}>
            <img src={imgUrl} alt={product.name} loading="lazy" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {product.category?.name && (
                <span className="badge badge-green">{product.category.name}</span>
              )}
              {product.isDemoData && !product.priceConfigured && (
                <span className="badge badge-amber">Demo Item</span>
              )}
              {product.discountPercent > 0 && (
                <span className="badge badge-red">{product.discountPercent}% OFF</span>
              )}
            </div>

            <h2 style={{ fontSize: 22 }}>{product.name}</h2>
            {product.brand && (
              <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)' }}>
                Brand: <strong style={{ color: 'var(--color-text)' }}>{product.brand}</strong>
                {product.unit ? ` • ${product.unit}` : ''}
              </p>
            )}

            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
              {product.description || 'Quality everyday grocery item available at Savariya Kirana Store.'}
            </p>

            {product.priceConfigured && product.sellingPrice > 0 ? (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span className="price-current" style={{ fontSize: 24 }}>
                  {formatPrice(product.sellingPrice)}
                </span>
                {product.mrp > product.sellingPrice && (
                  <span className="price-mrp">{formatPrice(product.mrp)}</span>
                )}
              </div>
            ) : (
              <div className="alert alert-warning" style={{ fontSize: 13 }}>
                Price & stock are not yet configured by the store administrator. Contact us on
                WhatsApp to confirm today’s price.
              </div>
            )}

            <div>
              {isOrderable ? (
                <span className="badge badge-green">
                  In Stock ({product.stockQuantity} available)
                </span>
              ) : product.priceConfigured ? (
                <span className="badge badge-red">Out of Stock</span>
              ) : (
                <span className="badge badge-gray">Pending Price Setup</span>
              )}
            </div>

            {isOrderable ? (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                <div className="qty-selector">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={15} />
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stockQuantity, q + 1))}
                    aria-label="Increase quantity"
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button type="button" className="btn btn-primary" onClick={handleAdd} style={{ flex: 1 }}>
                  <ShoppingCart size={17} />
                  Add to Cart
                </button>
              </div>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-block"
              >
                <MessageCircle size={17} />
                Ask Price on WhatsApp
              </a>
            )}

            <Link
              to={`/product/${product.slug || product._id}`}
              onClick={onClose}
              className="btn btn-ghost btn-sm"
              style={{ alignSelf: 'flex-start', marginTop: 4 }}
            >
              View Full Details <ExternalLink size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickView;
