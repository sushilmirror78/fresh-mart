import { useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  Phone,
  PackageSearch,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../context/StoreContext';
import { formatPrice, formatDate } from '../utils/formatPrice';
import { copyTextToClipboard } from '../utils/whatsapp';

const OrderSuccess = () => {
  const location = useLocation();
  const { settings } = useStore();
  const [copied, setCopied] = useState(false);

  const confirmation = useMemo(() => {
    if (location.state?.order) return location.state;
    try {
      const saved = sessionStorage.getItem('fm_last_order');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  if (!confirmation?.order) {
    return (
      <div className="container" style={{ padding: '70px 20px' }}>
        <div className="state-box" style={{ maxWidth: 540, margin: '0 auto' }}>
          <h2>No Recent Order Found</h2>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Track an existing order using your Order ID and mobile number.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/my-orders" className="btn btn-primary">Track Order</Link>
            <Link to="/shop" className="btn btn-outline">Go to Shop</Link>
          </div>
        </div>
      </div>
    );
  }

  const { order, whatsapp } = confirmation;
  const addr = order.shippingAddress || {};

  const handleCopyMessage = async () => {
    if (!whatsapp?.message) return;
    try {
      await copyTextToClipboard(whatsapp.message);
      setCopied(true);
      toast.success('Order message copied! Paste it in WhatsApp.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('Could not copy automatically. Please select the text below.');
    }
  };

  return (
    <div className="container" style={{ padding: '44px 20px 70px' }}>
      <div style={{ maxWidth: 780, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              background: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <CheckCircle2 size={40} />
          </div>

          <h1 style={{ fontSize: 28, color: 'var(--color-secondary)', marginBottom: 8 }}>
            Order Placed Successfully!
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 16 }}>
            Your order has been saved securely in our system. Save your Order ID below to track
            status anytime.
          </p>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 20px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-surface-alt)',
              border: '1.5px solid var(--color-primary-soft)',
              marginBottom: 22,
            }}
          >
            <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Order ID:</span>
            <strong style={{ fontSize: 18, color: 'var(--color-secondary)', letterSpacing: '0.03em' }}>
              {order.orderId}
            </strong>
          </div>

          {whatsapp?.url && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <a
                href={whatsapp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                style={{ minWidth: 270 }}
              >
                <MessageCircle size={20} />
                Confirm Order on WhatsApp
              </a>
              <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)', maxWidth: 500 }}>
                Note: Clicking the button opens WhatsApp with a pre-filled summary to{' '}
                <strong>{settings.whatsappNumber}</strong>. Your message is not sent automatically
                — please tap Send inside WhatsApp to confirm.
              </p>
            </div>
          )}
        </div>

        {/* Fallback block if WhatsApp doesn't open */}
        {whatsapp?.message && (
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14.5 }}>
                <AlertCircle size={17} color="var(--color-accent-hover)" />
                <span>WhatsApp didn’t open? Copy & send manually</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={handleCopyMessage} className="btn btn-outline btn-sm">
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy Message'}
                </button>
                <a href={`tel:${settings.phone}`} className="btn btn-ghost btn-sm">
                  <Phone size={14} /> Call {settings.phone}
                </a>
              </div>
            </div>
            <pre
              style={{
                background: 'var(--color-surface-alt)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                padding: 14,
                fontSize: 12.5,
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                color: 'var(--color-text-secondary)',
                maxHeight: 220,
                overflowY: 'auto',
              }}
            >
              {whatsapp.message}
            </pre>
          </div>
        )}

        {/* Order Details Summary */}
        <div className="card">
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>Order Summary</h2>
          <div className="form-grid-2" style={{ gap: 16, marginBottom: 18, fontSize: 13.5 }}>
            <div>
              <strong>Customer</strong>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {order.customerDetails?.name}
                <br />
                Mobile: {order.customerDetails?.phone}
              </p>
            </div>
            <div>
              <strong>Delivery Address</strong>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {addr.houseNumber}, {addr.street}
                {addr.landmark ? `, Near ${addr.landmark}` : ''}
                <br />
                {addr.city}, {addr.state} — {addr.pinCode}
              </p>
            </div>
            <div>
              <strong>Payment Method</strong>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {order.paymentMethod} ({order.paymentStatus})
              </p>
            </div>
            <div>
              <strong>Placed On</strong>
              <p style={{ color: 'var(--color-text-secondary)' }}>
                {formatDate(order.createdAt, true)}
              </p>
            </div>
          </div>

          <div className="table-wrapper" style={{ marginBottom: 16 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <strong>{item.productName}</strong>
                      {item.unit && (
                        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                          {item.unit}
                        </div>
                      )}
                    </td>
                    <td>{formatPrice(item.sellingPrice)}</td>
                    <td>{item.quantity}</td>
                    <td style={{ textAlign: 'right' }}>
                      <strong>{formatPrice(item.itemTotal)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ maxWidth: 320, marginLeft: 'auto' }}>
            <div className="summary-row">
              <span>Subtotal</span>
              <strong>{formatPrice(order.subtotal)}</strong>
            </div>
            {order.discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--color-primary)' }}>
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <strong>-{formatPrice(order.discount)}</strong>
              </div>
            )}
            <div className="summary-row">
              <span>Delivery Charges</span>
              <strong>{order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : 'FREE'}</strong>
            </div>
            <div className="summary-row total">
              <span>Final Total</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/my-orders" className="btn btn-outline">
            <PackageSearch size={17} /> Track This Order
          </Link>
          <Link to="/shop" className="btn btn-primary">
            <ShoppingBag size={17} /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
