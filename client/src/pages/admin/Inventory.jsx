import { useState, useEffect, useCallback } from 'react';
import { Boxes, AlertTriangle, PackageX, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import StatsCard from '../../components/admin/StatsCard';
import DataTable from '../../components/admin/DataTable';
import { inventoryService } from '../../services/inventoryService';
import { formatDate } from '../../utils/formatPrice';

const AdminInventory = () => {
  const [filter, setFilter] = useState('all');
  const [data, setData] = useState({ summary: {}, products: [], logs: [] });
  const [loading, setLoading] = useState(true);
  const [editingStock, setEditingStock] = useState({});
  const [savingId, setSavingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await inventoryService.getOverview(filter);
      setData(res.data || { summary: {}, products: [], logs: [] });
    } catch (err) {
      toast.error(err.message || 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveStock = async (product) => {
    const val = editingStock[product._id];
    if (val === undefined || val === '') return;
    const parsed = Number(val);
    if (Number.isNaN(parsed) || parsed < 0 || !Number.isInteger(parsed)) {
      toast.error('Enter a valid non-negative whole number.');
      return;
    }

    setSavingId(product._id);
    try {
      await inventoryService.adjustStock(product._id, {
        newStock: parsed,
        changeType: parsed > product.stockQuantity ? 'restock' : 'adjustment',
        reason: 'Updated from Inventory Console',
      });
      toast.success(`Stock updated for ${product.name}`);
      setEditingStock((prev) => {
        const next = { ...prev };
        delete next[product._id];
        return next;
      });
      load();
    } catch (err) {
      toast.error(err.message || 'Could not update stock.');
    } finally {
      setSavingId(null);
    }
  };

  const productColumns = [
    {
      key: 'name',
      label: 'Product',
      render: (p) => (
        <div>
          <strong>{p.name}</strong>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {p.sku} • {p.category?.name || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'stockQuantity',
      label: 'Current Stock',
      render: (p) => {
        if (p.stockQuantity === 0) return <span className="badge badge-red">Out of Stock (0)</span>;
        if (p.stockQuantity <= p.minStockAlert) {
          return <span className="badge badge-amber">Low ({p.stockQuantity})</span>;
        }
        return <span className="badge badge-green">{p.stockQuantity}</span>;
      },
    },
    {
      key: 'minStockAlert',
      label: 'Alert Level',
    },
    {
      key: 'update',
      label: 'Quick Adjust',
      render: (p) => (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="number"
            min="0"
            step="1"
            className="form-control"
            style={{ width: 90, padding: '6px 9px', fontSize: 13 }}
            placeholder={String(p.stockQuantity)}
            value={editingStock[p._id] ?? ''}
            onChange={(e) =>
              setEditingStock((prev) => ({ ...prev, [p._id]: e.target.value }))
            }
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={savingId === p._id || editingStock[p._id] === undefined || editingStock[p._id] === ''}
            onClick={() => handleSaveStock(p)}
          >
            <Check size={14} /> Update
          </button>
        </div>
      ),
    },
  ];

  const logColumns = [
    { key: 'productName', label: 'Product' },
    {
      key: 'changeType',
      label: 'Type',
      render: (l) => <span className="badge badge-gray">{l.changeType}</span>,
    },
    {
      key: 'quantityChange',
      label: 'Delta',
      render: (l) => (
        <strong style={{ color: l.quantityChange >= 0 ? 'var(--color-primary)' : 'var(--color-danger)' }}>
          {l.quantityChange >= 0 ? `+${l.quantityChange}` : l.quantityChange}
        </strong>
      ),
    },
    {
      key: 'stock',
      label: 'Before → After',
      render: (l) => `${l.previousStock} → ${l.newStock}`,
    },
    { key: 'reason', label: 'Reason' },
    {
      key: 'createdAt',
      label: 'Time',
      render: (l) => formatDate(l.createdAt, true),
    },
  ];

  return (
    <AdminLayout title="Inventory" subtitle="Stock alerts, adjustments & audit log">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <StatsCard
          label="Total SKUs"
          value={data.summary?.totalSkus ?? 0}
          subtext={`${data.summary?.totalUnits ?? 0} total units`}
          icon={Boxes}
        />
        <StatsCard
          label="Low Stock"
          value={data.summary?.lowStock ?? 0}
          subtext="Below alert threshold"
          icon={AlertTriangle}
          iconBg="#fef3c7"
          iconColor="#b45309"
        />
        <StatsCard
          label="Out of Stock"
          value={data.summary?.outOfStock ?? 0}
          subtext="Needs restocking"
          icon={PackageX}
          iconBg="#fee2e2"
          iconColor="#dc2626"
        />
      </div>

      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="admin-toolbar">
          <h2 className="admin-card-title">Stock Levels</h2>
          <div style={{ display: 'flex', gap: 8 }}>
            {['all', 'low', 'out'].map((f) => (
              <button
                key={f}
                type="button"
                className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All Products' : f === 'low' ? 'Low Stock' : 'Out of Stock'}
              </button>
            ))}
          </div>
        </div>
        <DataTable columns={productColumns} data={data.products || []} loading={loading} />
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h2 className="admin-card-title">Inventory History Log</h2>
        </div>
        <DataTable
          columns={logColumns}
          data={data.logs || []}
          emptyMessage="No stock movement logs yet."
        />
      </div>
    </AdminLayout>
  );
};

export default AdminInventory;
