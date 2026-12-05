import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Icon from './Icon';
import Modal from './Modal';
import '../admin-dashboard.css';
import '../admin-common.css';

const links = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/appointments', label: 'Appointments' },
  { to: '/admin/patients', label: 'Patient Records' },
  { to: '/admin/medicines', label: 'Medicine Inventory' },
  { to: '/admin/documents', label: 'Document Issuance' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    // ignore broken data
  }
  const name = user?.name || user?.firstName || 'Admin';
  const initials =
    name
      .replace(',', ' ')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'A';

  function handleLogout() {
    localStorage.removeItem('user');
    navigate('/admin/login', { replace: true });
  }

  const itemClass = ({ isActive }) => `admin-side-item ${isActive ? 'active' : ''}`;

  return (
    <div className="admin-app">
      <header className="app-header">
        <Link to="/admin/dashboard" className="admin-brand" aria-label="Go to dashboard">
          <img src={logo} alt="Logo" className="header-logo" />
          <div className="admin-brand-text">
            <strong>Infirmary Admin</strong>
            <span>Appointment &amp; Medical Records</span>
          </div>
        </Link>
        <div className="admin-user">
          <span className="admin-user-name">{name}</span>
          <span className="admin-avatar">{initials}</span>
        </div>
      </header>

      <div className="admin-body">
        <aside className="admin-sidebar">
          <div className="admin-menu-label">MENU</div>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={itemClass}>
              {l.label}
            </NavLink>
          ))}

          <div className="admin-side-bottom">
            <NavLink to="/admin/password" className={itemClass}>
              Change Password
            </NavLink>
            <button className="admin-side-item" onClick={() => setShowLogout(true)}>
              Logout
            </button>
          </div>
        </aside>

        <main className="admin-main">
          <Outlet />
        </main>
      </div>

      {showLogout && (
        <Modal onClose={() => setShowLogout(false)}>
          <div className="logout-icon">
            <Icon name="logout" size={28} />
          </div>
          <h3 className="logout-title">Log out?</h3>
          <p className="logout-text">Are you sure you want to log out?</p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setShowLogout(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleLogout}>Log out</button>
          </div>
        </Modal>
      )}
    </div>
  );
}