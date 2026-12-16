import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import LabFileCard from '../components/LabFileCard';
import { getAllAppointments, getConsultation } from '../data/appointmentStore';
import { accountByEmail, savedProfile, nameOf, typeOf, idOf, courseOf, yearOf } from '../data/dentalData';
import { VISIT_KEY } from '../data/staffData';
import { useLanguage } from '../i18n/LanguageContext';
import { tPurpose, tStatus, tDate, trOr } from '../i18n/helpers';

const findAppt = (email, id) =>
  getAllAppointments().find((a) => a.email === email && String(a.id) === String(id));

export default function PhysicianAppointmentDetails() {
  const { t, lang } = useLanguage();
  const { email, id } = useParams();
  const navigate = useNavigate();

  const appt = findAppt(email, id);

  if (!appt) {
    return (
      <div className="dn-page">
        <Link to="/physician/appointments" className="dn-back">‹ {t('dn.back')}</Link>
        <div className="dn-card"><p className="dn-empty">{t('dn.notFound')}</p></div>
      </div>
    );
  }

  const acc = accountByEmail(email);
  const p = { ...(acc || {}), ...savedProfile(email) };
  const status = appt.status.toLowerCase();
  const consult = getConsultation(email, appt.id);
  const ready = !!consult; // the nurse has saved the physical examination
  const year = yearOf(p);
  const course = [courseOf(p), year && trOr(t, `opt.${year}`, year)].filter(Boolean).join(' – ');

  return (
    <div className="dn-page">
      <Link to="/physician/appointments" className="dn-back">‹ {t('dn.back')}</Link>
      <h1 className="dn-title">
        {t('dn.detailsTitle')} <span className={`badge badge-${status}`}>{tStatus(t, appt.status)}</span>
      </h1>

      <div className="dn-two">
        <div className="dn-col">
          <section className="dn-card dn-person">
            <span className="dn-avatar big"><Icon name="user" size={28} /></span>
            <div>
              <strong className="dn-person-name">{nameOf(p, email)}</strong>
              <span>{[idOf(p), t(`role.${typeOf(p)}`)].filter(Boolean).join(' • ')}</span>
              {course && <span>{course}</span>}
            </div>
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2><Icon name="calendar" size={16} /> {t('dn.apptInfo')}</h2></div>
            <dl className="dn-dl">
              <dt>{t('dn.dateTime')}</dt>
              <dd>{tDate(lang, appt.date)} · {appt.time}</dd>
              <dt>{t('dn.purpose')}</dt>
              <dd>{tPurpose(t, appt.purpose)}</dd>
              {appt.walkIn && (
                <>
                  <dt>{t('ck.visitType')}</dt>
                  <dd>{t(VISIT_KEY[appt.visitType] || 'ck.visit.walkin')}</dd>
                </>
              )}
              <dt>{t('dn.reason')}</dt>
              <dd>{appt.notes || '—'}</dd>
            </dl>
          </section>
        </div>

        <div className="dn-col">
          <LabFileCard appt={appt} />

          <section className="dn-card">
            <div className="dn-card-head"><h2>{t('dn.notes')}</h2></div>
            <p>{appt.notes || t('dn.noNotes')}</p>
          </section>

          <section className="dn-card">
            <div className="dn-card-head"><h2>{t('dn.actions')}</h2></div>
            <div className="dn-actions">
              <button
                type="button"
                className="dn-btn outline"
                disabled={!ready}
                onClick={() => navigate(`/physician/appointments/${encodeURIComponent(email)}/${appt.id}/consultation`)}
              >
                {t('ph.openForm')}
              </button>
            </div>
            {!ready && <p className="dn-sub">{t('ph.formLocked')}</p>}
            {ready && consult.finalized && <p className="dn-sub">{t('ph.finalized')}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}