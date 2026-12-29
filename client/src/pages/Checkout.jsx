import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ShieldCheck, Banknote, Smartphone, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../hooks/useCart';
import { useStore } from '../context/StoreContext';
import { orderService } from '../services/orderService';
import { formatPrice, resolveAssetUrl } from '../utils/formatPrice';
import { validateCheckoutForm, normalizePhone } from '../utils/validators';

const createIdempotencyKey = () =>
  `FM-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const Checkout = () => {
  const { items, subtotal, discount, appliedCoupon, clearCart } = useCart();
  const { settings, calculateDeliveryFee } = useStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    alternatePhone: '',
    houseNumber: '',
    street: '',
    landmark: '',
    city: settings.city || 'Ratlam',
    state: settings.state || 'Madhya Pradesh',
    pinCode: settings.pinCode || '457001',
    deliveryInstructions: '',
    paymentMethod: 'Cash on Delivery',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const idempotencyKeyRef = useRef(createIdempotencyKey());

  const deliveryFee = items.length > 0 ? calculateDeliveryFee(Math.max(0, subtotal - discount)) : 0;
  const finalTotal = Math.max(0, subtotal - discount) + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '70px 20px' }}>
        <div className="state-box" style={{ maxWidth: 520, margin: '0 auto' }}>
          <h2>Your cart is empty</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Add products to your cart before proceeding to checkout.
          </p>
          <Link to="/shop" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateCheckoutForm(form);
    setErrors(validationErrors);
    setSubmitError('');

    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerDetails: {
          name: form.name.trim(),
          phone: normalizePhone(form.phone),
          alternatePhone: form.alternatePhone ? normalizePhone(form.alternatePhone) : '',
        },
        shippingAddress: {
          houseNumber: form.houseNumber.trim(),
          street: form.street.trim(),
          landmark: form.landmark.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pinCode: form.pinCode.trim(),
        },
        deliveryInstructions: form.deliveryInstructions.trim(),
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code || '',
        paymentMethod: form.paymentMethod,
        idempotencyKey: idempotencyKeyRef.current,
      };

      const res = await orderService.createOrder(payload);
      const confirmation = res.data;

      sessionStorage.setItem('fm_last_order', JSON.stringify(confirmation));
      clearCart();
      toast.success('Order placed successfully!');
      navigate('/order-success', { state: confirmation, replace: true });
    } catch (err) {
      const msg = err.message || 'Could not place your order. Please try again.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <Link to="/cart">Cart</Link>
            <ChevronRight size={14} />
            <span>Checkout</span>
          </div>
          <h1>Checkout</h1>
          <p>Enter your delivery details to place your order with {settings.storeName}.</p>
        </div>
      </div>

      <div className="container">
        <form className="cart-layout" onSubmit={handleSubmit} noValidate>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {submitError && (
              <div className="alert alert-danger">
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{submitError}</span>
              </div>
            )}

            {/* Customer Details */}
            <div className="card">
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>1. Customer Information</h2>
              <div className="form-grid-2">
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">
                    Full Name <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.name ? 'has-error' : ''}`}
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Enter your full name"
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Mobile Number <span className="req">*</span>
                  </label>
                  <input
                    type="tel"
                    className={`form-control ${errors.phone ? 'has-error' : ''}`}
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                  {errors.phone && <span className="form-error">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Alternate Number (Optional)</label>
                  <input
                    type="tel"
                    className={`form-control ${errors.alternatePhone ? 'has-error' : ''}`}
                    value={form.alternatePhone}
                    onChange={(e) => handleChange('alternatePhone', e.target.value)}
                    placeholder="Optional backup number"
                  />
                  {errors.alternatePhone && (
                    <span className="form-error">{errors.alternatePhone}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="card">
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>2. Delivery Address</h2>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">
                    House / Flat Number <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.houseNumber ? 'has-error' : ''}`}
                    value={form.houseNumber}
                    onChange={(e) => handleChange('houseNumber', e.target.value)}
                    placeholder="e.g., 12, Shanti Nagar"
                  />
                  {errors.houseNumber && <span className="form-error">{errors.houseNumber}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Street / Area <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.street ? 'has-error' : ''}`}
                    value={form.street}
                    onChange={(e) => handleChange('street', e.target.value)}
                    placeholder="Locality, road, or colony"
                  />
                  {errors.street && <span className="form-error">{errors.street}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Landmark</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.landmark}
                    onChange={(e) => handleChange('landmark', e.target.value)}
                    placeholder="Near temple, school, etc."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    PIN Code <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    className={`form-control ${errors.pinCode ? 'has-error' : ''}`}
                    value={form.pinCode}
                    onChange={(e) => handleChange('pinCode', e.target.value)}
                    placeholder="457001"
                  />
                  {errors.pinCode && <span className="form-error">{errors.pinCode}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    City <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.city ? 'has-error' : ''}`}
                    value={form.city}
                    onChange={(e) => handleChange('city', e.target.value)}
                  />
                  {errors.city && <span className="form-error">{errors.city}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    State <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.state ? 'has-error' : ''}`}
                    value={form.state}
                    onChange={(e) => handleChange('state', e.target.value)}
                  />
                  {errors.state && <span className="form-error">{errors.state}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Delivery Instructions (Optional)</label>
                  <textarea
                    className="form-control"
                    value={form.deliveryInstructions}
                    onChange={(e) => handleChange('deliveryInstructions', e.target.value)}
                    placeholder="Any preferred delivery time or directions..."
                    style={{ minHeight: 74 }}
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="card">
              <h2 style={{ fontSize: 18, marginBottom: 16 }}>3. Payment Method</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <label
                  className={`payment-option ${
                    form.paymentMethod === 'Cash on Delivery' ? 'selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="Cash on Delivery"
                    checked={form.paymentMethod === 'Cash on Delivery'}
                    onChange={(e) => handleChange('paymentMethod', e.target.value)}
                    style={{ marginTop: 4, accentColor: 'var(--color-primary)' }}
                  />
                  <Banknote size={20} color="var(--color-primary)" style={{ marginTop: 2 }} />
                  <div>
                    <strong style={{ display: 'block' }}>Cash on Delivery (COD)</strong>
                    <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
                      Pay directly in cash when your groceries arrive at your doorstep.
                    </span>
                  </div>
                </label>

                {settings.upiEnabled && (
                  <label
                    className={`payment-option ${form.paymentMethod === 'UPI' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="UPI"
                      checked={form.paymentMethod === 'UPI'}
                      onChange={(e) => handleChange('paymentMethod', e.target.value)}
                      style={{ marginTop: 4, accentColor: 'var(--color-primary)' }}
                    />
                    <Smartphone size={20} color="var(--color-primary)" style={{ marginTop: 2 }} />
                    <div>
                      <strong style={{ display: 'block' }}>UPI (Direct with Store)</strong>
                      <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
                        {settings.upiNote ||
                          'UPI payment is arranged directly with Savariya Kirana Store upon order confirmation.'}
                      </span>
                      {settings.upiId && (
                        <div style={{ marginTop: 4, fontSize: 12.5, fontWeight: 600 }}>
                          Store UPI ID: {settings.upiId}
                        </div>
                      )}
                    </div>
                  </label>
                )}

                {!settings.upiEnabled && (
                  <div className="alert alert-info" style={{ fontSize: 13 }}>
                    Online payments are not integrated on this website. Payment is collected via
                    Cash on Delivery, or arranged directly with {settings.storeName} if enabled.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Summary */}
          <div className="card summary-card">
            <h2 style={{ fontSize: 18, marginBottom: 14 }}>Order Review ({items.length})</h2>
            <div style={{ maxHeight: 280, overflowY: 'auto', marginBottom: 14, paddingRight: 4 }}>
              {items.map((item) => (
                <div
                  key={item.productId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 0',
                    borderBottom: '1px solid #eef2ef',
                  }}
                >
                  <img
                    src={resolveAssetUrl(item.image)}
                    alt={item.name}
                    style={{
                      width: 44,
                      height: 44,
                      objectFit: 'contain',
                      borderRadius: 8,
                      background: 'var(--color-surface-alt)',
                      padding: 3,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {item.quantity} × {formatPrice(item.sellingPrice)}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13.5 }}>
                    {formatPrice(item.sellingPrice * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            {discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--color-primary)' }}>
                <span>Discount ({appliedCoupon?.code})</span>
                <strong>-{formatPrice(discount)}</strong>
              </div>
            )}
            <div className="summary-row">
              <span>Delivery Charges</span>
              <strong>{deliveryFee > 0 ? formatPrice(deliveryFee) : 'FREE'}</strong>
            </div>
            <div className="summary-row total">
              <span>Final Total</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-block"
              style={{ marginTop: 18 }}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" /> Placing Order...
                </>
              ) : (
                'Place Order'
              )}
            </button>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                justifyContent: 'center',
                fontSize: 12,
                color: 'var(--color-text-muted)',
                marginTop: 12,
              }}
            >
              <ShieldCheck size={15} color="var(--color-primary)" />
              <span>Order is saved securely before WhatsApp confirmation.</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
