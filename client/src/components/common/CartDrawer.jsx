import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, Tag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useStore } from '../../context/StoreContext';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';

const CartDrawer = () => {
  const {
    items,
    itemCount,
    subtotal,
    discount,
    appliedCoupon,
    couponLoading,
    updateQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { isCartOpen, setIsCartOpen, calculateDeliveryFee, settings } = useStore();
  const [couponInput, setCouponInput] = useState('');

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const deliveryFee = calculateDeliveryFee(subtotal);
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);
  const freeThreshold = Number(settings.freeDeliveryThreshold || 499);
  const remainingForFree = Math.max(0, freeThreshold - subtotal);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  return (
    <div
      className="drawer-backdrop"
      onClick={() => setIsCartOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="var(--color-primary)" />
            <h3 style={{ fontSize: 18, margin: 0 }}>Your Cart ({itemCount})</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>

        {items.length > 0 && freeThreshold > 0 && (
          <div
            style={{
              padding: '10px 22px',
              background: 'var(--color-primary-light)',
              borderBottom: '1px solid var(--color-primary-soft)',
              fontSize: 12.5,
              fontWeight: 600,
              color: 'var(--color-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Truck size={15} />
            {remainingForFree > 0 ? (
              <span>Add {formatPrice(remainingForFree)} more for FREE express delivery</span>
            ) : (
              <span>Unlocked FREE express delivery on your order!</span>
            )}
          </div>
        )}

        <div className="drawer-body">
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <ShoppingBag size={44} style={{ margin: '0 auto 14px', color: 'var(--color-text-muted)' }} />
              <h4 style={{ fontSize: 17, marginBottom: 6 }}>Your basket is empty</h4>
              <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 20 }}>
                Add fresh fruits, vegetables, or daily groceries to get started.
              </p>
              <Link
                to="/shop"
                className="btn btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                Browse Products
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="drawer-item">
                <img
                  src={resolveAssetUrl(item.image)}
                  alt={item.name}
                  className="drawer-item-img"
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/product/${item.slug || item.productId}`}
                    onClick={() => setIsCartOpen(false)}
                    style={{
                      fontWeight: 600,
                      fontSize: 14,
                      display: 'block',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.name}
                  </Link>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                    {item.unit || 'Standard Pack'} • {formatPrice(item.sellingPrice)} each
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div className="qty-selector" style={{ height: 32 }}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ fontSize: 13 }}>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                    <strong style={{ fontSize: 14.5, color: 'var(--color-secondary)' }}>
                      {formatPrice(item.sellingPrice * item.quantity)}
                    </strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeFromCart(item.productId)}
                  aria-label={`Remove ${item.name}`}
                  style={{ color: 'var(--color-danger)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            {appliedCoupon ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'var(--color-primary-light)',
                  border: '1px solid var(--color-primary-soft)',
                  fontSize: 13,
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--color-secondary)' }}>
                  <Tag size={13} style={{ display: 'inline', marginRight: 6 }} />
                  {appliedCoupon.code} applied (-{formatPrice(discount)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-danger)' }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (try FRESH10)"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--color-border)',
                    background: '#fff',
                    fontSize: 13,
                  }}
                />
                <button
                  type="submit"
                  className="btn btn-outline btn-sm"
                  disabled={couponLoading}
                >
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-primary)' }}>
                  <span>Coupon Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Delivery</span>
                <span>{deliveryFee === 0 ? 'FREE' : formatPrice(deliveryFee)}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 16,
                  fontWeight: 700,
                  paddingTop: 8,
                  borderTop: '1px solid var(--color-border)',
                }}
              >
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10 }}>
              <Link
                to="/cart"
                className="btn btn-outline"
                onClick={() => setIsCartOpen(false)}
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                className="btn btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                Checkout <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
