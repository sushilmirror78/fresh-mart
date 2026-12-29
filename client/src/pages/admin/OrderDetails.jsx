import { useState, useEffect, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, MessageCircle, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import Loader from '../../components/common/Loader';
import { orderService } from '../../services/orderService';
import { formatPrice, formatDate } from '../../utils/formatPrice';
import { STATUS_BADGE_MAP } from '../../utils/constants';

const NEXT_STATUSES = {
  Pending: ['Confirmed', 'Processing', 'Cancelled'],
  Confirmed: ['Processing', 'Out for Delivery', 'Cancelled'],
  Processing: ['Out for Delivery', 'Delivered', 'Cancelled'],
  'Out for Delivery': ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

const AdminOrderDetails = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [note, setNote] = useState('');

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.getOrderById(id);
      setData(res.data);
    } catch (err) {
      toast.error(err.message || 'Could not load order details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleStatusChange = async (newStatus) => {
    if (
      newStatus === 'Cancelled' &&
      !window.confirm('Cancel this order? Stock quantities will be automatically restored.')
    ) {
      return;
    }

    setUpdating(true);
    try {
      await orderService.updateOrderStatus(id, { status: newStatus, note: note.trim() });
      toast.success(`Order status updated to ${newStatus}`);
      setNote('');
      loadOrder();
    } catch (err) {
      toast.error(err.message || 'Status update failed.');
    } finally {
      setUpdating(false);
    }
  };

  const order = data?.order;
  const invoice = data?.invoice;
  const whatsapp = data?.whatsapp;
  const allowedNext = order ? NEXT_STATUSES[order.status] || [] : [];

  return (
    <AdminLayout
      title={order ? `Order ${order.orderId}` : 'Order Details'}
      subtitle={order ? `Placed on ${formatDate(order.createdAt, true)}` : ''}
      actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin/orders" className="btn btn-ghost btn-sm">
            <ArrowLeft size={15} /> Back
          </Link>
          <button type="button" onClick={() => window.print()} className="btn btn-secondary btn-sm">
            <Printer size={15} /> Print Invoice
          </button>
        </div>
      }
    >
      {loading ? (
        <Loader text="Loading order..." />
      ) : !order ? (
        <div className="admin-card">Order not found.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Status Action Bar (hidden on print) */}
          <div className="admin-card no-print">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>Current Status</div>
                <span
                  className={`badge ${STATUS_BADGE_MAP[order.status] || 'badge-gray'}`}
                  style={{ fontSize: 14, padding: '6px 14px', marginTop: 4 }}
                >
                  {order.status}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                {whatsapp?.url && (
                  <a
                    href={whatsapp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-whatsapp btn-sm"
                  >
                    <MessageCircle size={15} /> WhatsApp Customer
                  </a>
                )}

                {allowedNext.length > 0 && (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      style={{ width: 210, padding: '7px 11px', fontSize: 13 }}
                      placeholder="Optional status note..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                    {allowedNext.map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={updating}
                        onClick={() => handleStatusChange(st)}
                        className={`btn btn-sm ${
                          st === 'Cancelled' ? 'btn-danger' : st === 'Confirmed' ? 'btn-primary' : 'btn-outline'
                        }`}
                      >
                        {st === 'Cancelled' ? <XCircle size={14} /> : <CheckCircle2 size={14} />}
                        {st === 'Confirmed' && order.status === 'Pending'
                          ? 'Accept Order'
                          : st === 'Cancelled'
                          ? 'Cancel / Reject'
                          : `Mark ${st}`}
                      </button>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Printable Invoice */}
          <div className="admin-card" style={{ padding: 30 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                borderBottom: '2px solid var(--color-secondary)',
                paddingBottom: 18,
                marginBottom: 20,
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              <div>
                <h2 style={{ fontSize: 24, color: 'var(--color-secondary)' }}>
                  {invoice?.store?.brandName || 'Fresh Mart'}
                </h2>
                <div style={{ fontWeight: 600 }}>{invoice?.store?.storeName || 'Savariya Kirana Store'}</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  {invoice?.store?.address} • PIN: {invoice?.store?.pinCode}
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  Phone: {invoice?.store?.phone}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--color-text-muted)' }}>
                  Order Invoice
                </div>
                <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--color-secondary)' }}>
                  {invoice?.invoiceNumber || order.orderId}
                </div>
                <div style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  Date: {formatDate(order.createdAt, true)}
                </div>
                <div style={{ fontSize: 13 }}>
                  Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
                </div>
              </div>
            </div>

            <div className="form-grid-2" style={{ marginBottom: 22, gap: 18 }}>
              <div>
                <strong style={{ display: 'block', marginBottom: 4 }}>Customer Details</strong>
                <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>
                  {order.customerDetails?.name}
                  <br />
                  Mobile: {order.customerDetails?.phone}
                  {order.customerDetails?.alternatePhone && (
                    <>
                      <br />
                      Alt: {order.customerDetails.alternatePhone}
                    </>
                  )}
                </p>
              </div>
              <div>
                <strong style={{ display: 'block', marginBottom: 4 }}>Delivery Address</strong>
                <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>
                  {order.shippingAddress?.houseNumber}, {order.shippingAddress?.street}
                  {order.shippingAddress?.landmark ? `, Near ${order.shippingAddress.landmark}` : ''}
                  <br />
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                  {order.shippingAddress?.pinCode}
                </p>
                {order.deliveryInstructions && (
                  <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)', marginTop: 4 }}>
                    Note: {order.deliveryInstructions}
                  </p>
                )}
              </div>
            </div>

            <div className="table-wrapper" style={{ marginBottom: 20 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>MRP</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td>
                        <strong>{item.productName}</strong>
                        {item.unit && (
                          <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>
                            {item.unit}
                          </div>
                        )}
                      </td>
                      <td>{item.sku || '—'}</td>
                      <td>{formatPrice(item.mrp)}</td>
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
                <span>Grand Total</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Status History */}
          <div className="admin-card no-print">
            <h3 className="admin-card-title" style={{ marginBottom: 14 }}>Order Timeline History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(order.statusHistory || []).map((entry, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: 'var(--color-bg)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 13.5,
                  }}
                >
                  <div>
                    <span className={`badge ${STATUS_BADGE_MAP[entry.status] || 'badge-gray'}`}>
                      {entry.status}
                    </span>
                    <span style={{ marginLeft: 10, color: 'var(--color-text-secondary)' }}>
                      {entry.note}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                    {entry.changedBy} • {formatDate(entry.changedAt, true)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrderDetails;
