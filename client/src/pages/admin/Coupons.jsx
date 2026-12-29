import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import { couponService } from '../../services/couponService';
import { formatPrice, formatDate } from '../../utils/formatPrice';

const EMPTY_COUPON = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  minOrderAmount: '0',
  maxDiscount: '',
  expiryDate: '',
  usageLimit: '',
  isActive: true,
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_COUPON);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await couponService.getCoupons();
      setCoupons(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load coupons.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (c) => {
    setEditing(c);
    setForm({
      code: c.code || '',
      description: c.description || '',
      discountType: c.discountType || 'percentage',
      discountValue: String(c.discountValue ?? ''),
      minOrderAmount: String(c.minOrderAmount ?? 0),
      maxDiscount: c.maxDiscount !== null && c.maxDiscount !== undefined ? String(c.maxDiscount) : '',
      expiryDate: c.expiryDate ? new Date(c.expiryDate).toISOString().slice(0, 10) : '',
      usageLimit: c.usageLimit !== null && c.usageLimit !== undefined ? String(c.usageLimit) : '',
      isActive: Boolean(c.isActive),
    });
  };

  const resetForm = () => {
    setEditing(null);
    setForm(EMPTY_COUPON);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount || 0),
        maxDiscount: form.maxDiscount === '' ? null : Number(form.maxDiscount),
        usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit),
      };

      if (editing) {
        await couponService.updateCoupon(editing._id, payload);
        toast.success('Coupon updated!');
      } else {
        await couponService.createCoupon(payload);
        toast.success('Coupon created!');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err.message || 'Could not save coupon.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    try {
      await couponService.deleteCoupon(c._id);
      toast.success('Coupon deleted');
      load();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  const columns = [
    { key: 'code', label: 'Code', render: (c) => <strong>{c.code}</strong> },
    {
      key: 'discount',
      label: 'Discount',
      render: (c) =>
        c.discountType === 'percentage'
          ? `${c.discountValue}%${c.maxDiscount ? ` (max ${formatPrice(c.maxDiscount)})` : ''}`
          : formatPrice(c.discountValue),
    },
    {
      key: 'minOrderAmount',
      label: 'Min Order',
      render: (c) => formatPrice(c.minOrderAmount),
    },
    {
      key: 'usage',
      label: 'Usage',
      render: (c) => `${c.usedCount} / ${c.usageLimit ?? '∞'}`,
    },
    {
      key: 'expiryDate',
      label: 'Expires',
      render: (c) => {
        const expired = new Date(c.expiryDate) < new Date();
        return (
          <span style={{ color: expired ? 'var(--color-danger)' : undefined }}>
            {formatDate(c.expiryDate)}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (c) => (
        <span className={`badge ${c.isActive ? 'badge-green' : 'badge-gray'}`}>
          {c.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (c) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="icon-btn" onClick={() => startEdit(c)}>
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--color-danger)' }}
            onClick={() => handleDelete(c)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Coupons" subtitle="Create and manage promotional discount codes">
      <div className="charts-grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
        <div className="admin-card">
          <DataTable
            columns={columns}
            data={coupons}
            loading={loading}
            emptyMessage="No coupons created yet."
          />
        </div>

        <form className="admin-card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="admin-card-title">{editing ? 'Edit Coupon' : 'Create Coupon'}</h2>
            {editing && (
              <button type="button" onClick={resetForm} className="icon-btn">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Coupon Code <span className="req">*</span></label>
            <input
              type="text"
              className="form-control"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="e.g., WELCOME10"
              required
            />
          </div>

          <div className="form-grid-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select
                className="form-control"
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Value <span className="req">*</span></label>
              <input
                type="number"
                min="1"
                max={form.discountType === 'percentage' ? 100 : undefined}
                className="form-control"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label">Min Order (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Max Discount (₹)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.maxDiscount}
                onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                placeholder="Optional"
              />
            </div>
          </div>

          <div className="form-grid-2" style={{ gap: 10 }}>
            <div className="form-group">
              <label className="form-label">Expiry Date <span className="req">*</span></label>
              <input
                type="date"
                className="form-control"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Usage Limit</label>
              <input
                type="number"
                min="1"
                className="form-control"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                placeholder="Unlimited"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              type="text"
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short promo note"
            />
          </div>

          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>Active</span>
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Plus size={16} /> {submitting ? 'Saving...' : editing ? 'Update Coupon' : 'Create Coupon'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminCoupons;
