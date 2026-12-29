import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  Tag,
  ArrowRight,
  ChevronRight,
  X,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useStore } from '../context/StoreContext';
import { formatPrice, resolveAssetUrl } from '../utils/formatPrice';

const Cart = () => {
  const {
    items,
    subtotal,
    discount,
    appliedCoupon,
    couponLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { settings, calculateDeliveryFee } = useStore();
  const [couponInput, setCouponInput] = useState('');

  const deliveryFee = items.length > 0 ? calculateDeliveryFee(Math.max(0, subtotal - discount)) : 0;
  const finalTotal = Math.max(0, subtotal - discount) + deliveryFee;

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>Shopping Cart</span>
          </div>
          <h1>Your Shopping Cart</h1>
          <p>Review your items, apply coupons, and proceed to checkout.</p>
        </div>
      </div>

      <div className="container">
        {items.length === 0 ? (
          <div className="state-box" style={{ marginBottom: 60 }}>
            <div className="state-icon">
              <ShoppingCart size={28} />
            </div>
            <h2>Your cart is empty</h2>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: 420 }}>
              Explore biscuits, chips, chocolates, namkeen, bhujia, papad, and instant foods to
              start shopping!
            </p>
            <Link to="/shop" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
              Start Shopping <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 14,
                  borderBottom: '1px solid var(--color-border)',
                  marginBottom: 4,
                }}
              >
                <h2 style={{ fontSize: 18 }}>Cart Items ({items.length})</h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--color-danger)' }}
                >
                  <Trash2 size={14} /> Clear Cart
                </button>
              </div>

              {items.map((item) => (
                <div key={item.productId} className="cart-item">
                  <Link to={`/product/${item.slug || item.productId}`} className="cart-item-img">
                    <img src={resolveAssetUrl(item.image)} alt={item.name} />
                  </Link>

                  <div style={{ minWidth: 0 }}>
                    <Link
                      to={`/product/${item.slug || item.productId}`}
                      style={{ fontWeight: 700, fontSize: 15.5, display: 'block', marginBottom: 4 }}
                    >
                      {item.name}
                    </Link>
                    <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginBottom: 6 }}>
                      {[item.brand, item.unit].filter(Boolean).join(' • ') || 'Fresh Mart'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontWeight: 700, color: 'var(--color-secondary)' }}>
                        {formatPrice(item.sellingPrice)}
                      </span>
                      {item.mrp > item.sellingPrice && (
                        <span className="price-mrp">{formatPrice(item.mrp)}</span>
                      )}
                    </div>
                  </div>

                  <div
                    className="cart-item-actions"
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}
                  >
                    <div className="qty-selector">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <strong style={{ fontSize: 15 }}>
                        {formatPrice(item.sellingPrice * item.quantity)}
                      </strong>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="icon-btn"
                        style={{ width: 32, height: 32, color: 'var(--color-danger)' }}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card summary-card">
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>Order Summary</h2>

              {/* Coupon Box */}
              <div style={{ marginBottom: 18 }}>
                {appliedCoupon ? (
                  <div className="alert alert-success" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Tag size={15} />
                      <span>
                        <strong>{appliedCoupon.code}</strong> applied (-{formatPrice(discount)})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      style={{ color: 'var(--color-secondary)', display: 'inline-flex' }}
                      aria-label="Remove coupon"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      style={{ padding: '9px 12px' }}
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
              </div>

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              {discount > 0 && (
                <div className="summary-row" style={{ color: 'var(--color-primary)' }}>
                  <span>Coupon Discount</span>
                  <strong>-{formatPrice(discount)}</strong>
                </div>
              )}
              <div className="summary-row">
                <span>Delivery Charges</span>
                <strong>{deliveryFee > 0 ? formatPrice(deliveryFee) : 'FREE'}</strong>
              </div>

              {settings.minOrderValue > 0 && subtotal < settings.minOrderValue && (
                <div className="alert alert-warning" style={{ marginTop: 10, fontSize: 12.5 }}>
                  Minimum order value is {formatPrice(settings.minOrderValue)}. Add{' '}
                  {formatPrice(settings.minOrderValue - subtotal)} more to checkout.
                </div>
              )}

              <div className="summary-row total">
                <span>Total</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>

              <Link
                to="/checkout"
                className="btn btn-primary btn-lg btn-block"
                style={{ marginTop: 18 }}
              >
                Proceed to Checkout <ArrowRight size={17} />
              </Link>

              <Link
                to="/shop"
                className="btn btn-ghost btn-block btn-sm"
                style={{ marginTop: 10 }}
              >
                Continue Shopping
              </Link>

              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 14, textAlign: 'center' }}>
                Prices and stock are re-verified securely with our server before placing your order.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
