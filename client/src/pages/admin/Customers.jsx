import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, History, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable from '../../components/admin/DataTable';
import Pagination from '../../components/common/Pagination';
import { customerService } from '../../services/customerService';
import { useDebounce } from '../../hooks/useDebounce';
import { formatPrice, formatDate } from '../../utils/formatPrice';
import { STATUS_BADGE_MAP } from '../../utils/constants';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedHistory, setSelectedHistory] = useState(null);

  const debouncedSearch = useDebounce(search, 350);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerService.getCustomers({
        search: debouncedSearch || undefined,
        page,
        limit: 15,
      });
      setCustomers(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const viewHistory = async (customer) => {
    try {
      const res = await customerService.getCustomerById(customer._id);
      setSelectedHistory(res.data);
    } catch (err) {
      toast.error(err.message || 'Could not load order history.');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (c) => (
        <div>
          <strong>{c.name}</strong>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            Last order: {formatDate(c.lastOrderAt)}
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
    },
    {
      key: 'address',
      label: 'Address',
      render: (c) =>
        c.address
          ? `${c.address.houseNumber || ''}, ${c.address.street || ''}, ${c.address.city || ''} (${c.address.pinCode || ''})`
          : '—',
    },
    {
      key: 'totalOrders',
      label: 'Orders',
      render: (c) => <span className="badge badge-blue">{c.totalOrders}</span>,
    },
    {
      key: 'totalPurchase',
      label: 'Total Purchase',
      render: (c) => <strong>{formatPrice(c.totalPurchase)}</strong>,
    },
    {
      key: 'actions',
      label: 'History',
      render: (c) => (
        <button type="button" onClick={() => viewHistory(c)} className="btn btn-outline btn-sm">
          <History size={14} /> Orders
        </button>
      ),
    },
  ];

  return (
    <AdminLayout title="Customers" subtitle={`Registered buyers (${meta.total} total)`}>
      <div className="admin-card">
        <div className="admin-toolbar">
          <div style={{ position: 'relative', width: 260 }}>
            <Search
              size={15}
              color="var(--color-text-muted)"
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="form-control"
              style={{ padding: '8px 12px 8px 34px', fontSize: 13.5 }}
              placeholder="Search name, phone or city..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={customers}
          loading={loading}
          emptyMessage="No customer records yet. Customers are created automatically on checkout."
        />

        <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
      </div>

      {selectedHistory && (
        <div className="modal-overlay" onClick={() => setSelectedHistory(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="icon-btn modal-close"
              onClick={() => setSelectedHistory(null)}
            >
              <X size={20} />
            </button>
            <h2 style={{ fontSize: 20, marginBottom: 4 }}>{selectedHistory.customer?.name}</h2>
            <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', marginBottom: 18 }}>
              Phone: {selectedHistory.customer?.phone} • Total Spent:{' '}
              <strong>{formatPrice(selectedHistory.customer?.totalPurchase)}</strong>
            </p>

            {selectedHistory.orders?.length ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedHistory.orders.map((o) => (
                      <tr key={o._id}>
                        <td>
                          <Link
                            to={`/admin/orders/${o._id}`}
                            style={{ color: 'var(--color-primary)', fontWeight: 700 }}
                          >
                            {o.orderId}
                          </Link>
                        </td>
                        <td>{formatDate(o.createdAt, true)}</td>
                        <td><strong>{formatPrice(o.totalAmount)}</strong></td>
                        <td>
                          <span className={`badge ${STATUS_BADGE_MAP[o.status] || 'badge-gray'}`}>
                            {o.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No orders found.</p>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCustomers;
