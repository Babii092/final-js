import { NavLink, Outlet } from 'react-router-dom';

const linkStyle = ({ isActive }) => ({
  padding: '10px 12px',
  borderRadius: 14,
  border: '1px solid var(--line)',
  background: isActive ? 'rgba(106,228,255,.14)' : 'rgba(255,255,255,.04)',
  color: isActive ? 'var(--text)' : 'var(--muted)',
});

const AdminLayout = () => {
  return (
    <div className="container">
      <div className="card cardPad" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 900 }}>Адмін-панель</div>
            <div className="hint">CRUD категорій, товарів і керування замовленнями</div>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <NavLink to="/admin/categories" style={linkStyle}>Категорії</NavLink>
            <NavLink to="/admin/products" style={linkStyle}>Товари</NavLink>
            <NavLink to="/admin/orders" style={linkStyle}>Замовлення</NavLink>
          </div>
        </div>
      </div>

      <Outlet />
    </div>
  );
};

export default AdminLayout;
