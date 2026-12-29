import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Minus,
  Plus,
  CheckCircle2,
  XCircle,
  MessageCircle,
  Truck,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useStore } from '../../context/StoreContext';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

const ProductDetailsView = ({ product }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const { addToCart } = useCart();
  const { settings } = useStore();

  useEffect(() => {
    setSelectedIdx(0);
    setQty(1);
  }, [product?._id]);

  if (!product) return null;

  const images =
    product.images && product.images.length > 0
      ? product.images
      : [{ url: '/images/products/namkeen.svg', alt: product.name }];
  const activeImage = resolveAssetUrl(images[selectedIdx]?.url);

  const priceConfigured = product.priceConfigured && Number(product.sellingPrice) > 0;
  const inStock = priceConfigured && Number(product.stockQuantity) > 0;
  const whatsappUrl = buildGeneralWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.storeName}, I would like to ask about "${product.name}" (SKU: ${product.sku}).`
  );

  return (
    <div className="pd-grid">
      <div>
        <div className="pd-gallery-main">
          <img src={activeImage} alt={product.name} />
        </div>
        {images.length > 1 && (
          <div className="pd-thumbs">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                className={`pd-thumb ${i === selectedIdx ? 'active' : ''}`}
                onClick={() => setSelectedIdx(i)}
              >
                <img src={resolveAssetUrl(img.url)} alt={img.alt || product.name} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {product.category && (
            <Link to={`/shop?category=${product.category.slug}`} className="badge badge-green">
              {product.category.name}
            </Link>
          )}
          {product.isBestSeller && <span className="badge badge-dark">Best Seller</span>}
          {product.isFeatured && <span className="badge badge-blue">Featured</span>}
          {product.isDemoData && !priceConfigured && (
            <span className="badge badge-amber">Demo Catalog Item</span>
          )}
        </div>

        <div>
          <h1 style={{ fontSize: 'clamp(24px, 3vw, 32px)', marginBottom: 6 }}>{product.name}</h1>
          <div style={{ fontSize: 13.5, color: 'var(--color-text-muted)', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {product.brand && (
              <span>
                Brand: <strong style={{ color: 'var(--color-text)' }}>{product.brand}</strong>
              </span>
            )}
            {product.sku && (
              <span>
                SKU: <strong style={{ color: 'var(--color-text)' }}>{product.sku}</strong>
              </span>
            )}
            {product.unit && (
              <span>
                Pack: <strong style={{ color: 'var(--color-text)' }}>{product.unit}</strong>
              </span>
            )}
          </div>
        </div>

        {priceConfigured ? (
          <div
            style={{
              background: 'var(--color-surface-alt)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'baseline',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span className="price-current" style={{ fontSize: 30 }}>
              {formatPrice(product.sellingPrice)}
            </span>
            {product.mrp > product.sellingPrice && (
              <>
                <span className="price-mrp" style={{ fontSize: 17 }}>
                  MRP {formatPrice(product.mrp)}
                </span>
                <span className="badge badge-red">Save {product.discountPercent}%</span>
              </>
            )}
          </div>
        ) : (
          <div className="alert alert-warning">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Price Pending Store Setup</strong>
              <p style={{ marginTop: 2 }}>
                This sample item is listed as a placeholder. Real selling price and stock quantity
                must be entered by the administrator in the Admin Panel — or message us on WhatsApp
                for today’s store rate.
              </p>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {inStock ? (
            <>
              <CheckCircle2 size={18} color="var(--color-primary)" />
              <span style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>
                In Stock ({product.stockQuantity} available)
              </span>
            </>
          ) : priceConfigured ? (
            <>
              <XCircle size={18} color="var(--color-danger)" />
              <span style={{ fontWeight: 600, color: 'var(--color-danger)' }}>
                Currently Out of Stock
              </span>
            </>
          ) : null}
        </div>

        <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
          {product.description || 'Quality product supplied by Savariya Kirana Store, Ratlam.'}
        </p>

        {inStock ? (
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap', marginTop: 6 }}>
            <div className="qty-selector">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span>{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stockQuantity, q + 1))}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => addToCart(product, qty)}
              style={{ flex: 1, minWidth: 190 }}
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>
          </div>
        ) : (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-lg"
            style={{ alignSelf: 'flex-start' }}
          >
            <MessageCircle size={18} />
            Ask Availability on WhatsApp
          </a>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginTop: 12,
            paddingTop: 18,
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13 }}>
            <Truck size={18} color="var(--color-primary)" />
            <span>Local delivery in Ratlam ({settings.pinCode})</span>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13 }}>
            <ShieldCheck size={18} color="var(--color-primary)" />
            <span>Genuine items from {settings.storeName}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsView;
