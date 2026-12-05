import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, Navigate, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Icon from './Icon';
import Modal from './Modal';

export default function PatientLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false); // avatar dropdown
  const userMenuRef = useRef(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  // Close the avatar dropdown when clicking outside or pressing Esc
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

  // Gives each letter A-Z its own color (A = red, going around the color wheel to Z)
  function avatarColor(letter) {
    const index = letter.toUpperCase().charCodeAt(0) - 65; // A=0, B=1 ... Z=25
    if (index < 0 || index > 25) return '#6b7c74'; // gray if it's not A-Z
    const hue = Math.round((index / 26) * 360);
    return `hsl(${hue}, 60%, 38%)`;
  }

  // Not logged in? Go back to login
  if (!user) return <Navigate to="/" replace />;

  const displayName = user.firstName || user.name?.split(' ')[0] || 'Patient';
  // Registered accounts store the name as "Last, First M."; show it as "First M. Last"
  const fullName = user.name?.includes(',')
    ? `${user.name.split(/,(.+)/)[1].trim()} ${user.name.split(',')[0].trim()}`
    : user.name || [user.firstName, user.lastName].filter(Boolean).join(' ') || displayName;
  const avatarStyle = {
    background: avatarColor(displayName.charAt(0)),
    color: '#fff',
    border: '2px solid #fff',
  };

  function handleLogout() {
    localStorage.removeItem('user');
    navigate('/', { state: { loggedOut: true } });
  }

  const links = [
    { to: '/patient/dashboard', label: 'Home', icon: 'home' },
    { to: '/patient/book', label: 'Book Appointment', icon: 'calendar' },
    { to: '/patient/history', label: 'Appointment History', icon: 'clock' },
    { to: '/patient/documents', label: 'Medical Documents', icon: 'file' },
  ];

  return (
    <div className="patient-shell">
      <header className="app-header">
        {/* Logo + brand text: click to go back to the dashboard */}
        <Link to="/patient/dashboard" className="brand-link" aria-label="Go to dashboard">
          <img src={logo} alt="Logo" className="header-logo" />

          {/* Desktop only: brand text */}
          <div className="header-brand">
            <strong>Infirmary Patient</strong>
            <span>Appointment &amp; Medical Records</span>
          </div>
        </Link>

        {/* Desktop only: the logged-in user (click for the dropdown) */}
        <div className="header-user user-menu" ref={userMenuRef}>
          <button
            type="button"
            className="user-menu-btn"
            onClick={() => setUserMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            aria-label="Open account menu"
          >
            <span>{displayName}</span>
            <span className="header-avatar" style={avatarStyle}>
              {displayName.charAt(0).toUpperCase()}
            </span>
            <span className={`user-menu-chevron ${userMenuOpen ? 'open' : ''}`} aria-hidden="true">
              ▾
            </span>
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
                <Icon name="file" size={16} /> My Profile
              </button>

              <div className="user-dropdown-divider" />

              <button
                type="button"
                role="menuitem"
                className="user-dropdown-item danger"
                onClick={() => {
                  setUserMenuOpen(false);
                  setShowLogout(true); // same confirm modal as the sidebar
                }}
              >
                <Icon name="logout" size={16} /> Log out
              </button>
            </div>
          )}
        </div>

        {/* Phone and tablet only: burger button */}
        <button className="header-link menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Icon name="menu" size={24} />
        </button>
      </header>

      <div className="patient-body">
        {/* Desktop only: permanent left sidebar */}
        <aside className="sidebar">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `side-item ${isActive ? 'active' : ''}`}
            >
              <Icon name={l.icon} size={18} /> {l.label}
            </NavLink>
          ))}
          <button className="side-item side-logout" onClick={() => setShowLogout(true)}>
            <Icon name="logout" size={18} /> Logout
          </button>
        </aside>

        <main className="patient-main">
          <Outlet />
        </main>
      </div>

      <nav className="bottom-nav">
        {[
          { to: '/patient/dashboard', label: 'Home', icon: 'home' },
          { to: '/patient/book', label: 'Book', icon: 'calendar' },
          { to: '/patient/history', label: 'History', icon: 'clock' },
          { to: '/patient/documents', label: 'Documents', icon: 'file' },
        ].map((l) => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon name={l.icon} />
            <span>{l.label}</span>
          </NavLink>
        ))}
      </nav>

      {menuOpen && (
        <div className="drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <strong>IMS</strong>
              <button className="header-link" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <Icon name="x" />
              </button>
            </div>
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `drawer-item ${isActive ? 'active' : ''}`}
              >
                <Icon name={l.icon} size={18} /> {l.label}
              </NavLink>
            ))}
            <button className="drawer-item" onClick={() => { setMenuOpen(false); setShowLogout(true); }}>
              <Icon name="logout" size={18} /> Logout
            </button>
          </aside>
        </div>
      )}

      {showLogout && (
        <Modal onClose={() => setShowLogout(false)}>
          <div className="logout-icon">
            <Icon name="logout" size={28} />
          </div>
          <h3 className="logout-title">Log out?</h3>
          <p className="logout-text">Are you sure you want to log out of your account?</p>
          <div className="modal-actions">
            <button className="btn btn-outline" onClick={() => setShowLogout(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleLogout}>Log out</button>
          </div>
        </Modal>
      )}
    </div>
  );
}