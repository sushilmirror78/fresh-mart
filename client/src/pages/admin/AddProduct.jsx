import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import { categoryService } from '../../services/categoryService';
import { productService } from '../../services/productService';

const AddProduct = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    brand: '',
    category: '',
    unit: '',
    description: '',
    mrp: '',
    sellingPrice: '',
    stockQuantity: '0',
    minStockAlert: '5',
    tags: '',
    isFeatured: false,
    isBestSeller: false,
    isActive: true,
  });

  useEffect(() => {
    categoryService
      .getAdminCategories()
      .then((res) => {
        const list = res.data || [];
        setCategories(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, category: list[0]._id }));
        }
      })
      .catch(() => toast.error('Failed to load categories.'));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim() || !form.category) {
      toast.error('Product name, SKU, and category are required.');
      return;
    }

    const mrpVal = Number(form.mrp || 0);
    const priceVal = Number(form.sellingPrice || 0);
    if (priceVal > 0 && mrpVal > 0 && priceVal > mrpVal) {
      toast.error('Selling price cannot exceed MRP.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        fd.append(key, String(val));
      });
      files.forEach((f) => fd.append('images', f));

      await productService.createProduct(fd);
      toast.success('Product created successfully!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message || 'Could not create product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Add Product"
      subtitle="Create a new grocery product for Fresh Mart"
      actions={
        <Link to="/admin/products" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back
        </Link>
      }
    >
      <form className="admin-card" onSubmit={handleSubmit} style={{ maxWidth: 920 }}>
        <div className="form-grid-2" style={{ gap: 18 }}>
          <div className="form-group">
            <label className="form-label">Product Name <span className="req">*</span></label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">SKU <span className="req">*</span></label>
            <input
              type="text"
              className="form-control"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })}
              placeholder="e.g., FM-BIS-010"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Brand</label>
            <input
              type="text"
              className="form-control"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="e.g., Parle, Britannia, Nestle"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Category <span className="req">*</span></label>
            <select
              className="form-control"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">MRP (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              placeholder="Enter actual MRP"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Selling Price (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="form-control"
              value={form.sellingPrice}
              onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
              placeholder="Enter actual store selling price"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Stock Quantity</label>
            <input
              type="number"
              min="0"
              step="1"
              className="form-control"
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Minimum Stock Alert</label>
            <input
              type="number"
              min="0"
              step="1"
              className="form-control"
              value={form.minStockAlert}
              onChange={(e) => setForm({ ...form, minStockAlert: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Pack Size / Unit</label>
            <input
              type="text"
              className="form-control"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="e.g., 100g, 200g, 1 pack"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              type="text"
              className="form-control"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="e.g., biscuits, tea-time"
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Enter product description and notes..."
            />
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Product Images (up to 5)</label>
            <label
              style={{
                border: '1.5px dashed var(--color-border-strong)',
                borderRadius: 'var(--radius-sm)',
                padding: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                background: 'var(--color-bg)',
              }}
            >
              <Upload size={18} color="var(--color-primary)" />
              <span style={{ fontSize: 13.5 }}>
                {files.length > 0
                  ? `${files.length} image(s) selected`
                  : 'Click to upload JPEG, PNG, or WebP images (max 5MB each)'}
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 5))}
              />
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', margin: '20px 0' }}>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>Active (visible on store)</span>
          </label>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            <span>Featured Product</span>
          </label>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={form.isBestSeller}
              onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
            />
            <span>Best Seller</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            <Save size={17} /> {submitting ? 'Saving...' : 'Create Product'}
          </button>
          <Link to="/admin/products" className="btn btn-ghost btn-lg">
            Cancel
          </Link>
        </div>
      </form>
    </AdminLayout>
  );
};

export default AddProduct;
