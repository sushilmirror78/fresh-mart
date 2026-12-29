import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import { categoryService } from '../../services/categoryService';
import { resolveAssetUrl } from '../../utils/formatPrice';

const EMPTY_FORM = {
  name: '',
  description: '',
  sortOrder: '0',
  isActive: true,
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAdminCategories();
      setCategories(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const startEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name || '',
      description: cat.description || '',
      sortOrder: String(cat.sortOrder ?? 0),
      isActive: Boolean(cat.isActive),
    });
    setImageFile(null);
  };

  const resetForm = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Category name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('description', form.description.trim());
      fd.append('sortOrder', String(form.sortOrder || 0));
      fd.append('isActive', String(form.isActive));
      if (imageFile) fd.append('image', imageFile);

      if (editing) {
        await categoryService.updateCategory(editing._id, fd);
        toast.success('Category updated!');
      } else {
        await categoryService.createCategory(fd);
        toast.success('Category created!');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err.message || 'Could not save category.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cat) => {
    if (cat.productCount > 0) {
      toast.error(
        `Cannot delete "${cat.name}" while it contains ${cat.productCount} product(s). Reassign them first.`
      );
      return;
    }
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;

    try {
      await categoryService.deleteCategory(cat._id);
      toast.success('Category deleted!');
      load();
    } catch (err) {
      toast.error(err.message || 'Delete failed.');
    }
  };

  const columns = [
    {
      key: 'category',
      label: 'Category',
      render: (c) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={resolveAssetUrl(c.image)} alt={c.name} className="admin-thumb" />
          <div>
            <strong>{c.name}</strong>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>/{c.slug}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'productCount',
      label: 'Products',
      render: (c) => <span className="badge badge-blue">{c.productCount || 0}</span>,
    },
    {
      key: 'sortOrder',
      label: 'Order',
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
          <button type="button" className="icon-btn" onClick={() => startEdit(c)} title="Edit">
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--color-danger)' }}
            onClick={() => handleDelete(c)}
            title="Delete"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Categories" subtitle="Organize product aisles and visibility">
      <div className="charts-grid" style={{ gridTemplateColumns: '1.5fr 1fr', alignItems: 'start' }}>
        <div className="admin-card">
          <DataTable columns={columns} data={categories} loading={loading} />
        </div>

        <form className="admin-card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="admin-card-title">{editing ? 'Edit Category' : 'Add Category'}</h2>
            {editing && (
              <button type="button" onClick={resetForm} className="icon-btn" title="Cancel edit">
                <X size={16} />
              </button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Name <span className="req">*</span></label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              style={{ minHeight: 74 }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Sort Order</label>
            <input
              type="number"
              className="form-control"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Category Image</label>
            <label
              style={{
                border: '1.5px dashed var(--color-border-strong)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                fontSize: 13,
              }}
            >
              <Upload size={16} color="var(--color-primary)" />
              <span>{imageFile ? imageFile.name : 'Choose image file'}</span>
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            />
            <span>Active (visible on storefront)</span>
          </label>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Plus size={16} /> {submitting ? 'Saving...' : editing ? 'Update Category' : 'Add Category'}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminCategories;
