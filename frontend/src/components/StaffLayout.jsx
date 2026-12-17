import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate, useMatch } from 'react-router-dom';
import logo from '../assets/logo.jpg';
import Icon from './Icon';
import Modal from './Modal';
import LanguageSwitcher from './LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { nameOf } from '../data/dentalData';
import '../dentist.css';
import '../clerk.css';
import '../nurse.css';
import '../nurse-mobile.css';
import {
  getNewAppointmentKeys,
  markAppointmentSeen,
  getAllAppointments,
  getConsultation,
} from '../data/appointmentStore';

// Roles that get a badge for every new booking (dentist only sees dental ones, handled in the store)
const BOOKING_ROLES = ['nurse', 'clerk', 'dentist'];

/* One layout for every staff side (dentist, clerk, nurse, physician).
   role = "dentist" | "clerk" | "nurse" | "doctor", base = "/dentist" | "/clerk" | ..., profileKey = translation key for the sidebar name */
export default function StaffLayout({ role, base, profileKey }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false); // hamburger menu (phone)
  const menuRef = useRef(null);
  const [, setTick] = useState(0); // bump to redraw the badge

  // Opening an appointment's details marks it as seen (nurse, clerk, dentist)
  const opened = useMatch(`${base}/appointments/:email/:id/*`);
  const openedEmail = opened?.params.email;
  const openedId = opened?.params.id;

  useEffect(() => {
    if (!BOOKING_ROLES.includes(role) || !openedId) return;
    markAppointmentSeen(openedEmail, openedId, role);
    setTick((n) => n + 1);
  }, [role, openedEmail, openedId]);

  // Redraw when a booking is made in another tab of this browser
  useEffect(() => {
    const refresh = () => setTick((n) => n + 1);
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  // Badge number on "Appointments":
  // - nurse / clerk / dentist: new bookings they haven't opened yet
  // - physician: consultations the nurse saved that the physician hasn't finalized yet
  let newCount = 0;
  if (BOOKING_ROLES.includes(role)) {
    newCount = getNewAppointmentKeys(role).size;
  } else if (role === 'doctor') {
    newCount = getAllAppointments().filter((a) => {
      const c = getConsultation(a.email, a.id);
      return c && !c.finalized;
    }).length;
  }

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

  // One letter in the header circle (P = physician)
  const roleLetter = { nurse: 'N', dentist: 'D', clerk: 'C', doctor: 'P' }[role];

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
  const drawerClass = ({ isActive }) => `dn-drawer-item ${isActive ? 'active' : ''}`;

  return (
    <div className="dn-shell is-patient-look">
      <header className="dn-header">
        <Link to={`${base}/dashboard`} className="dn-brand">
          <img src={logo} alt="" className="dn-logo" />
          <span>IMS</span>
        </Link>

        <div className="dn-header-right">
          <span className="dn-lang-header"><LanguageSwitcher /></span>

          {/* Role pill with dropdown */}
          <div className="dn-menu" ref={menuRef}>
            <button
              type="button"
              className={`dn-role ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((o) => !o)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <span className="dn-role-dot has-letter">{roleLetter}</span>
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

        {/* Hamburger (phone only) */}
        <button
          type="button"
          className="dn-burger"
          aria-label={t('nav.mainMenu')}
          onClick={() => setDrawerOpen(true)}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </header>

      {drawerOpen && (
        <div className="dn-drawer-backdrop" onClick={() => setDrawerOpen(false)}>
          <aside className="dn-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="dn-drawer-head">
              <strong>IMS</strong>
              <button type="button" className="dn-drawer-close" aria-label="Close" onClick={() => setDrawerOpen(false)}><Icon name="x" /></button>
            </div>

            <div className="dn-drawer-lang"><LanguageSwitcher /></div>

            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={drawerClass} onClick={() => setDrawerOpen(false)}>
                <Icon name={l.icon} size={18} />
                {t(l.key)}
              </NavLink>
            ))}

            <NavLink to={`${base}/password`} className={drawerClass} onClick={() => setDrawerOpen(false)}>
              <Icon name="lock" size={18} />
              {t('nav.changePassword')}
            </NavLink>
            <button
              type="button"
              className="dn-drawer-item danger"
              onClick={() => {
                setDrawerOpen(false);
                setShowLogout(true);
              }}
            >
              <Icon name="logout" size={18} />
              {t('nav.logout')}
            </button>

          </aside>
        </div>
      )}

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
                {l.key === 'dn.appointments' && newCount > 0 && (
                  <span className="nu-badge">{newCount > 99 ? '99+' : newCount}</span>
                )}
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
          <div className="ps-logout staff-logout">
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