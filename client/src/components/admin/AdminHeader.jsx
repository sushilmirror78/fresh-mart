import { Menu, UserCircle2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const AdminHeader = ({ title, subtitle, onMenuClick, actions }) => {
  const { admin } = useAuth();

  return (
    <header className="admin-header no-print">
      <div className="admin-header-left">
        <button
          type="button"
          className="icon-btn admin-sidebar-toggle"
          onClick={onMenuClick}
          aria-label="Toggle admin menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="admin-header-title">{title}</h1>
          {subtitle && (
            <p style={{ fontSize: 12.5, color: 'var(--color-text-muted)' }}>{subtitle}</p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {actions}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 12px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-surface-alt)',
            border: '1px solid var(--color-border)',
            fontSize: 13,
          }}
        >
          <UserCircle2 size={18} color="var(--color-primary)" />
          <span style={{ fontWeight: 600 }}>{admin?.name || 'Admin'}</span>
        </div>
      </div>
    </header>
  );
};

export default AdminHeader;
