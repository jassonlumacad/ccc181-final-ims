import { useNavigate, Link } from 'react-router-dom';
import { getAppointments, toTime } from '../data/appointmentStore';
import { useLanguage } from '../i18n/LanguageContext';

function StatusBadge({ status }) {
  const { t } = useLanguage();
  const key = `status.${String(status).toLowerCase()}`;
  const label = t(key);
  // The CSS class still uses the original English status, so styling is unchanged
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      {label !== key ? label : status}
    </span>
  );
}

function formatYear(y, t) {
  if (y === undefined || y === null || y === '') return '';
  const s = String(y).trim();
  if (!/^\d+$/.test(s)) return s;
  const n = Number(s);
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return t('dash.year', { n, suffix });
}

export default function PatientDashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null') || {};
  const firstName = user?.firstName || user?.name?.split(' ')[0] || t('nav.patient');

  const lastName = user?.lastName || user?.name?.split(' ').slice(1).pop() || '';
  const initials = ((firstName?.[0] || '') + (lastName?.[0] || '')).toUpperCase() || 'P';

  const course = user?.course || user?.program;
  const year = formatYear(user?.yearLevel || user?.year, t);
  const courseYear = [course, year].filter(Boolean).join(' · ');

  const all = getAppointments();
  const next = all
    .filter((a) => a.status === 'Confirmed' || a.status === 'Pending')
    .sort((a, b) => toTime(a) - toTime(b))[0];
  const recent = all
    .filter((a) => a !== next)
    .sort((a, b) => toTime(b) - toTime(a))
    .slice(0, 3);

  let month = '', day = '';
  if (next) {
    const parts = next.date.replace(',', '').split(' ');
    month = parts[0]?.toUpperCase() || '';
    day = parts[1] || '';
  }

  return (
    <div className="page page-wide">
      {/* Welcome Hero */}
      <div className="hero">
        <Link to="/patient/profile" className="hero-avatar hero-avatar-link" aria-label={t('dash.openProfile')}>
          {initials}
        </Link>
        <div className="hero-text">
          <h2 className="welcome">{t('dash.welcome', { name: firstName })}</h2>
          {courseYear && <p className="hero-meta">{courseYear}</p>}
          <p className="hero-sub">{t('dash.sub')}</p>
        </div>
        <button className="btn btn-primary hero-btn" onClick={() => navigate('/patient/book')}>
          {t('dash.book')}
        </button>
      </div>

      <div className="dash-grid">
        {/* Next Appointment */}
        <div className={`card next-card ${next?.status === 'Pending' ? 'is-pending' : ''}`}>
          <div className="card-row">
            <strong>{t('dash.next')}</strong>
            {next && <StatusBadge status={next.status} />}
          </div>

          {next ? (
            <>
              <div className="next-body">
                <div className="date-box">
                  <span>{month}</span>
                  <strong>{day}</strong>
                </div>
                <div>
                  <div className="muted-small">{t('dash.purpose')}</div>
                  <div className="bold">{next.purpose}</div>
                  <div className="muted-small">{next.time}</div>
                  <div className="muted-small">{t('dash.ref', { ref: next.ref })}</div>
                </div>
              </div>
              <div className="btn-pair">
                <button className="btn btn-outline" onClick={() => navigate('/patient/history')}>
                  {t('dash.view')}
                </button>
                <button className="btn btn-outline" onClick={() => navigate('/patient/history')}>
                  {t('dash.cancel')}
                </button>
              </div>
            </>
          ) : (
            <div className="empty">
              <div className="empty-icon">📅</div>
              <p className="muted-small">{t('dash.noUpcoming')}</p>
              <button className="btn btn-outline" onClick={() => navigate('/patient/book')}>
                {t('dash.bookAnAppointment')}
              </button>
            </div>
          )}
        </div>

        {/* Recent Appointments */}
        <div className="card">
          <div className="card-row">
            <strong>{t('dash.recent')}</strong>
            <Link to="/patient/history" className="link">
              {t('dash.viewAll')}
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="muted-small">{t('dash.noRecent')}</p>
          ) : (
            <table className="recent-table">
              <thead>
                <tr>
                  <th>{t('dash.colPurpose')}</th>
                  <th>{t('dash.colDate')}</th>
                  <th>{t('dash.colStatus')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((a) => (
                  <tr key={a.id}>
                    <td>{a.purpose}</td>
                    <td>{a.date}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}