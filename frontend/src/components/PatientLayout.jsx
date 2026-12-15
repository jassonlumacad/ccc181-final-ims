
import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, Navigate, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Icon from './Icon';
import Modal from './Modal';
import '../patient-shell.css';
import '../patient-figma.css';

const LINKS = [
  { to: '/patient/dashboard', label: 'Home', short: 'Home', icon: 'home' },
  { to: '/patient/book', label: 'Book Appointment', short: 'Book', icon: 'calendarPlus' },
  { to: '/patient/history', label: 'My Appointments', short: 'Visits', icon: 'calendarCheck' },
  { to: '/patient/documents', label: 'Medical Records', short: 'Records', icon: 'folder' },
  { to: '/patient/profile', label: 'My Health Profile', short: 'Profile', icon: 'heartPulse' },
];

export default function PatientLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    if (!userMenuOpen) return;

    function onClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    }

    function onEsc(e) {
      if (e.key === 'Escape') setUserMenuOpen(false);
    }

    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEsc);

    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [userMenuOpen]);

  if (!user) return <Navigate to="/" replace />;

  const hasComma = user.name?.includes(',');

  const displayName =
    user.firstName ||
    (hasComma
      ? user.name.split(/,(.+)/)[1]?.trim().split(' ')[0]
      : user.name?.split(' ')[0]) ||
    'Patient';

  const fullName = hasComma
    ? `${user.name.split(/,(.+)/)[1]?.trim()} ${user.name.split(',')[0].trim()}`
    : user.name ||
      [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      displayName;

  const parts = fullName.split(' ').filter(Boolean);

  const initials =
    ((parts[0]?.[0] || '') +
      (parts.length > 1 ? parts[parts.length - 1][0] : '')
    ).toUpperCase() || 'P';

  const roleLabel =
    user.userType ||
    { student: 'Student', employee: 'Employee', outsider: 'Outsider' }[
      String(user.role).toLowerCase()
    ] ||
    '';

  const subtitle = ['Patient', roleLabel].filter(Boolean).join(' · ');
  const idNumber = user.idNumber || user.studentId || user.employeeId || '';

  function handleLogout() {
    localStorage.removeItem('user');
    navigate('/', { state: { loggedOut: true } });
  }

  return (
    <div className="ps-shell">

      {/* Top Header */}
      <header className="ps-header">

        {/* IMS Logo and Branding */}
        <Link
          to="/patient/dashboard"
          className="ps-brand"
          aria-label="Go to home"
        >
          <img src={logo} alt="" className="ps-logo" />
          <span className="ps-brand-name">IMS</span>
        </Link>

        {/* User Menu */}
        <div className="ps-user user-menu" ref={userMenuRef}>
          <button
            type="button"
            className="ps-user-btn"
            onClick={() => setUserMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
          >
            <span className="ps-user-avatar">{initials}</span>
            <span>{displayName}</span>
            <Icon name="chevronDown" size={14} />
          </button>

          {userMenuOpen && (
            <div className="user-dropdown" role="menu">
              <div className="user-dropdown-head">
                <strong>{fullName}</strong>
                {user.email && <small>{user.email}</small>}
              </div>

              <button
                type="button"
                role="menuitem"
                className="user-dropdown-item"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/patient/profile');
                }}
              >
                <Icon name="heartPulse" size={16} />
                My Health Profile
              </button>

              <button
                type="button"
                role="menuitem"
                className="user-dropdown-item"
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/patient/password');
                }}
              >
                <Icon name="lock" size={16} />
                Change Password
              </button>

              <div className="user-dropdown-divider" />

              <button
                type="button"
                role="menuitem"
                className="user-dropdown-item danger"
                onClick={() => {
                  setUserMenuOpen(false);
                  setShowLogout(true);
                }}
              >
                <Icon name="logout" size={16} />
                Log out
              </button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="ps-burger"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <Icon name="menu" size={24} />
        </button>

      </header>

      <div className="ps-body">

        {/* Sidebar */}
        <aside className="ps-sidebar">
          <div className="ps-profile">
            <span className="ps-profile-avatar">
              <Icon name="user" size={20} />
            </span>

            <div className="ps-profile-text">
              <strong>{fullName}</strong>
              <span>{subtitle}</span>
              {idNumber && <span>{idNumber}</span>}
            </div>
          </div>

          <nav className="ps-nav" aria-label="Main menu">
            <p className="ps-nav-label">MAIN MENU</p>

            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `ps-nav-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon name={l.icon} size={18} />
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ps-side-bottom">
            <NavLink
              to="/patient/password"
              className={({ isActive }) =>
                `ps-nav-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon name="lock" size={18} />
              Change Password
            </NavLink>

            <button
              type="button"
              className="ps-nav-item danger"
              onClick={() => setShowLogout(true)}
            >
              <Icon name="logout" size={18} />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="ps-main">
          <Outlet />
        </main>

      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="bottom-nav">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <Icon name={l.icon} />
            <span>{l.short}</span>
          </NavLink>
        ))}
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-head">
              <strong>IMS</strong>

              <button
                className="header-link"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                <Icon name="x" />
              </button>
            </div>

            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `drawer-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon name={l.icon} size={18} />
                {l.label}
              </NavLink>
            ))}

            <NavLink
              to="/patient/password"
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `drawer-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon name="lock" size={18} />
              Change Password
            </NavLink>

            <button
              className="drawer-item"
              onClick={() => {
                setMenuOpen(false);
                setShowLogout(true);
              }}
            >
              <Icon name="logout" size={18} />
              Logout
            </button>
          </aside>
        </div>
      )}

      {/* Logout Modal */}
      {showLogout && (
        <Modal onClose={() => setShowLogout(false)}>
          <div className="ps-logout">
            <div className="logout-icon">
              <Icon name="logout" size={26} />
            </div>

            <h3 className="logout-title">Log out?</h3>

            <p className="logout-text">
              Are you sure you want to log out of your account?
            </p>

            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setShowLogout(false)}
              >
                Cancel
              </button>

              <button
                className="btn btn-primary"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}
