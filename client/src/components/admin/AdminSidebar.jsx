import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusSquare,
  FolderTree,
  ShoppingCart,
  Users,
  Boxes,
  TicketPercent,
  Settings,
  LogOut,
  ExternalLink,
  ShoppingBag,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: Package, end: true },
  { to: '/admin/products/add', label: 'Add Product', icon: PlusSquare },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const AdminSidebar = ({ open, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Signed out safely');
      navigate('/admin/login');
    } catch {
      toast.error('Logout failed');
    }
  };

  return (
    <>
      <div className={`admin-backdrop ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`admin-sidebar no-print ${open ? 'open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div className="brand-logo-mark" style={{ width: 38, height: 38 }}>
            <ShoppingBag size={19} />
          </div>
          <div style={{ flex: 1 }}>
            <strong>Fresh Mart</strong>
            <span>Admin Console</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="admin-sidebar-toggle"
            style={{ color: '#cbd9d1' }}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="admin-nav">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <Link to="/" target="_blank" className="admin-nav-link">
            <ExternalLink size={17} />
            <span>View Storefront</span>
          </Link>
          <button type="button" onClick={handleLogout} className="admin-nav-link" style={{ width: '100%', textAlign: 'left', color: '#fca5a5' }}>
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
