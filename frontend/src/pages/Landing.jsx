import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { homeFor } from '../data/roleHome';
import logo from '../assets/logo.jpg';
import msun from '../assets/msun-logo.png';
import hero from '../assets/infirmary.jpg';
import '../landing.css';

const SERVICES = [
  { key: 's1', paths: ['M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z', 'M3 10h18M8 3v4M16 3v4'] },
  { key: 's2', paths: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 7v5l3 2'] },
  { key: 's3', paths: ['M6 3h9l4 4v14H6Z', 'M9 12h7M9 16h7'] },
];

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

export default function Landing() {
  const { t } = useLanguage();
  const location = useLocation();
  const [showHelp, setShowHelp] = useState(false);

  // The login page's "About" link comes here (/#services)
  useEffect(() => {
    if (location.hash === '#services') document.getElementById('services')?.scrollIntoView();
  }, [location.hash]);

  // Logout navigates to "/" with a "logged out" flag. Pass it on to the login page so its toast still shows.
  if (location.state?.loggedOut) {
    return <Navigate to="/login" replace state={location.state} />;
  }
  // Already signed in: skip the landing page
  const user = getUser();
  if (user?.role) return <Navigate to={homeFor(user.role)} replace />;

  function scrollToServices(e) {
    e.preventDefault();
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-brand">
          <img src={msun} alt="Mindanao State University at Naawan seal" className="landing-seal" />
          <span className="landing-brand-divider" aria-hidden="true" />
          <img src={logo} alt="" className="landing-logo" />
          <div>
            <div className="landing-brand-name">{t('login.brandName')}</div>
            <div className="landing-brand-sub">{t('landing.brandSub')}</div>
          </div>
        </div>

        <nav className="landing-nav">
          <a href="#services" className="landing-nav-link" onClick={scrollToServices}>{t('landing.about')}</a>
          <button type="button" className="landing-nav-btn" onClick={() => setShowHelp(true)} aria-label={t('common.help')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" />
              <path d="M12 17h.01" />
            </svg>
            <span className="landing-help-label">{t('common.help')}</span>
          </button>
          <Link to="/login" className="landing-nav-link">{t('login.submit')}</Link>
          <LanguageSwitcher />
        </nav>
      </header>

      <section className="landing-hero">
        <img src={hero} alt="" className="landing-hero-img" />
        <div className="landing-hero-copy">
          <div className="landing-eyebrow">{t('landing.office')}</div>
          <h1>{t('landing.title')}</h1>
          <p>{t('landing.text')}</p>
          <div className="landing-actions">
            <Link to="/login" className="landing-cta">
              {t('landing.cta')} <span aria-hidden="true">→</span>
            </Link>
            <a href="#services" className="landing-explore" onClick={scrollToServices}>
              {t('landing.explore')}
            </a>
          </div>
        </div>
        <div className="landing-caption">{t('landing.caption')}</div>
      </section>

      <section id="services" className="landing-services">
        <h2>{t('landing.servicesTitle')}</h2>
        <div className="landing-cards">
          {SERVICES.map((s) => (
            <article key={s.key} className="landing-card">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {s.paths.map((d) => <path key={d} d={d} />)}
              </svg>
              <h3>{t(`landing.${s.key}T`)}</h3>
              <p>{t(`landing.${s.key}B`)}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="landing-footer">{t('landing.footer')}</footer>

      {showHelp && (
        <Modal onClose={() => setShowHelp(false)}>
          <div className="modal-head">
            <h3>{t('common.help')}</h3>
            <button className="modal-close" onClick={() => setShowHelp(false)} aria-label={t('common.close')}>
              <Icon name="x" size={18} />
            </button>
          </div>
          <p className="modal-sub">{t('login.helpSub')}</p>
          <div className="help-row">
            <Icon name="calendar" size={16} />
            <div><strong>{t('login.helpAppointments')}</strong>{t('login.helpAppointmentsText')}</div>
          </div>
          <div className="help-row">
            <Icon name="file" size={16} />
            <div><strong>{t('login.helpDocs')}</strong>{t('login.helpDocsText')}</div>
          </div>
          <div className="help-row">
            <Icon name="user" size={16} />
            <div><strong>{t('login.helpAccount')}</strong>{t('login.helpAccountText')}</div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => setShowHelp(false)}>
            {t('login.gotIt')}
          </button>
        </Modal>
      )}
    </div>
  );
}