import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Search,
  PackageSearch,
  Check,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../services/orderService';
import { formatPrice, formatDate } from '../utils/formatPrice';
import { isValidPhone } from '../utils/validators';
import { STATUS_BADGE_MAP } from '../utils/constants';

const PROGRESS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered'];

const MyOrders = () => {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!orderId.trim()) {
      setError('Please enter your Order ID (e.g., FM-261228-A1B2C3).');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter your valid 10-digit registered mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await orderService.trackOrder({
        orderId: orderId.trim().toUpperCase(),
        phone: phone.trim(),
      });
      setResult(res.data);
      toast.success('Order found!');
    } catch (err) {
      setError(err.message || 'Could not locate matching order.');
    } finally {
      setLoading(false);
    }
  };

  const order = result?.order;
  const currentStepIdx = order ? PROGRESS_STEPS.indexOf(order.status) : -1;

  return (
    <div style={{ paddingBottom: 70 }}>
      <div className="page-header">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>My Orders</span>
          </div>
          <h1>Track Your Order</h1>
          <p>Enter your Order ID and registered mobile number to securely check live status.</p>
        </div>
      </div>

      <div className="container" style={{ maxWidth: 820 }}>
        <form className="card" onSubmit={handleTrack} style={{ marginBottom: 24 }}>
          <div className="form-grid-2" style={{ alignItems: 'end' }}>
            <div className="form-group">
              <label className="form-label">
                Order ID <span className="req">*</span>
              </label>
              <input
                type="text"
                className="form-control"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                placeholder="e.g., FM-261228-A1B2C3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Registered Mobile Number <span className="req">*</span>
              </label>
              <input
                type="tel"
                className="form-control"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
              />
            </div>
          </div>

          {error && (
            <div className="alert alert-danger" style={{ marginTop: 14 }}>
              <AlertCircle size={17} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ marginTop: 18 }}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" /> Tracking...
              </>
            ) : (
              <>
                <Search size={17} /> Track Order
              </>
            )}
          </button>
        </form>

        {!order && !loading && (
          <div className="state-box">
            <div className="state-icon">
              <PackageSearch size={28} />
            </div>
            <h3>Secure Order Verification</h3>
            <p style={{ color: 'var(--color-text-muted)', maxWidth: 440 }}>
              For customer privacy, both your Order ID and the mobile number used during checkout
              are required to view order details.
            </p>
          </div>
        )}

        {order && (
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
                paddingBottom: 16,
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>Order Reference</div>
                <h2 style={{ fontSize: 22 }}>{order.orderId}</h2>
                <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
                  Placed on {formatDate(order.createdAt, true)}
                </div>
              </div>
              <span
                className={`badge ${STATUS_BADGE_MAP[order.status] || 'badge-gray'}`}
                style={{ fontSize: 13, padding: '6px 14px' }}
              >
                {order.status}
              </span>
            </div>

            {order.status === 'Cancelled' ? (
              <div className="alert alert-danger" style={{ margin: '18px 0' }}>
                This order was cancelled.
                {order.cancellationReason ? ` Reason: ${order.cancellationReason}` : ''}
              </div>
            ) : (
              <div className="order-timeline">
                {PROGRESS_STEPS.map((step, idx) => {
                  const completed = idx < currentStepIdx;
                  const current = idx === currentStepIdx;
                  return (
                    <div
                      key={step}
                      className={`timeline-step ${completed ? 'completed' : ''} ${
                        current ? 'current' : ''
                      }`}
                    >
                      <div className="timeline-dot">
                        {completed ? <Check size={16} /> : idx + 1}
                      </div>
                      <span className="timeline-label">{step}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="form-grid-2" style={{ gap: 16, marginBottom: 18, fontSize: 13.5 }}>
              <div>
                <strong>Delivery Address</strong>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  {order.shippingAddress?.houseNumber}, {order.shippingAddress?.street}
                  {order.shippingAddress?.landmark ? `, Near ${order.shippingAddress.landmark}` : ''}
                  <br />
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                  {order.shippingAddress?.pinCode}
                </p>
              </div>
              <div>
                <strong>Payment Details</strong>
                <p style={{ color: 'var(--color-text-secondary)' }}>
                  {order.paymentMethod} — {order.paymentStatus}
                </p>
              </div>
            </div>

            <div className="table-wrapper" style={{ marginBottom: 16 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td><strong>{item.productName}</strong></td>
                      <td>{formatPrice(item.sellingPrice)}</td>
                      <td>{item.quantity}</td>
                      <td style={{ textAlign: 'right' }}>{formatPrice(item.itemTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                {result?.whatsapp?.url && (
                  <a
                    href={result.whatsapp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <MessageCircle size={16} />
                    Message on WhatsApp
                  </a>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Total Amount: </span>
                <strong style={{ fontSize: 20, color: 'var(--color-secondary)' }}>
                  {formatPrice(order.totalAmount)}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;
