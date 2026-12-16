import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { formatDate, parseDate } from '../data/appointmentStore';
import { getDentalAppointments, accountByEmail, nameOf, typeOf, slotStart } from '../data/dentalData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose } from '../i18n/helpers';

export default function DentistDashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const all = getDentalAppointments();
  const now = new Date();
  const todayStr = formatDate(now);

  const today = all
    .filter((a) => a.date === todayStr && a.status !== 'Cancelled')
    .sort((a, b) => slotStart(a.time) - slotStart(b.time));
  const pending = today.filter((a) => a.status === 'Pending').length;
  const patientCount = new Set(all.map((a) => a.email)).size;
  const completedThisMonth = all.filter((a) => {
    const d = parseDate(a.date);
    return a.status === 'Completed' && d && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const stats = [
    { icon: 'calendarCheck', value: today.length, label: t('dn.statToday'), chip: t('dn.statPending', { n: pending }) },
    { icon: 'user', value: patientCount, label: t('dn.statPatients'), chip: t('dn.statAllTime') },
    { icon: 'file', value: completedThisMonth, label: t('dn.statCompleted'), chip: t('dn.statMonth') },
  ];

  return (
    <div className="dn-page">
      <h1 className="dn-title">{t('dn.dashTitle')}</h1>
      <p className="dn-sub">{t('dn.dashSub')}</p>

      <div className="dn-stats">
        {stats.map((s) => (
          <div key={s.label} className="dn-card dn-stat">
            <span className="dn-stat-icon"><Icon name={s.icon} size={18} /></span>
            <div>
              <strong className="dn-stat-num">{s.value.toLocaleString()}</strong>
              <span className="dn-stat-label">{s.label}</span>
              <span className="dn-chip">{s.chip}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="dn-card">
        <div className="dn-card-head">
          <h2><Icon name="calendarCheck" size={16} /> {t('dn.todayTitle')}</h2>
          <Link to="/dentist/appointments" className="dn-link">{t('dn.viewAll')} ›</Link>
        </div>

        {today.length === 0 ? (
          <p className="dn-empty">{t('dn.noToday')}</p>
        ) : (
          <div className="dn-list">
            {today.slice(0, 4).map((a) => {
              const acc = accountByEmail(a.email);
              return (
                <button
                  key={`${a.email}-${a.id}`}
                  type="button"
                  className="dn-row"
                  onClick={() => navigate(`/dentist/appointments/${encodeURIComponent(a.email)}/${a.id}`)}
                >
                  <span className="dn-avatar"><Icon name="user" size={16} /></span>
                  <span className="dn-row-name">
                    <strong>{nameOf(acc, a.email)}</strong>
                    <small>{t(`role.${typeOf(acc)}`)}</small>
                  </span>
                  <span className="dn-row-when">{a.time}</span>
                  <span className="dn-row-what">{tPurpose(t, a.purpose)}</span>
                  <span className="dn-chev">›</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="dn-card">
        <div className="dn-card-head">
          <h2>{t('dn.quick')}</h2>
        </div>
        <div className="dn-quick">
          <button type="button" className="dn-quick-btn" onClick={() => navigate('/dentist/appointments')}>
            <span className="dn-stat-icon"><Icon name="calendarCheck" size={16} /></span>
            <strong>{t('dn.qaManage')}</strong>
            <span className="dn-chev">›</span>
          </button>
          <button type="button" className="dn-quick-btn" onClick={() => navigate('/dentist/patients')}>
            <span className="dn-stat-icon"><Icon name="user" size={16} /></span>
            <strong>{t('dn.qaRecords')}</strong>
            <span className="dn-chev">›</span>
          </button>
        </div>
      </section>
    </div>
  );
}