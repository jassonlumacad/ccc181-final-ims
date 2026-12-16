import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { formatDate, getAllAppointments, parseDate } from '../data/appointmentStore';
import { getIssuedDocuments } from '../data/issuanceStore';
import { getAccounts, isPatientAccount, accountByEmail, nameOf, typeOf, slotStart } from '../data/dentalData';
import { getPatientAccounts } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose } from '../i18n/helpers';

const WEEK = 7 * 86400000;

// Documents the clerk issued this month (reads the Document Issuance data)
function issuedThisMonth() {
  let list = [];
  try {
    list = getIssuedDocuments();
  } catch {
    list = [];
  }
  if (!Array.isArray(list)) return 0;

  const now = new Date();
  return list.filter((d) => {
    const when = parseDate(d.date) || new Date(d.date);
    return when && !Number.isNaN(when.getTime()) && when.getMonth() === now.getMonth() && when.getFullYear() === now.getFullYear();
  }).length;
}

export default function ClerkDashboard() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const todayStr = formatDate(new Date());
  const today = getAllAppointments()
    .filter((a) => a.date === todayStr && a.status !== 'Cancelled')
    .sort((a, b) => slotStart(a.time) - slotStart(b.time));
  const pending = today.filter((a) => a.status === 'Pending').length;

  const patientCount = getPatientAccounts().length;
  const newThisWeek = getAccounts().filter(
    (u) => isPatientAccount(u) && u.createdAt && Date.now() - new Date(u.createdAt).getTime() < WEEK
  ).length;

  const stats = [
    { icon: 'calendarCheck', value: today.length, label: t('ck.statToday'), chip: t('dn.statPending', { n: pending }) },
    { icon: 'user', value: patientCount, label: t('ck.statPatients'), chip: t('ck.statWeek', { n: newThisWeek }) },
    { icon: 'file', value: issuedThisMonth(), label: t('ck.statDocs'), chip: t('dn.statMonth') },
  ];

  return (
    <div className="dn-page">
      <h1 className="dn-title">{t('ck.dashTitle')}</h1>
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
          <Link to="/clerk/appointments" className="dn-link">{t('dn.viewAll')} ›</Link>
        </div>

        {today.length === 0 ? (
          <p className="dn-empty">{t('ck.noToday')}</p>
        ) : (
          <div className="dn-list">
            {today.slice(0, 4).map((a) => {
              const acc = accountByEmail(a.email);
              return (
                <button
                  key={`${a.email}-${a.id}`}
                  type="button"
                  className="dn-row"
                  onClick={() => navigate(`/clerk/appointments/${encodeURIComponent(a.email)}/${a.id}`)}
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
        <div className="dn-quick ck-quick3">
          <button type="button" className="dn-quick-btn" onClick={() => navigate('/clerk/appointments')}>
            <span className="dn-stat-icon"><Icon name="calendarCheck" size={16} /></span>
            <strong>{t('ck.qaManage')}</strong>
            <span className="dn-chev">›</span>
          </button>
          <button type="button" className="dn-quick-btn" onClick={() => navigate('/clerk/appointments', { state: { walkIn: true } })}>
            <span className="dn-stat-icon"><Icon name="user" size={16} /></span>
            <strong>{t('ck.qaWalkIn')}</strong>
            <span className="dn-chev">›</span>
          </button>
          <button type="button" className="dn-quick-btn" onClick={() => navigate('/clerk/patients')}>
            <span className="dn-stat-icon"><Icon name="file" size={16} /></span>
            <strong>{t('ck.qaRecords')}</strong>
            <span className="dn-chev">›</span>
          </button>
        </div>
      </section>
    </div>
  );
}