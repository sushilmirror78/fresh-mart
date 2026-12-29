import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import Loader from '../../components/common/Loader';
import { categoryService } from '../../services/categoryService';
import { productService } from '../../services/productService';
import { resolveAssetUrl } from '../../utils/formatPrice';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    brand: '',
    category: '',
    unit: '',
    description: '',
    mrp: '0',
    sellingPrice: '0',
    stockQuantity: '0',
    minStockAlert: '5',
    tags: '',
    isFeatured: false,
    isBestSeller: false,
    isActive: true,
    isDemoData: false,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [catRes, prodRes] = await Promise.all([
          categoryService.getAdminCategories(),
          productService.getProductById(id),
        ]);
        setCategories(catRes.data || []);
        const p = prodRes.data?.product;
        if (p) {
          setForm({
            name: p.name || '',
            sku: p.sku || '',
            brand: p.brand || '',
            category: p.category?._id || p.category || '',
            unit: p.unit || '',
            description: p.description || '',
            mrp: String(p.mrp ?? 0),
            sellingPrice: String(p.sellingPrice ?? 0),
            stockQuantity: String(p.stockQuantity ?? 0),
            minStockAlert: String(p.minStockAlert ?? 5),
            tags: (p.tags || []).join(', '),
            isFeatured: Boolean(p.isFeatured),
            isBestSeller: Boolean(p.isBestSeller),
            isActive: Boolean(p.isActive),
            isDemoData: Boolean(p.isDemoData),
          });
          setExistingImages(p.images || []);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load product.');
        navigate('/admin/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      fd.append('existingImages', JSON.stringify(existingImages));
      files.forEach((f) => fd.append('images', f));

      await productService.updateProduct(id, fd);
      toast.success('Product updated successfully!');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.message || 'Failed to update product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Edit Product"
      subtitle="Update pricing, stock, images, and visibility"
      actions={
        <Link to="/admin/products" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back
        </Link>
      }
    >
      {loading ? (
        <Loader text="Loading product..." />
      ) : (
        <form className="admin-card" onSubmit={handleSubmit} style={{ maxWidth: 920 }}>
          {form.isDemoData && Number(form.sellingPrice) <= 0 && (
            <div className="alert alert-warning" style={{ marginBottom: 18 }}>
              This is a seeded demo item. Enter the real MRP, selling price, and stock quantity to
              make it available for customer checkout.
            </div>
          )}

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
              />
            </div>
            <div className="form-group">
              <label className="form-label">Tags</label>
              <input
                type="text"
                className="form-control"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Description</label>
              <textarea
                className="form-control"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Current Images</label>
              {existingImages.length > 0 && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                  {existingImages.map((img, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      <img
                        src={resolveAssetUrl(img.url)}
                        alt={img.alt || form.name}
                        className="admin-thumb"
                        style={{ width: 72, height: 72 }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setExistingImages((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        style={{
                          position: 'absolute',
                          top: -6,
                          right: -6,
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          background: 'var(--color-danger)',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label
                style={{
                  border: '1.5px dashed var(--color-border-strong)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  background: 'var(--color-bg)',
                }}
              >
                <Upload size={17} color="var(--color-primary)" />
                <span style={{ fontSize: 13.5 }}>
                  {files.length > 0
                    ? `${files.length} new image(s) queued`
                    : 'Upload additional images'}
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
              <span>Active</span>
            </label>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Featured</span>
            </label>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
              />
              <span>Best Seller</span>
            </label>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={form.isDemoData}
                onChange={(e) => setForm({ ...form, isDemoData: e.target.checked })}
              />
              <span>Mark as Demo Data</span>
            </label>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Save size={17} /> {submitting ? 'Saving...' : 'Save Changes'}
            </button>
            <Link to="/admin/products" className="btn btn-ghost btn-lg">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </AdminLayout>
  );
};

export default EditProduct;
