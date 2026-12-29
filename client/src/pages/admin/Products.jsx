import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import Pagination from '../../components/common/Pagination';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatPrice, resolveAssetUrl } from '../../utils/formatPrice';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [stockStatus, setStockStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const debouncedSearch = useDebounce(search, 350);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.getAdminProducts({
        search: debouncedSearch || undefined,
        category: category || undefined,
        stockStatus: stockStatus || undefined,
        page,
        limit: 15,
      });
      setProducts(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, stockStatus, page]);

  useEffect(() => {
    categoryService
      .getAdminCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return;
    setDeletingId(product._id);
    try {
      await productService.deleteProduct(product._id);
      toast.success(`Deleted "${product.name}"`);
      loadProducts();
    } catch (err) {
      toast.error(err.message || 'Could not delete product.');
    } finally {
      setDeletingId(null);
    }
  };

  const columns = [
    {
      key: 'product',
      label: 'Product',
      render: (p) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={resolveAssetUrl(p.images?.[0]?.url)} alt={p.name} className="admin-thumb" />
          <div>
            <strong style={{ display: 'block' }}>{p.name}</strong>
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              {p.sku} {p.brand ? `• ${p.brand}` : ''}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (p) => p.category?.name || '—',
    },
    {
      key: 'price',
      label: 'Price / MRP',
      render: (p) =>
        p.priceConfigured && p.sellingPrice > 0 ? (
          <div>
            <strong>{formatPrice(p.sellingPrice)}</strong>
            {p.mrp > p.sellingPrice && (
              <div style={{ fontSize: 11.5, color: 'var(--color-text-muted)', textDecoration: 'line-through' }}>
                {formatPrice(p.mrp)}
              </div>
            )}
          </div>
        ) : (
          <span className="badge badge-amber">Set Price</span>
        ),
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (p) => {
        if (p.stockQuantity === 0) return <span className="badge badge-red">0 (Out)</span>;
        if (p.stockQuantity <= p.minStockAlert) {
          return <span className="badge badge-amber">{p.stockQuantity} (Low)</span>;
        }
        return <span className="badge badge-green">{p.stockQuantity}</span>;
      },
    },
    {
      key: 'flags',
      label: 'Status',
      render: (p) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          <span className={`badge ${p.isActive ? 'badge-green' : 'badge-gray'}`}>
            {p.isActive ? 'Active' : 'Inactive'}
          </span>
          {p.isDemoData && !p.priceConfigured && <span className="badge badge-amber">Demo</span>}
          {p.isFeatured && <span className="badge badge-blue">Featured</span>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (p) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Link to={`/admin/products/edit/${p._id}`} className="icon-btn" title="Edit product">
            <Pencil size={15} />
          </Link>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--color-danger)' }}
            onClick={() => handleDelete(p)}
            disabled={deletingId === p._id}
            title="Delete product"
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Products"
      subtitle={`Manage catalog (${meta.total} total)`}
      actions={
        <Link to="/admin/products/add" className="btn btn-primary btn-sm">
          <Plus size={15} /> Add Product
        </Link>
      }
    >
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-filters">
            <div style={{ position: 'relative', width: 240 }}>
              <Search
                size={15}
                color="var(--color-text-muted)"
                style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34, padding: '8px 12px 8px 34px', fontSize: 13.5 }}
                placeholder="Search name, brand, SKU..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px', fontSize: 13.5 }}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto', padding: '8px 12px', fontSize: 13.5 }}
              value={stockStatus}
              onChange={(e) => {
                setStockStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Stock States</option>
              <option value="unconfigured">Pending Price Setup</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={products}
          loading={loading}
          emptyMessage="No products match your filter."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;
