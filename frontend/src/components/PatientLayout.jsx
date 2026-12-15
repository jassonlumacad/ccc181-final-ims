import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, Navigate, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Icon from './Icon';
import Modal from './Modal';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import '../patient-shell.css';
import '../patient-figma.css';

/* labelKey / shortKey point to entries in i18n/translations.js */
const LINKS = [
  { to: '/patient/dashboard', labelKey: 'nav.home', shortKey: 'nav.homeShort', icon: 'home' },
  { to: '/patient/book', labelKey: 'nav.book', shortKey: 'nav.bookShort', icon: 'calendarPlus' },
  { to: '/patient/history', labelKey: 'nav.history', shortKey: 'nav.historyShort', icon: 'calendarCheck' },
  { to: '/patient/documents', labelKey: 'nav.records', shortKey: 'nav.recordsShort', icon: 'folder' },
  { to: '/patient/profile', labelKey: 'nav.profile', shortKey: 'nav.profileShort', icon: 'heartPulse' },
];

export default function PatientLayout() {
  const { t } = useLanguage();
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
    t('nav.patient');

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

  // Translate the role when we have a translation for it, otherwise show it as stored
  const rawRole = String(user.userType || user.role || '').toLowerCase();
  const roleKey = `role.${rawRole}`;
  const translatedRole = t(roleKey);
  const roleLabel = translatedRole !== roleKey ? translatedRole : user.userType || '';

  const subtitle = [t('nav.patient'), roleLabel].filter(Boolean).join(' · ');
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
          aria-label={t('nav.goHome')}
        >
          <img src={logo} alt="" className="ps-logo" />
          <span className="ps-brand-name">IMS</span>
        </Link>

        {/* Right side: language selector + user menu */}
        <div className="ps-header-right">
          <LanguageSwitcher />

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
                  {t('nav.profile')}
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
                  {t('nav.changePassword')}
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
                  {t('nav.logoutMenu')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="ps-burger"
          onClick={() => setMenuOpen(true)}
          aria-label={t('nav.openMenu')}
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

          <nav className="ps-nav" aria-label={t('nav.mainMenu')}>
            <p className="ps-nav-label">{t('nav.mainMenu')}</p>

            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `ps-nav-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon name={l.icon} size={18} />
                {t(l.labelKey)}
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
              {t('nav.changePassword')}
            </NavLink>

            <button
              type="button"
              className="ps-nav-item danger"
              onClick={() => setShowLogout(true)}
            >
              <Icon name="logout" size={18} />
              {t('nav.logout')}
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
            <span>{t(l.shortKey)}</span>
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
                aria-label={t('nav.closeMenu')}
              >
                <Icon name="x" />
              </button>
            </div>

            {/* Language selector for phones */}
            <div className="drawer-lang">
              <LanguageSwitcher />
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
                {t(l.labelKey)}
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
              {t('nav.changePassword')}
            </NavLink>

            <button
              className="drawer-item"
              onClick={() => {
                setMenuOpen(false);
                setShowLogout(true);
              }}
            >
              <Icon name="logout" size={18} />
              {t('nav.logout')}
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

            <h3 className="logout-title">{t('logout.title')}</h3>

            <p className="logout-text">
              {t('logout.text')}
            </p>

            <div className="modal-actions">
              <button
                className="btn btn-outline"
                onClick={() => setShowLogout(false)}
              >
                {t('common.cancel')}
              </button>

              <button
                className="btn btn-primary"
                onClick={handleLogout}
              >
                {t('nav.logoutMenu')}
              </button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}