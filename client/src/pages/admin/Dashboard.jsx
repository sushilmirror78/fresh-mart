import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingCart,
  Package,
  Users,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import AdminLayout from '../../components/admin/AdminLayout';
import StatsCard from '../../components/admin/StatsCard';
import DataTable from '../../components/admin/DataTable';
import Loader from '../../components/common/Loader';
import { dashboardService } from '../../services/dashboardService';
import { formatPrice, formatDate } from '../../utils/formatPrice';
import { STATUS_BADGE_MAP } from '../../utils/constants';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [sales, setSales] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [days, setDays] = useState(14);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const [statsRes, salesRes, ordersRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getSales(days),
          dashboardService.getRecentOrders(),
        ]);
        if (!active) return;
        setStats(statsRes.data);
        setSales(salesRes.data || []);
        setRecentOrders(ordersRes.data || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard analytics.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, [days]);

  const recentColumns = [
    {
      key: 'orderId',
      label: 'Order ID',
      render: (r) => (
        <Link to={`/admin/orders/${r._id}`} style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
          {r.orderId}
        </Link>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.customerDetails?.name}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
            {r.customerDetails?.phone}
          </div>
        </div>
      ),
    },
    {
      key: 'totalAmount',
      label: 'Total',
      render: (r) => <strong>{formatPrice(r.totalAmount)}</strong>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <span className={`badge ${STATUS_BADGE_MAP[r.status] || 'badge-gray'}`}>{r.status}</span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (r) => formatDate(r.createdAt, true),
    },
  ];

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Real-time overview of Savariya Kirana Store — Fresh Mart"
      actions={
        <Link to="/admin/products/add" className="btn btn-primary btn-sm">
          <Plus size={15} /> Add Product
        </Link>
      }
    >
      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 18 }}>
          {error}
        </div>
      )}

      {loading && !stats ? (
        <Loader text="Loading store statistics..." />
      ) : (
        <>
          <div className="stats-grid">
            <StatsCard
              label="Total Revenue"
              value={formatPrice(stats?.totalRevenue || 0)}
              subtext="Excluding cancelled orders"
              icon={IndianRupee}
              iconBg="#dcfce7"
              iconColor="#15803d"
            />
            <StatsCard
              label="Total Orders"
              value={stats?.totalOrders ?? 0}
              subtext={`${stats?.completedOrders ?? 0} delivered`}
              icon={ShoppingCart}
              iconBg="#e0f2fe"
              iconColor="#0369a1"
            />
            <StatsCard
              label="Total Products"
              value={stats?.totalProducts ?? 0}
              subtext={`${stats?.outOfStockProducts ?? 0} out of stock`}
              icon={Package}
              iconBg="#fef3c7"
              iconColor="#b45309"
            />
            <StatsCard
              label="Total Customers"
              value={stats?.totalCustomers ?? 0}
              subtext="Unique buyers"
              icon={Users}
              iconBg="#ede9fe"
              iconColor="#6d28d9"
            />
            <StatsCard
              label="Pending Orders"
              value={stats?.pendingOrders ?? 0}
              subtext="Awaiting confirmation"
              icon={Clock}
              iconBg="#fef3c7"
              iconColor="#d97706"
            />
            <StatsCard
              label="Completed Orders"
              value={stats?.completedOrders ?? 0}
              subtext="Successfully delivered"
              icon={CheckCircle2}
              iconBg="#dcfce7"
              iconColor="#198754"
            />
            <StatsCard
              label="Low Stock Alerts"
              value={stats?.lowStockCount ?? 0}
              subtext="At or below min threshold"
              icon={AlertTriangle}
              iconBg="#fee2e2"
              iconColor="#dc2626"
            />
            <StatsCard
              label="Out of Stock"
              value={stats?.outOfStockProducts ?? 0}
              subtext="Zero quantity items"
              icon={Package}
              iconBg="#fee2e2"
              iconColor="#991b1b"
            />
          </div>

          <div className="charts-grid">
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Sales Analytics</h2>
                <select
                  className="form-control"
                  style={{ width: 'auto', padding: '6px 12px', fontSize: 13 }}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                >
                  <option value={7}>Last 7 days</option>
                  <option value={14}>Last 14 days</option>
                  <option value={30}>Last 30 days</option>
                </select>
              </div>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <AreaChart data={sales} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#198754" stopOpacity={0.32} />
                        <stop offset="95%" stopColor="#198754" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e4" />
                    <XAxis dataKey="label" tick={{ fontSize: 11.5 }} />
                    <YAxis tick={{ fontSize: 11.5 }} />
                    <Tooltip formatter={(value) => [formatPrice(value), 'Revenue']} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#198754"
                      strokeWidth={2.5}
                      fill="url(#revGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Order Status Breakdown</h2>
              </div>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={stats?.orderStatusChart || []}
                    margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8e4" />
                    <XAxis dataKey="status" tick={{ fontSize: 10.5 }} interval={0} angle={-18} textAnchor="end" height={54} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11.5 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="charts-grid" style={{ gridTemplateColumns: '1.65fr 1fr' }}>
            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Recent Orders</h2>
                <Link to="/admin/orders" className="btn btn-outline btn-sm">
                  View All
                </Link>
              </div>
              <DataTable
                columns={recentColumns}
                data={recentOrders}
                emptyMessage="No orders placed yet. Orders from checkout will appear here."
              />
            </div>

            <div className="admin-card">
              <div className="admin-card-header">
                <h2 className="admin-card-title">Low Stock Products</h2>
                <Link to="/admin/inventory" className="btn btn-ghost btn-sm">
                  Manage
                </Link>
              </div>
              {stats?.lowStockProducts?.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {stats.lowStockProducts.map((p) => (
                    <div
                      key={p._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-sm)',
                        background: '#fffbeb',
                        border: '1px solid #fde68a',
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: 13.5, display: 'block' }}>{p.name}</strong>
                        <span style={{ fontSize: 11.5, color: 'var(--color-text-muted)' }}>
                          SKU: {p.sku}
                        </span>
                      </div>
                      <span className="badge badge-red">{p.stockQuantity} left</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 13.5, color: 'var(--color-text-muted)', padding: '20px 0' }}>
                  No low-stock alerts right now.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default Dashboard;
