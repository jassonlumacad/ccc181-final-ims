import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Icon from './Icon';
import Modal from './Modal';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { nameOf } from '../data/dentalData';
import '../dentist.css';
import '../clerk.css';

/* One layout for every staff side (dentist, clerk, nurse, physician).
   role = "dentist" | "clerk" | "nurse" | "doctor", base = "/dentist" | "/clerk" | ..., profileKey = translation key for the sidebar name */
export default function StaffLayout({ role, base, profileKey }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const links = [
    { to: `${base}/dashboard`, key: 'dn.home', icon: 'home' },
    { to: `${base}/appointments`, key: 'dn.appointments', icon: 'calendarCheck' },
    { to: `${base}/patients`, key: 'dn.records', icon: 'folder' },
    ...(role === 'doctor' ? [{ to: `${base}/documents`, key: 'ph.docs', icon: 'file' }] : []),
  ];

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }
  const accountName = nameOf(user, t(profileKey));

  // Close the dropdown when clicking outside it or pressing Esc
  useEffect(() => {
    if (!menuOpen) return undefined;

    function onDown(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    }
    function onKey(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }

    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  function handleLogout() {
    localStorage.removeItem('user');
    navigate('/', { state: { loggedOut: true } });
  }

  const navClass = ({ isActive }) => `dn-nav-item ${isActive ? 'active' : ''}`;

  return (
    <div className="dn-shell">
      <header className="dn-header">
        <Link to={`${base}/dashboard`} className="dn-brand">
          <img src={logo} alt="" className="dn-logo" />
          <span>IMS</span>
        </Link>

        <div className="dn-header-right">
          <LanguageSwitcher />

          {/* Role pill with dropdown */}
          <div className="dn-menu" ref={menuRef}>
            <button
              type="button"
              className={`dn-role ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="dn-role-dot"><Icon name="user" size={14} /></span>
              {role === 'doctor' ? t('ph.rolePill') : t(`role.${role}`)}
              <span className={`dn-role-chev ${menuOpen ? 'up' : ''}`}>
                <Icon name="chevronDown" size={14} />
              </span>
            </button>

            {menuOpen && (
              <div className="dn-dropdown" role="menu">
                <div className="dn-dropdown-head">
                  <strong>{accountName}</strong>
                  {user?.email && <small>{user.email}</small>}
                </div>

                <button
                  type="button"
                  role="menuitem"
                  className="dn-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate(`${base}/password`);
                  }}
                >
                  <Icon name="lock" size={16} />
                  {t('nav.changePassword')}
                </button>

                <div className="dn-dropdown-divider" />

                <button
                  type="button"
                  role="menuitem"
                  className="dn-dropdown-item danger"
                  onClick={() => {
                    setMenuOpen(false);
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
      </header>

      <div className="dn-body">
        <aside className="dn-side">
          <div className="dn-profile">
            <span className="dn-profile-avatar"><Icon name="user" size={18} /></span>
            <div>
              <strong>{t(profileKey)}</strong>
              <small>{t('dn.org')}</small>
            </div>
          </div>

          <nav className="dn-nav" aria-label={t('nav.mainMenu')}>
            <p className="dn-nav-label">{t('nav.mainMenu')}</p>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navClass}>
                <Icon name={l.icon} size={16} />
                {t(l.key)}
              </NavLink>
            ))}
          </nav>

          <div className="dn-side-bottom">
            <NavLink to={`${base}/password`} className={navClass}>
              <Icon name="lock" size={16} />
              {t('nav.changePassword')}
            </NavLink>
            <button type="button" className="dn-nav-item danger" onClick={() => setShowLogout(true)}>
              <Icon name="logout" size={16} />
              {t('nav.logout')}
            </button>
          </div>
        </aside>

        <main className="dn-main">
          <Outlet />
        </main>
      </div>

      {showLogout && (
        <Modal onClose={() => setShowLogout(false)}>
          <div className="ps-logout">
            <div className="logout-icon"><Icon name="logout" size={26} /></div>
            <h3 className="logout-title">{t('logout.title')}</h3>
            <p className="logout-text">{t('logout.text')}</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setShowLogout(false)}>{t('common.cancel')}</button>
              <button className="btn btn-primary" onClick={handleLogout}>{t('nav.logoutMenu')}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}