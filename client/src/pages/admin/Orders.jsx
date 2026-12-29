import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import Pagination from '../../components/common/Pagination';
import { orderService } from '../../services/orderService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatPrice, formatDate } from '../../utils/formatPrice';
import { ORDER_STATUSES, STATUS_BADGE_MAP } from '../../utils/constants';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 350);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.getOrders({
        search: debouncedSearch || undefined,
        status: status || undefined,
        page,
        limit: 15,
      });
      setOrders(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const columns = [
    {
      key: 'orderId',
      label: 'Order ID',
      render: (o) => (
        <Link to={`/admin/orders/${o._id}`} style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
          {o.orderId}
        </Link>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (o) => (
        <div>
          <strong>{o.customerDetails?.name}</strong>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {o.customerDetails?.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items',
      render: (o) => `${o.items?.length || 0} item(s)`,
    },
    {
      key: 'payment',
      label: 'Payment',
      render: (o) => (
        <div>
          <div style={{ fontSize: 13 }}>{o.paymentMethod}</div>
          <span className="badge badge-gray" style={{ fontSize: 11 }}>{o.paymentStatus}</span>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (o) => <strong>{formatPrice(o.totalAmount)}</strong>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (o) => (
        <span className={`badge ${STATUS_BADGE_MAP[o.status] || 'badge-gray'}`}>{o.status}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Placed On',
      render: (o) => formatDate(o.createdAt, true),
    },
    {
      key: 'actions',
      label: 'Action',
      render: (o) => (
        <Link to={`/admin/orders/${o._id}`} className="btn btn-outline btn-sm">
          <Eye size={14} /> Manage
        </Link>
      ),
    },
  ];

  return (
    <AdminLayout title="Orders" subtitle={`Customer orders (${meta.total} total)`}>
      <div className="admin-card">
        <div className="admin-toolbar">
          <div className="admin-filters">
            <div style={{ position: 'relative', width: 250 }}>
              <Search
                size={15}
                color="var(--color-text-muted)"
                style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="form-control"
                style={{ padding: '8px 12px 8px 34px', fontSize: 13.5 }}
                placeholder="Order ID, name or phone..."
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
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={orders}
          loading={loading}
          emptyMessage="No orders found."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </div>
    </AdminLayout>
  );
};

export default AdminOrders;
